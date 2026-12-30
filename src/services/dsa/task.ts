import type { DsaLanguage, DsaTask, TaskParam } from './types';

/** Checking answers, starter code and readable test cases for the DSA editor. */

// ---------- checking ----------

const byText = (a: unknown, b: unknown) => {
  const [x, y] = [JSON.stringify(a), JSON.stringify(b)];
  return x < y ? -1 : x > y ? 1 : 0;
};

const normalise = (value: unknown, order: DsaTask['order']): unknown => {
  if (!order || !Array.isArray(value)) return value;
  const items = order === 'anyDeep' ? value.map((x) => (Array.isArray(x) ? [...x].sort(byText) : x)) : [...value];
  return items.sort(byText);
};

const sameValue = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => sameValue(x, b[i]));
  // Decimals may differ in the last digits.
  if (typeof a === 'number' && typeof b === 'number') return a === b || (!(Number.isInteger(a) && Number.isInteger(b)) && Math.abs(a - b) < 1e-5);
  return a === b;
};

export const isCorrect = (task: Pick<DsaTask, 'order'>, output: unknown, expected: unknown) =>
  sameValue(normalise(output, task.order), normalise(expected, task.order));

// ---------- starter code ----------

const PY_TYPES: Record<string, string> = {
  char: 'str',
  void: 'None',
  ListNode: 'Optional[ListNode]',
  cyclic: 'Optional[ListNode]',
  cyclicIndex: 'Optional[ListNode]',
  joined: 'Optional[ListNode]',
  TreeNode: 'Optional[TreeNode]',
  nodeOf: 'TreeNode',
  nodeVal: 'TreeNode',
  RandomNode: 'Optional[Node]',
  GraphNode: 'Optional[Node]',
};
const JS_TYPES: Record<string, string> = {
  int: 'number',
  float: 'number',
  bool: 'boolean',
  str: 'string',
  char: 'string',
  cyclic: 'ListNode',
  cyclicIndex: 'ListNode',
  joined: 'ListNode',
  nodeOf: 'TreeNode',
  nodeVal: 'TreeNode',
  RandomNode: 'Node',
  GraphNode: 'Node',
};
const JAVA_TYPES: Record<string, string> = {
  float: 'double',
  bool: 'boolean',
  str: 'String',
  uint: 'int',
  cyclic: 'ListNode',
  cyclicIndex: 'ListNode',
  joined: 'ListNode',
  nodeOf: 'TreeNode',
  nodeVal: 'TreeNode',
  RandomNode: 'Node',
  GraphNode: 'Node',
};

const pyType = (kind: string): string => (kind.endsWith('[]') ? `List[${pyType(kind.slice(0, -2))}]` : (PY_TYPES[kind] ?? kind));
const jsType = (kind: string): string => (kind.endsWith('[]') ? `${jsType(kind.slice(0, -2))}[]` : (JS_TYPES[kind] ?? kind));
const javaType = (kind: string): string => (kind.endsWith('[]') ? `${javaType(kind.slice(0, -2))}[]` : (JAVA_TYPES[kind] ?? kind));

/** The type of a parameter or a result in Java. LeetCode uses List for some of them and arrays for others. */
export const javaKind = (task: Pick<DsaTask, 'java'>, name: string, kind: string) => task.java?.[name] ?? kind;

/** The node classes the runner provides, as a comment. */
const NODE_NOTES: [RegExp, string][] = [
  [/ListNode|cyclic|joined/, 'ListNode is ready to use: val, next'],
  [/TreeNode|nodeOf/, 'TreeNode is ready to use: val, left, right'],
  [/RandomNode/, 'Node is ready to use: val, next, random'],
  [/GraphNode/, 'Node is ready to use: val, neighbors'],
];

