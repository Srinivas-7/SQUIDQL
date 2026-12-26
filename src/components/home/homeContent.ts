import type { TableSchema } from '../../types';
import type { NavPage } from '../layout/Navbar';
import { DSA_PATTERNS, DSA_SLUGS } from '../../data/dsa';
import {
  ALL_CHALLENGES,
  CHALLENGES,
  DATALEMUR_SQL_CHALLENGES,
  HACKERRANK_SQL_CHALLENGES,
  LEETCODE_50_CHALLENGES,
  SQLZOO_SQL_CHALLENGES,
  STRATASCRATCH_SQL_CHALLENGES,
  W3SCHOOLS_SQL_CHALLENGES,
} from '../../data/challenges';

/** Small table behind the live demo. The query below really runs against it. */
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
];

export const DEMO = {
  label: 'Top earner per team',
  task: 'Who is the highest-paid person on each team?',
  sql: `SELECT team, name, salary FROM (
  SELECT *, RANK() OVER (
    PARTITION BY team
    ORDER BY salary DESC
  ) AS r FROM employees
) WHERE r = 1;`,
};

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
  { name: 'Subquery', hint: 'a question inside a question', question: 'Who earns more than the average?', sql: 'SELECT name FROM employees\nWHERE salary > (\n  SELECT AVG(salary) FROM employees\n);', questionId: 27 },
  { name: 'EXISTS', hint: 'is there at least one match?', question: 'Which customers have ordered at all?', sql: 'SELECT name FROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id\n);', questionId: 29 },
  { name: 'Window', hint: 'rank without losing rows', question: 'How does each salary rank in its team?', sql: 'SELECT name, team, RANK() OVER (\n  PARTITION BY team\n  ORDER BY salary DESC\n) AS place\nFROM employees;', questionId: 46 },
];

export interface TrackCard {
  /** Resource id for /resources. Empty means the SQL 50 problem list. */
  id: string;
  name: string;
  count: number;
  note?: string;
}

export const TRACKS: TrackCard[] = [
  { id: '', name: 'SQL 50', count: CHALLENGES.length, note: 'five levels, first filter to interview arena' },
  { id: 'hackerrank-sql', name: 'HackerRank SQL', count: HACKERRANK_SQL_CHALLENGES.length },
  { id: 'sqlzoo', name: 'SQLZoo', count: SQLZOO_SQL_CHALLENGES.length },
  { id: 'leetcode-50', name: 'LeetCode SQL 50', count: LEETCODE_50_CHALLENGES.length },
  { id: 'stratascratch', name: 'StrataScratch', count: STRATASCRATCH_SQL_CHALLENGES.length, note: 'data science and analytics roles' },
  { id: 'w3schools-sql', name: 'W3Schools SQL', count: W3SCHOOLS_SQL_CHALLENGES.length, note: 'gentle exercises for day one' },
  { id: 'datalemur-sql', name: 'DataLemur SQL', count: DATALEMUR_SQL_CHALLENGES.length },
];

/** The three parts of the site. */
export const AREAS: { page: NavPage; name: string; note: string }[] = [
  { page: 'dsa', name: 'DSA Sheet', note: `${DSA_SLUGS.length} problems in ${DSA_PATTERNS.length} patterns, with a code editor and LeetCode links` },
  { page: 'resources', name: 'SQL Practice', note: `${ALL_CHALLENGES.length} problems in ${TRACKS.length} tracks, run on a real database` },
  { page: 'core', name: 'Core Subjects', note: 'OOP, DBMS, OS and Networks: notes, interview questions and quizzes' },
];

export const FAQS: [string, string][] = [
  ['Is SquidQL really free?', 'Yes. The DSA sheet, every SQL track, the core subject notes and both editors are free to use.'],
  ['Do I need an account?', 'No. Open a problem and start typing. Sign in with Google only if you want your solved problems and streak on another device.'],
  ['Which languages can I use for DSA?', 'Python and JavaScript. Your code runs in your browser. Every problem also links to LeetCode, where you can use other languages.'],
  ['Which SQL does it use?', 'SQLite, compiled to WebAssembly and running in your browser. Standard SELECT queries, joins, subqueries, CTEs and window functions all work.'],
  ['How are answers checked?', 'When you submit, your SQL query or your code runs against several test cases. If one fails, you see your output next to the expected one.'],
  ['What is in Core Subjects?', 'Short notes on OOP, DBMS, operating systems and computer networks, with common interview questions and a quiz for each subject.'],
  ['What is the Daily Mix?', 'Three small tasks a day: one DSA problem, one SQL problem and one core subject question. They come from what you have not done yet, and older ones return for revision. Finish all three to keep your streak.'],
  ['Where is my progress saved?', 'In this browser. If you sign in, solved problems, revised topics and SQL drafts also sync to your account. DSA code stays on the device you wrote it on.'],
];
