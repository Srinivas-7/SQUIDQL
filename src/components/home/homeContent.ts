import type { TableSchema } from '../../types';
import {
  CHALLENGES,
  DATALEMUR_SQL_CHALLENGES,
  HACKERRANK_SQL_CHALLENGES,
  LEETCODE_50_CHALLENGES,
  SQLZOO_SQL_CHALLENGES,
  STRATASCRATCH_SQL_CHALLENGES,
  W3SCHOOLS_SQL_CHALLENGES,
} from '../../data/challenges';

/** Small tables behind the live demo. Queries below really run against them. */
export const DEMO_TABLES: TableSchema[] = [
  {
    name: 'employees',
    columns: [
      { name: 'id', type: 'INTEGER', primaryKey: true },
      { name: 'name', type: 'TEXT' },
      { name: 'team', type: 'TEXT' },
      { name: 'salary', type: 'INTEGER' },
    ],
    seedData: [
      { id: 1, name: 'Priya', team: 'Engineering', salary: 138000 },
      { id: 2, name: 'Alex', team: 'Engineering', salary: 145000 },
      { id: 3, name: 'Marcus', team: 'Analytics', salary: 120000 },
      { id: 4, name: 'Sarah', team: 'Analytics', salary: 115000 },
      { id: 5, name: 'Elena', team: 'Product', salary: 130000 },
      { id: 6, name: 'Tom', team: 'Product', salary: 98000 },
    ],
  },
  {
    name: 'customers',
    columns: [
      { name: 'id', type: 'INTEGER', primaryKey: true },
      { name: 'name', type: 'TEXT' },
    ],
    seedData: [
      { id: 1, name: 'Asha' },
      { id: 2, name: 'Ben' },
      { id: 3, name: 'Chen' },
      { id: 4, name: 'Dora' },
    ],
  },
  {
    name: 'orders',
    columns: [
      { name: 'id', type: 'INTEGER', primaryKey: true },
      { name: 'customer_id', type: 'INTEGER' },
      { name: 'category', type: 'TEXT' },
      { name: 'amount', type: 'INTEGER' },
      { name: 'day', type: 'TEXT' },
    ],
    seedData: [
      { id: 1, customer_id: 1, category: 'Books', amount: 40, day: '2026-01-04' },
      { id: 2, customer_id: 1, category: 'Tools', amount: 220, day: '2026-01-19' },
      { id: 3, customer_id: 3, category: 'Tools', amount: 180, day: '2026-02-02' },
      { id: 4, customer_id: 3, category: 'Books', amount: 25, day: '2026-02-11' },
      { id: 5, customer_id: 1, category: 'Games', amount: 60, day: '2026-03-08' },
    ],
  },
];

export interface Demo {
  label: string;
  task: string;
  sql: string;
}

export const DEMOS: Demo[] = [
  {
    label: 'Top earner per team',
    task: 'Who is the highest-paid person on each team?',
    sql: `SELECT team, name, salary FROM (
  SELECT *, RANK() OVER (
    PARTITION BY team ORDER BY salary DESC
  ) AS r FROM employees
) WHERE r = 1;`,
  },
  {
    label: 'Revenue by category',
    task: 'Which categories bring in the most money?',
    sql: `SELECT category, SUM(amount) AS revenue
FROM orders
GROUP BY category
ORDER BY revenue DESC;`,
  },
  {
    label: 'Who never ordered?',
    task: 'Find every customer without a single order.',
    sql: `SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`,
  },
  {
    label: 'Above-average salaries',
    task: 'Who earns more than the company average?',
    sql: `SELECT name, salary
FROM employees
WHERE salary > (
  SELECT AVG(salary) FROM employees
);`,
  },
  {
    label: 'Orders by month',
    task: 'How many orders came in each month?',
    sql: `SELECT strftime('%Y-%m', day) AS month,
  COUNT(*) AS orders
FROM orders
GROUP BY month;`,
  },
  {
    label: 'Second-highest salary',
    task: 'What is the second-highest salary?',
    sql: `SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 1;`,
  },
];

export interface Clause {
  name: string;
  hint: string;
  question: string;
  sql: string;
  questionId: number;
}

