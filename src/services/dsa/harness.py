# Runs a Python solution against test cases. Loaded into Pyodide by pyWorker.ts.
# runJs.ts and runJava.ts do the same for the other languages: keep them in step.
import contextlib, io, json, time, traceback
from collections import deque

MAX_NODES = 10000
PRELUDE = """
from typing import *
from collections import *
from functools import *
from itertools import *
from heapq import *
from bisect import *
import collections, functools, itertools, heapq, bisect, math, string, random, re, operator
"""


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


class RandomNode:
    def __init__(self, x=0, next=None, random=None):
        self.val = x
        self.next = next
        self.random = random


class GraphNode:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []


def link(values, tail=None):
    nodes = [ListNode(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if nodes:
        nodes[-1].next = tail
    return (nodes[0] if nodes else tail), nodes


def build_tree(values):
    if not values:
        return None
    root = TreeNode(values[0])
    queue, i = deque([root]), 1
    while queue and i < len(values):
        node = queue.popleft()
        for side in ("left", "right"):
            if i < len(values):
                if values[i] is not None:
                    child = TreeNode(values[i])
                    setattr(node, side, child)
                    queue.append(child)
                i += 1
    return root


def tree_nodes(root):
    stack = [root]
    while stack:
        node = stack.pop()
        if node:
            yield node
            stack += [node.left, node.right]


def decode(kind, value, ctx):
    if kind == "ListNode":
        return link(value)[0]
    if kind == "ListNode[]":
        return [link(v)[0] for v in value]
    if kind == "TreeNode":
        ctx["tree"] = build_tree(value)
        return ctx["tree"]
    if kind == "nodeOf":  # a node of the tree, given by value
        return next(n for n in tree_nodes(ctx["tree"]) if n.val == value)
    if kind == "cyclic":  # [values, index the tail links to]
        head, ctx["nodes"] = link(value[0])
        if value[1] >= 0:
            ctx["nodes"][-1].next = ctx["nodes"][value[1]]
        return head
    if kind == "joined":  # [own values, values shared with the other list]
        if "shared" not in ctx:
            ctx["shared"] = link(value[1])[0]
        return link(value[0], ctx["shared"])[0]
    if kind == "RandomNode":  # [[value, index of random or null], ...]
        nodes = [RandomNode(v) for v, _ in value]
        for i, (_, r) in enumerate(value):
            nodes[i].next = nodes[i + 1] if i + 1 < len(nodes) else None
            nodes[i].random = None if r is None else nodes[r]
        ctx["originals"] = {id(n) for n in nodes}
        ctx["keep"] = nodes
        return nodes[0] if nodes else None
    if kind == "GraphNode":  # adjacency list, node values start at 1
        nodes = [GraphNode(i + 1) for i in range(len(value))]
        for node, near in zip(nodes, value):
            node.neighbors = [nodes[j - 1] for j in near]
        ctx["originals"] = {id(n) for n in nodes}
        ctx["keep"] = nodes
        return nodes[0] if nodes else None
    return value


def check_copy(node, ctx):
    if id(node) in ctx["originals"]:
        raise ValueError("The result uses a node of the original. Make a new node for each one.")


def encode(kind, value, ctx):
    if kind == "ListNode":
        out = []
        while value is not None:
            out.append(value.val)
            value = value.next
            if len(out) > MAX_NODES:
                raise ValueError("The returned list never ends. Check for a cycle.")
        return out
    if kind == "TreeNode":
        out, queue, seen = [], deque([value]), 0
        while queue:
            node = queue.popleft()
            out.append(None if node is None else node.val)
            if node is not None:
                queue += [node.left, node.right]
                seen += 1
                if seen > MAX_NODES:
                    raise ValueError("The returned tree never ends. Check for a cycle.")
        while out and out[-1] is None:
            out.pop()
        return out
    if kind == "nodeVal":
        return None if value is None else value.val
    if kind == "cyclicIndex":
        return next((i for i, n in enumerate(ctx["nodes"]) if n is value), -1)
    if kind == "RandomNode":
        nodes = []
        while value is not None:
            check_copy(value, ctx)
            nodes.append(value)
            value = value.next
            if len(nodes) > MAX_NODES:
                raise ValueError("The returned list never ends. Check for a cycle.")
        index = {id(n): i for i, n in enumerate(nodes)}
        for n in nodes:
            if n.random is not None and id(n.random) not in index:
                raise ValueError("A random pointer leads outside the copied list.")
        return [[n.val, None if n.random is None else index[id(n.random)]] for n in nodes]
    if kind == "GraphNode":
        if value is None:
            return []
        seen, queue = {value.val: value}, deque([value])
        while queue:
            node = queue.popleft()
            check_copy(node, ctx)
            for near in node.neighbors:
                if near.val not in seen:
                    seen[near.val] = near
                    queue.append(near)
        return [[n.val for n in seen[v].neighbors] for v in sorted(seen)]
    if kind == "void":
        return None
    return value


def call(fn, params, values, ctx):
    args = [decode(kind, v, ctx) for (_, kind), v in zip(params, values)]
    return fn(*args), args


def run_case(space, task, case):
    ctx = {}
    name = task["name"]
    if name not in space and not ("methods" not in task and "Solution" in space):
        raise NameError(f"{name} is not defined. Keep the name from the starter code.")
    if task.get("mode") == "codec":
        root = decode("TreeNode", case[0], ctx)
        text = space[name]().serialize(root)
        if not isinstance(text, str):
            raise TypeError("serialize must return a string.")
        return encode("TreeNode", space[name]().deserialize(text), ctx)
    if "methods" in task:
        obj, _ = call(space[name], task["params"], case[0], ctx)
        methods = {m["name"]: m for m in task["methods"]}
        out = []
        for op, *values in case[1]:
            result, _ = call(getattr(obj, op), methods[op]["params"], values, ctx)
            out.append(encode(methods[op]["returns"], result, ctx))
        return out
    fn = getattr(space["Solution"](), name) if "Solution" in space else space[name]
    result, args = call(fn, task["params"], case, ctx)
    if task.get("mode") == "inPlace":
        return encode(task["params"][0][1], args[0], ctx)
    if task.get("mode") == "prefix":
        return args[0][:result]
    return encode(task["returns"], result, ctx)


def clean_error(err):
    """Keeps only the part of the traceback that is about the user's code."""
    if isinstance(err, SyntaxError):
        return f"SyntaxError on line {err.lineno}: {err.msg}"
    lines = [f.lineno for f in traceback.extract_tb(err.__traceback__) if f.filename == "solution.py"]
    where = f" on line {lines[-1]}" if lines else ""
    return f"{type(err).__name__}{where}: {err}"


def reject_infinite(_):
    raise ValueError("The result is infinite or not a number.")


def run(code, task_json, cases_json):
    task, cases = json.loads(task_json), json.loads(cases_json)
    kinds = [kind for _, kind in task["params"]]
    results = []
    try:
        program = compile(code, "solution.py", "exec")
    except SyntaxError as err:
        return json.dumps({"error": clean_error(err), "results": []})
    for case in cases:
        log, start = io.StringIO(), time.perf_counter()
        entry = {}
        with contextlib.redirect_stdout(log):
            try:
                space = {"__name__": "solution"}
                exec(PRELUDE, space)
                space.update(ListNode=ListNode, TreeNode=TreeNode, Node=GraphNode if "GraphNode" in kinds else RandomNode)
                exec(program, space)
                # Converting to text here also turns tuples into lists.
                output = json.dumps(run_case(space, task, case), default=list)
                entry["output"] = json.loads(output, parse_constant=reject_infinite)
            except BaseException as err:
                entry["error"] = clean_error(err)
        entry["ms"] = (time.perf_counter() - start) * 1000
        entry["log"] = log.getvalue()[:5000]
        results.append(entry)
    return json.dumps({"results": results})
