export type DsaLanguage = 'python' | 'javascript' | 'java';

/** [name, type]. Types: int, float, bool, str, char, their arrays, and the node types in harness.py. */
export type TaskParam = [name: string, kind: string];

export interface DsaTask {
  /** What to do, in our own words. The full statement is on LeetCode. */
  text: string;
  /** Function or class name. The same as on LeetCode, so a solution can be pasted there. */
  name: string;
  /** Parameters of the function, or of the constructor when `methods` is set. */
  params: TaskParam[];
  returns: string;
  /** Set when the task is to write a class. */
  methods?: { name: string; params: TaskParam[]; returns: string }[];
  /** inPlace: check the changed first argument. prefix: check its first `result` items. codec: serialize, then deserialize. */
  mode?: 'inPlace' | 'prefix' | 'codec';
  /** any: the order of the items is free. anyDeep: the order inside each item is free too. */
  order?: 'any' | 'anyDeep';
  /** Java types that differ from the usual ones, by parameter name, or by function name for what it returns. */
  java?: Record<string, string>;
  /** [input, expected output] */
  cases: [any[], unknown][];
}

export interface CaseResult {
  output?: unknown;
  error?: string;
  log: string;
  ms: number;
}

export interface RunResult {
  /** The code could not start, for example a syntax error. */
  error?: string;
  results: CaseResult[];
}