/** Tiles in "Same table. Your clause." Each opens a matching SQL 50 problem. */
export const CLAUSES: Clause[] = [
  { name: 'WHERE', hint: 'keep only the rows you want', question: 'Who earns between 100k and 130k?', sql: 'SELECT name, salary\nFROM employees\nWHERE salary BETWEEN 100000 AND 130000;', questionId: 6 },
  { name: 'ORDER BY', hint: 'put the answer in order', question: 'Who has the highest salary?', sql: 'SELECT name, salary\nFROM employees\nORDER BY salary DESC\nLIMIT 1;', questionId: 4 },
  { name: 'GROUP BY', hint: 'one row per group', question: 'How many people are on each team?', sql: 'SELECT team, COUNT(*) AS people\nFROM employees\nGROUP BY team;', questionId: 2 },
  { name: 'HAVING', hint: 'filter after grouping', question: 'Which teams have more than two people?', sql: 'SELECT team, COUNT(*) AS people\nFROM employees\nGROUP BY team\nHAVING COUNT(*) > 2;', questionId: 3 },
  { name: 'JOIN', hint: 'bring two tables together', question: 'What did each customer buy?', sql: 'SELECT c.name, o.category\nFROM customers c\nJOIN orders o ON o.customer_id = c.id;', questionId: 16 },
  { name: 'Subquery', hint: 'a question inside a question', question: 'Who earns more than the average?', sql: 'SELECT name FROM employees\nWHERE salary > (\n  SELECT AVG(salary) FROM employees\n);', questionId: 21 },
  { name: 'EXISTS', hint: 'is there at least one match?', question: 'Which customers have ordered at all?', sql: 'SELECT name FROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id\n);', questionId: 29 },
  { name: 'Window', hint: 'rank without losing rows', question: 'How does each salary rank in its team?', sql: 'SELECT name, team, RANK() OVER (\n  PARTITION BY team\n  ORDER BY salary DESC\n) AS place\nFROM employees;', questionId: 46 },
];

export interface TrackCard {
  /** Resource id for /resources. Empty means the SQL 50 problem list. */
  id: string;
  kind: string;
  name: string;
  count: number;
  note?: string;
  tone: 'green' | 'green2' | 'ink' | 'sand';
  cols: number;
  tall?: boolean;
}

export const TRACKS: TrackCard[] = [
  { id: '', kind: 'Start here', name: 'SQL 50', count: CHALLENGES.length, note: 'five levels, first filter to interview arena', tone: 'green', cols: 4, tall: true },
  { id: 'hackerrank-sql', kind: 'Practice', name: 'HackerRank SQL', count: HACKERRANK_SQL_CHALLENGES.length, tone: 'ink', cols: 4 },
  { id: 'sqlzoo', kind: 'Interactive', name: 'SQLZoo', count: SQLZOO_SQL_CHALLENGES.length, tone: 'sand', cols: 4 },
  { id: 'leetcode-50', kind: 'Study plan', name: 'LeetCode SQL 50', count: LEETCODE_50_CHALLENGES.length, tone: 'green2', cols: 5 },
  { id: 'stratascratch', kind: 'Interview', name: 'StrataScratch', count: STRATASCRATCH_SQL_CHALLENGES.length, note: 'data science and analytics roles', tone: 'ink', cols: 3, tall: true },
  { id: 'w3schools-sql', kind: 'Fundamentals', name: 'W3Schools SQL', count: W3SCHOOLS_SQL_CHALLENGES.length, note: 'gentle exercises for day one', tone: 'sand', cols: 4, tall: true },
  { id: 'datalemur-sql', kind: 'Interview', name: 'DataLemur SQL', count: DATALEMUR_SQL_CHALLENGES.length, tone: 'green', cols: 5 },
];

export const FAQS: [string, string][] = [
  ['Is SquidQL really free?', 'Yes. Every problem, every track and the editor are free to use.'],
  ['Do I need an account?', 'No. Open a problem and start typing. Sign in with Google only if you want your solved problems and streak on another device.'],
  ['Which SQL does it use?', 'SQLite, compiled to WebAssembly and running in your browser. Standard SELECT queries, joins, subqueries, CTEs and window functions all work.'],
  ['How are answers checked?', 'You see the exact output you need up front. When you submit, your query runs against up to 10 test datasets, and any mismatch is shown side by side with the expected result.'],
  ['Where is my progress saved?', 'In this browser, including unfinished drafts. If you sign in, it also syncs to your account.'],
];
