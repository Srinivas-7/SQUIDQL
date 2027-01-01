import type { QuizQuestion } from './core';

/** Content of the complexity pages. Tables use the notes format of data/core/index.ts. */

/* -------------------------------- Growth ---------------------------------- */

export interface Growth { id: string; label: string; name: string; steps: (n: number) => number }

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

/** From the slowest growth to the fastest. */
export const GROWTHS: Growth[] = [
  { id: 'const', label: 'O(1)', name: 'Constant', steps: () => 1 },
  { id: 'log', label: 'O(log n)', name: 'Logarithmic', steps: (n) => Math.log2(n) },
  { id: 'linear', label: 'O(n)', name: 'Linear', steps: (n) => n },
  { id: 'nlogn', label: 'O(n log n)', name: 'Linearithmic', steps: (n) => n * Math.log2(n) },
  { id: 'square', label: 'O(n²)', name: 'Quadratic', steps: (n) => n * n },
  { id: 'exp', label: 'O(2ⁿ)', name: 'Exponential', steps: (n) => 2 ** n },
  { id: 'fact', label: 'O(n!)', name: 'Factorial', steps: factorial },
];

const NAMES: [number, string][] = [[1e18, 'quintillion'], [1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']];
export const showSteps = (steps: number) => {
  const size = NAMES.find(([value]) => steps >= value);
  return size ? `${(steps / size[0]).toFixed(1)} ${size[1]}` : Math.round(steps).toLocaleString('en-US');
};

/* ------------------------------- Notations -------------------------------- */

export interface Notation { id: 'O' | 'Omega' | 'Theta' | 'o' | 'omega'; symbol: string; name: string; like: string; short: string; everyday: string; example: string; formal: string }

export const NOTATIONS: Notation[] = [
  {
    id: 'O', symbol: 'O', name: 'Big O', like: '≤',
    short: 'A ceiling. The work never grows faster than this.',
    everyday: '“I will reach home in at most 30 minutes.”',
    example: '3n + 5 is O(n). It is also O(n²): true, but a looser promise. We quote the tightest ceiling we know.',
    formal: 'f(n) is O(g(n)) if there are constants c > 0 and n₀ with f(n) ≤ c · g(n) for every n ≥ n₀.',
  },
  {
    id: 'Omega', symbol: 'Ω', name: 'Big Omega', like: '≥',
    short: 'A floor. The work grows at least this fast.',
    everyday: '“It takes at least 10 minutes, even with empty roads.”',
    example: 'Finding the largest number in an unsorted list is Ω(n), because you must look at every item.',
    formal: 'f(n) is Ω(g(n)) if there are constants c > 0 and n₀ with f(n) ≥ c · g(n) for every n ≥ n₀.',
  },
  {
    id: 'Theta', symbol: 'Θ', name: 'Big Theta', like: '=',
    short: 'Floor and ceiling together. The work grows exactly this fast.',
    everyday: '“It takes about 20 minutes, every time.”',
    example: '3n + 5 is Θ(n), because it is both O(n) and Ω(n). It is not Θ(n²).',
    formal: 'f(n) is Θ(g(n)) if it is both O(g(n)) and Ω(g(n)).',
  },
  {
    id: 'o', symbol: 'o', name: 'Little o', like: '<',
    short: 'A ceiling you never touch. The work grows strictly slower.',
    everyday: '“A cycle will always fall further and further behind a car.”',
    example: 'n is o(n²), because n / n² shrinks to 0. But n is not o(n).',
    formal: 'f(n) is o(g(n)) if f(n) / g(n) goes to 0 as n grows.',
  },
  {
    id: 'omega', symbol: 'ω', name: 'Little omega', like: '>',
    short: 'A floor you leave behind. The work grows strictly faster.',
    everyday: '“A car will always pull further and further ahead of a cycle.”',
    example: 'n² is ω(n), because n² / n keeps growing. But n² is not ω(n²).',
    formal: 'f(n) is ω(g(n)) if f(n) / g(n) goes to infinity as n grows.',
  },
];

export const CASES = [
  '| Case | The question it answers | Searching a list from left to right |',
  '| **Best** | What is the luckiest input? | The item is first: 1 step |',
  '| **Average** | What happens on a typical input? | About half the list: n / 2 steps, so O(n) |',
  '| **Worst** | What is the unluckiest input? | The item is last or missing: n steps, so O(n) |',
];

/* ------------------------------ Time classes ------------------------------ */

export interface TimeClass { id: string; picture: string; short: string; everyday: string; code: string; why: string; seen: string }

/** `id` matches GROWTHS. */
export const TIME_CLASSES: TimeClass[] = [
  { id: 'const', picture: 'One box opened, however long the row is.', short: 'The same work for 10 items or 10 million.', everyday: 'Opening a book at a page number you already know.', code: 'def first(nums):\n    return nums[0]', why: 'No loop. The computer jumps straight to the place.', seen: 'Array index, hash map lookup (on average), stack push and pop' },
  { id: 'log', picture: 'Blue is what is left to search: 16, 8, 4, 2, 1.', short: 'Every step throws away half of what is left.', everyday: 'Finding a word in a paper dictionary by opening it in the middle.', code: 'while lo <= hi:\n    mid = (lo + hi) // 2\n    if nums[mid] == target: return mid\n    if nums[mid] < target: lo = mid + 1\n    else: hi = mid - 1', why: 'You can halve 1,000,000 only about 20 times before 1 is left.', seen: 'Binary search, balanced trees, heap push and pop' },
  { id: 'linear', picture: 'Every box opened once.', short: 'Twice the items, twice the work.', everyday: 'Reading every name on a list to find your own.', code: 'total = 0\nfor x in nums:\n    total += x', why: 'One loop that visits each item once.', seen: 'Sum, maximum, two pointers, sliding window, prefix sums' },
  { id: 'nlogn', picture: 'The row is split log n times. Each level touches all n boxes.', short: 'A little more than linear. The price of a good sort.', everyday: 'Sorting exam papers: split the pile, sort the small piles, merge them.', code: 'def merge_sort(a):\n    if len(a) <= 1: return a\n    mid = len(a) // 2\n    return merge(merge_sort(a[:mid]),\n                 merge_sort(a[mid:]))', why: 'Halving gives log n levels, and merging each level costs n.', seen: 'Merge sort, heap sort, quick sort (on average), “sort it first” solutions' },
  { id: 'square', picture: 'Every item meets every item: an n by n grid.', short: 'Twice the items, four times the work.', everyday: 'Everyone in a room shakes hands with everyone else.', code: 'for i in range(n):\n    for j in range(n):\n        check(i, j)', why: 'A loop inside a loop: n times n. Three nested loops make O(n³).', seen: 'Brute-force pairs, bubble sort, tables for two strings' },
  { id: 'exp', picture: 'Every choice doubles the branches.', short: 'One more item doubles the work.', everyday: 'Trying every on/off setting of a row of switches.', code: 'def subsets(i):\n    if i == n: return\n    subsets(i + 1)   # skip item i\n    subsets(i + 1)   # take item i', why: 'Two calls at each of n levels: 2 × 2 × 2 …', seen: 'All subsets, recursion without memory' },
  { id: 'fact', picture: 'Three choices, then two, then one: 3! = 6 orders.', short: 'Every possible order of the items.', everyday: 'Trying every seating order at a table.', code: 'def permute(path, left):\n    if not left: print(path)\n    for x in left:\n        permute(path + [x], left - {x})', why: 'n choices, then n − 1, then n − 2 … There are n! orders to visit.', seen: 'All permutations, brute-force travelling salesman' },
];

export interface Rule { title: string; text: string; code: string; result: string }

export const RULES: Rule[] = [
  { title: 'Loops one after another: add', text: 'The work of each loop is added. n + n is 2n, and constants are dropped.', code: 'for x in a: print(x)\nfor x in a: print(x)', result: 'n + n = 2n → O(n)' },
  { title: 'Loops inside each other: multiply', text: 'The inner loop runs in full for every turn of the outer loop.', code: 'for x in a:\n    for y in a: print(x, y)', result: 'n × n → O(n²)' },
  { title: 'Keep only the biggest part', text: 'For large n the biggest term hides the rest. At n = 1000, n² is a million and n is only a thousand.', code: 'for x in a: print(x)\nfor x in a:\n    for y in a: print(x, y)', result: 'n + n² → O(n²)' },
  { title: 'The size halves each turn: log n', text: 'Look for × 2 or // 2. It does not matter how big the steps are, only that they multiply.', code: 'while n > 1:\n    n = n // 2', result: 'log₂ n turns → O(log n)' },
  { title: 'Two inputs: use two letters', text: 'Two lists can have different lengths, so do not call both of them n.', code: 'for x in a:\n    for y in b: print(x, y)', result: 'O(n × m), not O(n²)' },
  { title: 'Recursion: count the calls', text: 'Multiply the number of calls by the work inside one call. A quick ceiling is branches to the power of depth.', code: 'def fib(n):\n    if n < 2: return n\n    return fib(n-1) + fib(n-2)', result: '2 branches, depth n → O(2ⁿ)' },
];

export const WALKTHROUGH = [
  '| Line | How often it runs |',
  '| `seen = set()` | 1 |',
  '| `for x in nums:` | n |',
  '| `    if x in seen: return True` | n × 1 (a set lookup is O(1) on average) |',
  '| `    seen.add(x)` | n × 1 |',
  '| `return False` | 1 |',
  '| **Total** | 1 + n + n + n + 1 = 3n + 2, so **O(n) time** |',
];

export const MASTER = [
  'Many recursive solutions split the input into parts. Write the time as `T(n) = a · T(n / b) + n^d`: **a** calls, each on a part of size **n / b**, plus **n^d** work outside the calls. Then compare **d** with **log_b(a)**:',
  '| If | The answer is | Example |',
  '| d is bigger | O(n^d) | `T(n) = T(n/2) + n` is O(n) |',
  '| they are equal | O(n^d · log n) | Merge sort: `T(n) = 2T(n/2) + n` is O(n log n) |',
  '| d is smaller | O(n^(log_b a)) | `T(n) = 4T(n/2) + n` is O(n²) |',
];

/* --------------------------------- Space ---------------------------------- */

export interface SpaceClass { id: string; label: string; title: string; text: string; code: string; seen: string }

export const SPACE_CLASSES: SpaceClass[] = [
  { id: 'const', label: 'O(1)', title: 'A few variables', text: 'Two pointers need two boxes, whether the list has 10 items or 10 million.', code: 'lo, hi = 0, len(s) - 1\nwhile lo < hi:\n    s[lo], s[hi] = s[hi], s[lo]\n    lo += 1; hi -= 1', seen: 'Two pointers, in-place reverse' },
  { id: 'linear', label: 'O(n)', title: 'A copy or a set', text: 'In the worst case every item is stored once more.', code: 'seen = set()\nfor x in nums:\n    seen.add(x)', seen: 'Hash maps, sets, prefix sums, queues' },
  { id: 'square', label: 'O(n²)', title: 'A table', text: 'One cell for every pair of positions.', code: 'dp = [[0] * n\n      for _ in range(n)]', seen: 'Tables for two strings, adjacency matrix' },
];

export const TRADE_OFF = [
  '| Way to find a repeated number | Time | Extra space |',
  '| Compare every pair | O(n²) | O(1) |',
  '| Sort, then compare neighbours | O(n log n) | O(1) to O(n), depending on the sort |',
  '| Remember each number in a set | O(n) on average | O(n) |',
];

/* ------------------------------- Cheat sheet ------------------------------ */

export const LIMITS = [
  '| If n is up to | This is usually fast enough | Think of |',
  '| 10 | O(n!) | All permutations |',
  '| 20 | O(2ⁿ) | Subsets, bitmask |',
  '| 500 | O(n³) | Three loops, Floyd–Warshall |',
  '| 5,000 | O(n²) | Pairs, two-string tables |',
  '| 1,000,000 | O(n log n) or O(n) | Sorting, heap, hash map, two pointers |',
  '| 1,000,000,000 and more | O(log n) or O(1) | Binary search, a formula |',
];

export const STRUCTURES = [
  '| Structure | Access | Search | Insert | Delete |',
  '| Array | O(1) | O(n) | O(n) | O(n) |',
  '| Dynamic array, at the end | O(1) | O(n) | O(1) amortized | O(1) amortized |',
  '| Linked list, at a known node | O(n) | O(n) | O(1) | O(1) |',
  '| Stack or queue | – | O(n) | O(1) | O(1) |',
  '| Hash map, average | – | O(1) | O(1) | O(1) |',
  '| Hash map, worst | – | O(n) | O(n) | O(n) |',
  '| Balanced search tree | O(log n) | O(log n) | O(log n) | O(log n) |',
  '| Heap | O(1) for the top | O(n) | O(log n) | O(log n) for the top |',
  '| Trie, word of length L | – | O(L) | O(L) | O(L) |',
];

export const SORTS = [
  '| Algorithm | Best | Average | Worst | Extra space |',
  '| Bubble sort, with early exit | O(n) | O(n²) | O(n²) | O(1) |',
  '| Insertion sort | O(n) | O(n²) | O(n²) | O(1) |',
  '| Selection sort | O(n²) | O(n²) | O(n²) | O(1) |',
  '| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) |',
  '| Quick sort | O(n log n) | O(n log n) | O(n²) | O(log n) on average |',
  '| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) |',
  '| Counting sort, values up to k | O(n + k) | O(n + k) | O(n + k) | O(n + k) |',
];

export const GRAPHS = [
  '| Algorithm | Time | Extra space |',
  '| BFS or DFS | O(V + E) | O(V) |',
  '| Dijkstra with a binary heap | O((V + E) log V) | O(V + E) |',
  '| Topological sort | O(V + E) | O(V) |',
  '| Binary search | O(log n) | O(1) in a loop |',
];

/* ---------------------------------- Quiz ---------------------------------- */

export const COMPLEXITY_QUIZ: QuizQuestion[] = [
  { section: 'Time', q: 'What is the time complexity?', code: 'for i in range(n):\n    print(i)\nfor j in range(n):\n    print(j)', options: ['O(n)', 'O(2n), which cannot be made simpler', 'O(n²)', 'O(log n)'], answer: 0, why: 'The loops run one after another: n + n = 2n. The constant 2 is dropped.' },
  { section: 'Time', q: 'What is the time complexity?', code: 'i = 1\nwhile i < n:\n    i = i * 2', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], answer: 1, why: 'i doubles each turn, so it reaches n after about log₂ n turns.' },
  { section: 'Time', q: 'What is the time complexity?', code: 'for i in range(n):\n    for j in range(i, n):\n        print(i, j)', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], answer: 2, why: 'The inner loop runs n, n − 1, … 1 times. That adds up to n(n + 1) / 2, which grows like n².' },
  { section: 'Time', q: 'What is the time complexity?', code: 'for i in range(n):\n    j = 1\n    while j < n:\n        j = j * 2', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], answer: 1, why: 'The inner loop takes log n turns, and it runs n times.' },
  { section: 'Time', q: 'A solution takes 1 second for n = 1,000 and is O(n²). About how long does it take for n = 10,000?', options: ['10 seconds', '20 seconds', '100 seconds', '1,000 seconds'], answer: 2, why: 'n is 10 times bigger, so the work is 10² = 100 times bigger.' },
  { section: 'Notation', q: 'An algorithm takes 5n + 20 steps. Which statement is false?', options: ['It is O(n)', 'It is O(n²)', 'It is Θ(n)', 'It is Θ(n²)'], answer: 3, why: 'O is only a ceiling, so O(n²) is true but loose. Θ must fit exactly, and the exact growth is n.' },
  { section: 'Notation', q: 'Which notation gives a lower bound, a floor?', options: ['O', 'Ω', 'Θ', 'o'], answer: 1, why: 'Ω says the work grows at least this fast.' },
  { section: 'Notation', q: 'Is “Big O” the same as “worst case”?', options: ['Yes, always', 'No. Big O is a ceiling, and you can give one for the best, average or worst case', 'Yes, but only for sorting', 'No. Big O means the average case'], answer: 1, why: 'The case chooses the input. The notation describes how the work grows on that input.' },
  { section: 'Notation', q: 'Adding to the end of a dynamic array sometimes copies everything. Why do we still call it O(1) amortized?', options: ['The copy is free', 'Copies are so rare that the cost per add, averaged over many adds, stays constant', 'We only count the best case', 'The array never really grows'], answer: 1, why: 'The array doubles each time, so n adds cost fewer than 3n steps in total.' },
  { section: 'Space', q: 'How much extra space does this use?', code: 'def fact(n):\n    if n == 1: return 1\n    return n * fact(n - 1)', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, why: 'There are no lists, but n calls wait on the call stack at the same time.' },
  { section: 'Space', q: 'fib(n) without memory makes about 2ⁿ calls. How much stack space does it need?', options: ['O(1)', 'O(n)', 'O(2ⁿ)', 'O(n²)'], answer: 1, why: 'The calls do not all wait at once. Only one path of the tree is open, and it is at most n deep.' },
  { section: 'Space', q: 'You find a repeated number with a set instead of comparing every pair. What did you trade?', options: ['More time for less space', 'More space for less time', 'Nothing, it is better in every way', 'Accuracy for speed'], answer: 1, why: 'Time falls from O(n²) to O(n) on average. Extra space grows from O(1) to O(n).' },
];
