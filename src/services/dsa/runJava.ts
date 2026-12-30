// Turns a Java solution and its task into a complete program. javaWorker.ts compiles and runs it.
// harness.py and runJs.ts do the same for the other languages: keep the three in step.
import graphNode from './java/GraphNode.java?raw';
import listNode from './java/ListNode.java?raw';
import randomNode from './java/RandomNode.java?raw';
import squidIO from './java/SquidIO.java?raw';
import treeNode from './java/TreeNode.java?raw';
import { javaKind } from './task';
import type { DsaTask, TaskParam } from './types';

type Task = Omit<DsaTask, 'cases'>;

export const SOLUTION_FILE = 'Solution.java';
/** Printed before the result, to tell it apart from what the user prints. */
export const RESULT_MARK = '\u0001';

// On the first line of the user's file, so that line numbers in errors stay right.
const IMPORTS = ['java.util.*', 'java.util.function.*', 'java.util.stream.*', 'java.math.*'].map((name) => `import ${name}; `).join('');

/** The method that makes the argument from the parsed JSON. */
const READ: Record<string, string> = {
  int: 'SquidIO.toInt',
  long: 'SquidIO.toLong',
  float: 'SquidIO.toDouble',
  bool: 'SquidIO.toBool',
  str: 'SquidIO.toStr',
  'int[]': 'SquidIO.toInts',
  'int[][]': 'SquidIO.toIntGrid',
  'float[]': 'SquidIO.toDoubles',
  'char[]': 'SquidIO.toChars',
  'char[][]': 'SquidIO.toCharGrid',
  'str[]': 'SquidIO.toStrs',
  'List<String>': 'SquidIO.toStrList',
  'List<List<String>>': 'SquidIO.toStrLists',
  'List<List<Integer>>': 'SquidIO.toIntLists',
  ListNode: 'SquidList.read',
  'ListNode[]': 'SquidList.readAll',
  cyclic: 'SquidList.cyclic',
  joined: 'SquidList.joined',
  TreeNode: 'SquidTree.read',
  nodeOf: 'SquidTree.find',
  RandomNode: 'SquidRandom.read',
  GraphNode: 'SquidGraph.read',
};

/** The method that turns a result into JSON. Everything else goes to SquidIO.json. */
const WRITE: Record<string, string> = {
  uint: 'Integer.toUnsignedString',
  ListNode: 'SquidList.json',
  cyclicIndex: 'SquidList.index',
  TreeNode: 'SquidTree.json',
  nodeVal: 'SquidTree.val',
  RandomNode: 'SquidRandom.json',
  GraphNode: 'SquidGraph.json',
};

// Only the classes that a task needs are added, so a solution can have its own Node class.
const NODE_FILES: [RegExp, string, string][] = [
  [/ListNode|cyclic|joined/, 'ListNode.java', listNode],
  [/TreeNode|nodeOf|nodeVal/, 'TreeNode.java', treeNode],
  [/RandomNode/, 'Node.java', randomNode],
  [/GraphNode/, 'Node.java', graphNode],
];

function mainClass(task: Task): string {
  const read = ([name, kind]: TaskParam, from: string) => {
    const key = javaKind(task, name, kind);
    if (!READ[key]) throw new Error(`No Java reader for ${key}`);
    return `${READ[key]}(${from})`;
  };
  const write = (name: string, kind: string, value: string) => `${WRITE[javaKind(task, name, kind)] ?? 'SquidIO.json'}(${value})`;

  let body: string;
  if (task.mode === 'codec') {
    body = `return SquidTree.json(new ${task.name}().deserialize(new ${task.name}().serialize(SquidTree.read(in.get(0)))));`;
  } else if (task.methods) {
    const init = task.params.map((p, i) => read(p, `SquidIO.list(in.get(0)).get(${i})`)).join(', ');
    const calls = task.methods.map((m) => {
      const call = `object.${m.name}(${m.params.map((p, i) => read(p, `op.get(${i + 1})`)).join(', ')})`;
      return `case "${m.name}": ${m.returns === 'void' ? `${call}; out.add("null")` : `out.add(${write(m.name, m.returns, call)})`}; break;`;
    });
    body = `${task.name} object = new ${task.name}(${init});
        List<String> out = new ArrayList<>();
        for (Object item : SquidIO.list(in.get(1))) {
            List<?> op = SquidIO.list(item);
            switch ((String) op.get(0)) {
                ${calls.join('\n                ')}
            }
        }
        return "[" + String.join(",", out) + "]";`;
  } else {
    const args = task.params.map((p, i) => `var a${i} = ${read(p, `in.get(${i})`)};`).join('\n        ');
    const call = `new Solution().${task.name}(${task.params.map((_, i) => `a${i}`).join(', ')})`;
    const [first, firstKind] = task.params[0];
    if (task.mode === 'inPlace') body = `${args}\n        ${call};\n        return ${write(first, firstKind, 'a0')};`;
    else if (task.mode === 'prefix') body = `${args}\n        return SquidIO.prefix(a0, ${call});`;
    else body = `${args}\n        return ${write(task.name, task.returns, call)};`;
  }

  return `import java.util.*;
public class SquidMain {
    static String solve(List<?> in) throws Throwable {
        ${body}
    }
    public static void main(String[] args) {
        String reply;
        try {
            reply = "+" + solve(SquidIO.parse(args[0]));
        } catch (Throwable e) {
            reply = "-" + SquidIO.json(SquidIO.describe(e));
        }
        System.out.print((char) 1); // RESULT_MARK. TeaVM cannot join a string that has this character.
        System.out.print(reply);
        System.out.flush();
    }
}
`;
}

/** File name to content. The program takes one test input as JSON and prints RESULT_MARK, + or -, then JSON. */
export function javaProgram(code: string, task: Task): Record<string, string> {
  const kinds = [task, ...(task.methods ?? [])].flatMap((m) => [m.returns, ...m.params.map(([, kind]) => kind)]).join(' ');
  const nodes = NODE_FILES.filter(([test]) => test.test(kinds)).map(([, name, content]) => [name, content]);
  return { [SOLUTION_FILE]: IMPORTS + code, 'SquidIO.java': squidIO, 'SquidMain.java': mainClass(task), ...Object.fromEntries(nodes) };
}

export interface JavaDiagnostic {
  severity: string;
  fileName: string | null;
  lineNumber: number;
  message: string;
}

/** Compiler errors, in words that are about the user's code and not about the files added to it. */
export function javaErrors(diagnostics: JavaDiagnostic[], task: Task): string {
  const errors = diagnostics.filter((d) => d.severity === 'error');
  const own = errors.filter((d) => d.fileName?.endsWith(SOLUTION_FILE));
  if (own.length) return own.map((d) => `Line ${d.lineNumber}: ${d.message}`).join('\n\n');
  const added = errors.some((d) => /(Squid\w+|Node)\.java$/.test(d.fileName ?? ''));
  const help = added ? `The tests could not call ${task.name}. Keep the class, the names and the types from the starter code.\n\n` : '';
  return help + (errors.map((d) => d.message).join('\n\n') || 'The code could not be compiled.');
}
