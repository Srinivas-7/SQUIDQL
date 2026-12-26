import { runJs } from './runJs';
import type { WorkerRequest } from './runner';

self.onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  self.postMessage({ type: 'started' });
  self.postMessage({ type: 'done', result: runJs(data.code, data.task, data.inputs) });
};