export function starterCode(task: DsaTask, language: DsaLanguage): string {
  const kinds = [...task.params, ...(task.methods ?? []).flatMap((m) => m.params)].map(([, kind]) => kind).join(' ');
  const note = NODE_NOTES.find(([test]) => test.test(kinds))?.[1];

  if (language === 'python') {
    const def = (name: string, params: TaskParam[], returns?: string) =>
      `    def ${name}(${['self', ...params.map(([n, k]) => `${n}: ${pyType(k)}`)].join(', ')})${returns ? ` -> ${pyType(returns)}` : ''}:\n        pass\n`;
    const head = note ? `# ${note}\n` : '';
    if (!task.methods) return `${head}class Solution:\n${def(task.name, task.params, task.returns)}`;
    const init = task.mode === 'codec' ? [] : [def('__init__', task.params)];
    return `${head}class ${task.name}:\n${[...init, ...task.methods.map((m) => def(m.name, m.params, m.returns))].join('\n')}`;
  }

  const head = note ? `// ${note}\n` : '';

  if (language === 'java') {
    const type = (name: string, kind: string) => javaType(javaKind(task, name, kind));
    const def = (name: string, params: TaskParam[], returns?: string) =>
      `    public ${returns ? `${type(name, returns)} ` : ''}${name}(${params.map(([n, k]) => `${type(n, k)} ${n}`).join(', ')}) {\n        \n    }\n`;
    if (!task.methods) return `${head}class Solution {\n${def(task.name, task.params, task.returns)}}\n`;
    const init = task.mode === 'codec' ? [] : [def(task.name, task.params)];
    return `${head}class ${task.name} {\n${[...init, ...task.methods.map((m) => def(m.name, m.params, m.returns))].join('\n')}}\n`;
  }

  const doc = (params: TaskParam[], returns: string | undefined, pad = '') =>
    [`${pad}/**`, ...params.map(([n, k]) => `${pad} * @param {${jsType(k)}} ${n}`), ...(returns ? [`${pad} * @return {${jsType(returns)}}`] : []), `${pad} */\n`].join('\n');
  const args = (params: TaskParam[]) => params.map(([n]) => n).join(', ');
  if (!task.methods) return `${head}${doc(task.params, task.returns)}function ${task.name}(${args(task.params)}) {\n  \n}\n`;
  const init = task.mode === 'codec' ? [] : [`  constructor(${args(task.params)}) {\n    \n  }\n`];
  const methods = task.methods.map((m) => `${doc(m.params, m.returns, '  ')}  ${m.name}(${args(m.params)}) {\n    \n  }\n`);
  return `${head}class ${task.name} {\n${[...init, ...methods].join('\n')}}\n`;
}

// ---------- readable values ----------

export function showValue(value: unknown): string {
  if (Array.isArray(value)) {
    const flat = `[${value.map(showValue).join(', ')}]`;
    // Long grids are easier to read with one row per line.
    return flat.length > 36 && value.length > 1 && value.every(Array.isArray) ? `[\n${value.map((x) => `  ${showValue(x)}`).join(',\n')}\n]` : flat;
  }
  return JSON.stringify(value) ?? 'null';
}

const showParam = (kind: string, value: any): string => {
  if (kind === 'cyclic') return `${showValue(value[0])}${value[1] >= 0 ? `, last node links back to position ${value[1]}` : ', no cycle'}`;
  if (kind === 'joined') return `${showValue(value[0])}${value[1].length ? `, then the shared nodes ${showValue(value[1])}` : ', no shared nodes'}`;
  return showValue(value);
};

const isClassTask = (task: DsaTask) => !!task.methods && task.mode !== 'codec';

export function showInput(task: DsaTask, input: any[]): string {
  if (task.mode === 'codec') return `root = ${showValue(input[0])}`;
  if (isClassTask(task)) {
    const calls = input[1].map(([name, ...values]: any[]) => `${name}(${values.map(showValue).join(', ')})`);
    return [`${task.name}(${input[0].map(showValue).join(', ')})`, ...calls].join('\n');
  }
  return task.params.map(([name, kind], i) => `${name} = ${showParam(kind, input[i])}`).join('\n');
}

/** For a class, each call that returns something is shown with its result. */
export function showOutput(task: DsaTask, input: any[], output: unknown): string {
  if (!isClassTask(task) || !Array.isArray(output)) return showValue(output);
  const returns = Object.fromEntries(task.methods!.map((m) => [m.name, m.returns]));
  return input[1]
    .map(([name, ...values]: any[], i: number) => (returns[name] === 'void' ? '' : `${name}(${values.map(showValue).join(', ')}) → ${showValue(output[i])}`))
    .filter(Boolean)
    .join('\n');
}
