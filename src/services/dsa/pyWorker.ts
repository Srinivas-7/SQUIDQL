import harness from './harness.py?raw';
import type { WorkerRequest } from './runner';

// Python compiled to WebAssembly. It is large, so it loads on the first run only.
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';

type RunFunction = (code: string, task: string, inputs: string) => string;

async function loadPython(): Promise<RunFunction> {
  const { loadPyodide } = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);
  const pyodide = await loadPyodide({ indexURL: PYODIDE_URL });
  pyodide.runPython(harness);
  return pyodide.globals.get('run');
}

let python: Promise<RunFunction> | undefined;

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  let run: RunFunction;
  try {
    python ??= loadPython();
    run = await python;
  } catch (err) {
    console.error('Python did not load', err);
    self.postMessage({ type: 'loadFailed' });
    return;
  }
  self.postMessage({ type: 'started' });
  const result = JSON.parse(run(data.code, JSON.stringify(data.task), JSON.stringify(data.inputs)));
  self.postMessage({ type: 'done', result });
};
