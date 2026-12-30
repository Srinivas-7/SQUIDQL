import { RESULT_MARK, SOLUTION_FILE, javaErrors, javaProgram, type JavaDiagnostic } from './runJava';
import type { WorkerRequest } from './runner';
import type { CaseResult } from './types';

// The Java compiler (javac and TeaVM) as WebAssembly, about 8 MB. It loads on the first run only.
// Package and licences: https://github.com/live-codes/java
const TEAVM_URL = 'https://cdn.jsdelivr.net/npm/@live-codes/java-wasm@0.1.0/dist/teavm/';
const DEOBFUSCATOR_URL = `${TEAVM_URL}compiler.wasm-deobfuscator.wasm`;
const MAX_LOG = 5000;

interface Compiler {
  setSdk(content: Int8Array): void;
  setTeaVMClasslib(content: Int8Array): void;
  onDiagnostic(listener: (d: JavaDiagnostic) => void): void;
  clearSourceFiles(): void;
  addSourceFile(path: string, content: string): void;
  compile(): boolean;
  generateWebAssembly(options: { outputName: string; mainClass: string; optimizationLevel: string }): boolean | Promise<boolean>;
  getWebAssemblyOutputFile(path: string): Int8Array;
}

type Load = (wasm: string | Int8Array, options?: object) => Promise<{ exports: any; module: WebAssembly.Module }>;

interface Java {
  load: Load;
  compiler: Compiler;
  diagnostics: JavaDiagnostic[];
}

const fetchBytes = async (name: string) => {
  const response = await fetch(TEAVM_URL + name);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return new Int8Array(await response.arrayBuffer());
};

async function loadJava(): Promise<Java> {
  const { load } = (await import(/* @vite-ignore */ `${TEAVM_URL}compiler.wasm-runtime.js`)) as { load: Load };
  const [module, sdk, classlib] = await Promise.all([
    load(`${TEAVM_URL}compiler.wasm`),
    fetchBytes('compile-classlib-teavm.bin'),
    fetchBytes('runtime-classlib-teavm.bin'),
  ]);
  const compiler: Compiler = module.exports.createCompiler();
  compiler.setSdk(sdk);
  compiler.setTeaVMClasslib(classlib);
  const diagnostics: JavaDiagnostic[] = [];
  compiler.onDiagnostic(({ severity, fileName, lineNumber, message }) => diagnostics.push({ severity, fileName, lineNumber, message }));
  return { load, compiler, diagnostics };
}

let java: Promise<Java> | undefined;
// Submit after Run has the same code, so it does not have to be compiled again.
let last: { key: string; wasm: Int8Array } | undefined;

async function compile({ compiler, diagnostics }: Java, { code, task }: WorkerRequest): Promise<Int8Array | string> {
  const className = task.methods ? task.name : 'Solution';
  if (!new RegExp(`\\bclass\\s+${className}\\b`).test(code)) return `The class ${className} is not defined. Keep the name from the starter code.`;

  const files = javaProgram(code, task);
  const key = JSON.stringify(files);
  if (last?.key === key) return last.wasm;

  diagnostics.length = 0;
  compiler.clearSourceFiles();
  for (const [name, content] of Object.entries(files)) compiler.addSourceFile(name, content);
  if (!compiler.compile()) return javaErrors(diagnostics, task);
  const built = await compiler.generateWebAssembly({ outputName: 'app', mainClass: 'SquidMain', optimizationLevel: 'SIMPLE' });
  const wasm = built && compiler.getWebAssemblyOutputFile('app.wasm');
  if (!wasm) return javaErrors(diagnostics, task);
  last = { key, wasm };
  return wasm;
}

// WebAssembly stops the program for these, so Java code never sees them as exceptions.
const TRAPS: [RegExp, string][] = [
  [/array element access out of bounds|index out of bounds/i, 'ArrayIndexOutOfBoundsException'],
  [/null (pointer|reference)|null dereference/i, 'NullPointerException'],
  [/illegal cast|cast failure/i, 'ClassCastException'],
  [/array.*too large|invalid array length/i, 'NegativeArraySizeException'],
];

/** The error as Java would name it, with the line in the user's code when it can be found. */
async function describeCrash(err: unknown, load: Load, module?: WebAssembly.Module): Promise<string> {
  if (err instanceof RangeError) return 'StackOverflowError: the recursion is too deep. Check the base case.';
  // A method that can never return does not get valid WebAssembly.
  if (err instanceof WebAssembly.CompileError) return 'A loop in this code can never end. Check how it stops.';
  const name = err instanceof WebAssembly.RuntimeError && TRAPS.find(([test]) => test.test(err.message))?.[1];
  if (!name) return String(err);
  try {
    const offsets = [...(err.stack ?? '').matchAll(/wasm-function\[\d+\]:0x([0-9a-f]+)/g)].map((m) => parseInt(m[1], 16));
    const { exports } = await load(DEOBFUSCATOR_URL);
    const steps: { file: string | null; line: number }[] = exports.createForModule(module).deobfuscate(offsets);
    const own = steps.find((step) => step.file?.endsWith(SOLUTION_FILE) && step.line > 0);
    if (own) return `${name} on line ${own.line}`;
  } catch (failure) {
    console.warn('The line of the error was not found', failure);
  }
  return name;
}

async function runCase(load: Load, wasm: Int8Array, input: unknown): Promise<CaseResult> {
  let log = '';
  let reply: string | undefined;
  const print = (code: number) => {
    const char = String.fromCharCode(code & 0xffff);
    if (reply !== undefined) reply += char;
    else if (char === RESULT_MARK) reply = '';
    else if (log.length < MAX_LOG) log += char;
  };
  const start = performance.now();
  const entry: CaseResult = { ms: 0, log: '' };
  let program: Awaited<ReturnType<Load>> | undefined;
  try {
    // A new program for each case, so nothing is left over in static fields.
    const loaded = await load(wasm, {
      stackDeobfuscator: { enabled: true, infoLocation: 'embedded', path: DEOBFUSCATOR_URL },
      installImports: (imports: any) => {
        imports.teavmConsole.putcharStdout = print;
        imports.teavmConsole.putcharStderr = print;
      },
    });
    program = loaded;
    await new Promise<void>((resolve, reject) => {
      loaded.exports.main([JSON.stringify(input)], (error: unknown) => (error ? reject(error) : resolve()));
    });
    if (!reply) throw new Error('The code stopped before it returned a result.');
    const value = JSON.parse(reply.slice(1));
    if (reply[0] === '+') entry.output = value;
    else entry.error = value;
  } catch (err) {
    entry.error = await describeCrash(err, load, program?.module);
  }
  entry.ms = performance.now() - start;
  entry.log = log;
  return entry;
}

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  let loaded: Java;
  try {
    java ??= loadJava();
    loaded = await java;
  } catch (err) {
    console.error('Java did not load', err);
    self.postMessage({ type: 'loadFailed' });
    return;
  }
  let wasm: Int8Array | string;
  try {
    wasm = await compile(loaded, data);
  } catch (err) {
    console.error('The Java compiler stopped', err);
    wasm = `The Java compiler stopped unexpectedly. ${err}`;
  }
  if (typeof wasm === 'string') {
    self.postMessage({ type: 'done', result: { error: wasm, results: [] } });
    return;
  }
  // The time limit is for the user's code, not for the compiler.
  self.postMessage({ type: 'started' });
  const results: CaseResult[] = [];
  for (const input of data.inputs) results.push(await runCase(loaded.load, wasm, input));
  self.postMessage({ type: 'done', result: { results } });
};
