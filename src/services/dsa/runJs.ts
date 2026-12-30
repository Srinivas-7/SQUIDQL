// Runs a JavaScript solution against test cases. harness.py and runJava.ts
// do the same for the other languages: keep them in step.
import type { CaseResult, DsaTask, RunResult, TaskParam } from './types';

const MAX_NODES = 10000;

class ListNode {
  val: any;
  next: any;
  constructor(val: any = 0, next: any = null) {
    this.val = val;
    this.next = next;
  }
}
class TreeNode {
  val: any;
  left: any;
  right: any;
  constructor(val: any = 0, left: any = null, right: any = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}
class RandomNode {
  val: any;
  next: any;
  random: any;
  constructor(val: any = 0, next: any = null, random: any = null) {
    this.val = val;
    this.next = next;
    this.random = random;
  }
}
class GraphNode {
  val: any;
  neighbors: any[];
  constructor(val: any = 0, neighbors: any[] = []) {
    this.val = val;
    this.neighbors = neighbors;
  }
}

interface Context {
  tree?: any;
  nodes?: any[];
  shared?: any;
  hasShared?: boolean;
  originals?: Set<any>;
}

function link(values: any[], tail: any = null) {
  const nodes = values.map((v) => new ListNode(v));
  nodes.forEach((n, i) => (n.next = nodes[i + 1] ?? tail));
  return { head: nodes[0] ?? tail, nodes };
}

function buildTree(values: any[]) {
  if (values.length === 0) return null;
  const root = new TreeNode(values[0]);
  const queue = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    for (const side of ['left', 'right'] as const) {
      if (i < values.length) {
        if (values[i] !== null) {
          node[side] = new TreeNode(values[i]);
          queue.push(node[side]);
        }
        i++;
      }
    }
  }
  return root;
}

function findNode(root: any, value: any): any {
  if (!root || root.val === value) return root;
  return findNode(root.left, value) ?? findNode(root.right, value);
}

function decode(kind: string, value: any, ctx: Context): any {
  switch (kind) {
    case 'ListNode':
      return link(value).head;
    case 'ListNode[]':
      return value.map((v: any[]) => link(v).head);
    case 'TreeNode':
      return (ctx.tree = buildTree(value));
    case 'nodeOf':
      return findNode(ctx.tree, value);
    case 'cyclic': {
      const { head, nodes } = link(value[0]);
      ctx.nodes = nodes;
      if (value[1] >= 0) nodes[nodes.length - 1].next = nodes[value[1]];
      return head;
    }
    case 'joined':
      if (!ctx.hasShared) {
        ctx.shared = link(value[1]).head;
        ctx.hasShared = true;
      }
      return link(value[0], ctx.shared).head;
    case 'RandomNode': {
      const nodes = value.map(([v]: any[]) => new RandomNode(v));
      value.forEach(([, r]: any[], i: number) => {
        nodes[i].next = nodes[i + 1] ?? null;
        nodes[i].random = r === null ? null : nodes[r];
      });
      ctx.originals = new Set(nodes);
      return nodes[0] ?? null;
    }
    case 'GraphNode': {
      const nodes = value.map((_: any, i: number) => new GraphNode(i + 1));
      value.forEach((near: number[], i: number) => (nodes[i].neighbors = near.map((j) => nodes[j - 1])));
      ctx.originals = new Set(nodes);
      return nodes[0] ?? null;
    }
    default:
      return value;
  }
}

function checkCopy(node: any, ctx: Context) {
  if (ctx.originals?.has(node)) throw new Error('The result uses a node of the original. Make a new node for each one.');
}

