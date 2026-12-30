import type { DsaLanguage, DsaTask, RunResult } from './types';

/** Runs the user's code in a Web Worker, so it never leaves the browser and an endless loop can be stopped. */

export interface WorkerRequest {
  code: string;
  task: Omit<DsaTask, 'cases'>;
  inputs: unknown[];
}

type WorkerReply = { type: 'started' } | { type: 'loadFailed' } | { type: 'done'; result: RunResult };

const TIME_LIMIT_MS = 10_000;

const createWorker: Record<DsaLanguage, () => Worker> = {
  python: () => new Worker(new URL('./pyWorker.ts', import.meta.url), { type: 'module' }),
  javascript: () => new Worker(new URL('./jsWorker.ts', import.meta.url), { type: 'module' }),
  java: () => new Worker(new URL('./javaWorker.ts', import.meta.url), { type: 'module' }),
};

// A worker is kept between runs, because loading Python or Java takes a few seconds.
const workers: Partial<Record<DsaLanguage, Worker>> = {};
let cancelCurrent: (() => void) | undefined;

export function runSolution(language: DsaLanguage, code: string, task: DsaTask, inputs: unknown[]): Promise<RunResult> {
  cancelCurrent?.();
  const worker = (workers[language] ??= createWorker[language]());
  const { cases: _cases, ...rest } = task;

  return new Promise((resolve) => {
    let timer: number | undefined;
    const finish = (result: RunResult, keepWorker: boolean) => {
      window.clearTimeout(timer);
      cancelCurrent = undefined;
      worker.onmessage = null;
      worker.onerror = null;
      if (!keepWorker) {
        worker.terminate();
        delete workers[language];
      }
      resolve(result);
    };
    const fail = (error: string) => finish({ error, results: [] }, false);

    cancelCurrent = () => fail('Stopped.');
    worker.onerror = (event) => fail(event.message || 'The code stopped unexpectedly.');
    worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      if (data.type === 'started') {
        timer = window.setTimeout(
          () => fail(`Time limit reached (${TIME_LIMIT_MS / 1000} seconds). Look for a loop that never ends.`),
          TIME_LIMIT_MS
        );
      } else if (data.type === 'loadFailed') {
        fail(`${language === 'java' ? 'Java' : 'Python'} could not be loaded. Check your internet connection, update your browser if it is old, and run again.`);
      } else {
        finish(data.result, true);
      }
    };
    worker.postMessage({ code, task: rest, inputs } satisfies WorkerRequest);
  });
}