function encode(kind: string, value: any, ctx: Context): any {
  switch (kind) {
    case 'ListNode': {
      const out = [];
      for (let n = value; n; n = n.next) {
        out.push(n.val);
        if (out.length > MAX_NODES) throw new Error('The returned list never ends. Check for a cycle.');
      }
      return out;
    }
    case 'TreeNode': {
      const out: any[] = [];
      const queue = [value];
      for (let i = 0; i < queue.length; i++) {
        const node = queue[i];
        out.push(node ? node.val : null);
        if (node) queue.push(node.left, node.right);
        if (i > MAX_NODES * 2) throw new Error('The returned tree never ends. Check for a cycle.');
      }
      while (out.length && out[out.length - 1] === null) out.pop();
      return out;
    }
    case 'nodeVal':
      return value ? value.val : null;
    case 'cyclicIndex':
      return ctx.nodes!.indexOf(value);
    case 'RandomNode': {
      const nodes: any[] = [];
      for (let n = value; n; n = n.next) {
        checkCopy(n, ctx);
        nodes.push(n);
        if (nodes.length > MAX_NODES) throw new Error('The returned list never ends. Check for a cycle.');
      }
      return nodes.map((n) => {
        if (n.random && !nodes.includes(n.random)) throw new Error('A random pointer leads outside the copied list.');
        return [n.val, n.random ? nodes.indexOf(n.random) : null];
      });
    }
    case 'GraphNode': {
      if (!value) return [];
      const seen = new Map<number, any>([[value.val, value]]);
      for (const node of seen.values()) {
        checkCopy(node, ctx);
        for (const near of node.neighbors) if (!seen.has(near.val)) seen.set(near.val, near);
      }
      return [...seen.keys()].sort((a, b) => a - b).map((v) => seen.get(v).neighbors.map((n: any) => n.val));
    }
    case 'void':
      return null;
    default:
      return value === undefined ? null : value;
  }
}

const decodeAll = (params: TaskParam[], values: any[], ctx: Context) => params.map(([, kind], i) => decode(kind, values[i], ctx));

function runCase(target: any, task: Omit<DsaTask, 'cases'>, input: any[]): unknown {
  const ctx: Context = {};
  if (task.mode === 'codec') {
    const text = new target().serialize(decode('TreeNode', input[0], ctx));
    if (typeof text !== 'string') throw new Error('serialize must return a string.');
    return encode('TreeNode', new target().deserialize(text), ctx);
  }
  if (task.methods) {
    const object = new target(...decodeAll(task.params, input[0], ctx));
    return input[1].map(([op, ...values]: any[]) => {
      const method = task.methods!.find((m) => m.name === op)!;
      return encode(method.returns, object[op](...decodeAll(method.params, values, ctx)), ctx);
    });
  }
  const args = decodeAll(task.params, input, ctx);
  const result = target(...args);
  if (task.mode === 'inPlace') return encode(task.params[0][1], args[0], ctx);
  if (task.mode === 'prefix') return args[0].slice(0, result);
  return encode(task.returns, result, ctx);
}

const rejectInfinite = (_key: string, value: unknown) => {
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('The result is infinite or not a number.');
  return value;
};

const show = (value: unknown) => {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};

export function runJs(code: string, task: Omit<DsaTask, 'cases'>, inputs: unknown[]): RunResult {
  let log: string[] = [];
  const print = (...items: unknown[]) => {
    if (log.length < 200) log.push(items.map(show).join(' '));
  };
  const console = { log: print, info: print, warn: print, error: print, debug: print };
  const Node = task.params.some(([, kind]) => kind === 'GraphNode') ? GraphNode : RandomNode;

  let build: (...args: unknown[]) => unknown;
  try {
    build = new Function('console', 'ListNode', 'TreeNode', 'Node', `${code}\n;return typeof ${task.name} === 'undefined' ? undefined : ${task.name};`) as typeof build;
  } catch (err) {
    return { error: String(err), results: [] };
  }

  const results = inputs.map((input): CaseResult => {
    log = [];
    const start = performance.now();
    const entry: CaseResult = { ms: 0, log: '' };
    try {
      const target = build(console, ListNode, TreeNode, Node);
      if (!target) throw new Error(`${task.name} is not defined. Keep the name from the starter code.`);
      // Copy the input, because a solution may change it. Copy the output, so it can be sent to the page.
      entry.output = JSON.parse(JSON.stringify(runCase(target, task, JSON.parse(JSON.stringify(input))) ?? null, rejectInfinite));
    } catch (err) {
      entry.error = String(err);
    }
    entry.ms = performance.now() - start;
    entry.log = log.join('\n').slice(0, 5000);
    return entry;
  });
  return { results };
}
