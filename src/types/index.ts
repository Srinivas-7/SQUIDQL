export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ChallengeStatus = 'locked' | 'available' | 'in_progress' | 'solved';

export interface ColumnSchema {
  name: string;
  type: string;
  primaryKey?: boolean;
  foreignKey?: string;
  isNullable?: boolean;
}

export interface TableSchema {
  name: string;
  description?: string;
  columns: ColumnSchema[];
  seedData: Record<string, any>[];
  rows?: Record<string, any>[];
}

export interface TestCase {
  name: string;
  query: string;
  expectedOutput: Record<string, any>[];
}

export interface Challenge {
  id: number;
  track?: string;
  section?: string;
  level?: 1 | 2 | 3 | 4 | 5;
  levelTitle?: string;
  title: string;
  difficulty: Difficulty;
  concepts: string[];
  description: string;
  /** Why the sample data produces the expected output. */
  explanation?: string;
  schemaDescription?: string;
  tables: TableSchema[];
  initialQuery: string;
  solutionQuery?: string;
  testCases?: TestCase[];
  hints: string[];
  xp: number;
  orderDependent?: boolean;
}

export interface UserProgressRecord {
  solvedAt: string;
  attempts: number;
  executionTimeMs: number;
  hintsUsedCount: number;
}

/** A DSA problem, notes topic, quiz answer or finished Daily Mix. The latest `at` wins when copies are merged. */
export interface StudyMark {
  done: boolean;
  at: string;
}

export interface UserProgress {
  completedChallenges: Record<number, UserProgressRecord>;
  inProgressQueries: Record<number, string>;
  currentStreak: number;
  bestStreak: number;
  totalXp: number;
  lastActiveDate: string;
  lastSolvedId?: number;
  /** Keys look like `dsa:two-sum`, `core:os/deadlock`, `quiz:os/12` and `mix:2026-12-26`. */
  studyMarks?: Record<string, StudyMark>;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
  memberSince: string;
  isGuest: boolean;
}

export interface QueryResult {
  columns: string[];
  values: any[][];
  rowCount: number;
  executionTimeMs: number;
  error?: string;
  line?: number;
  column?: number;
}

export interface ResultSet {
  columns: string[];
  values: any[][];
}

export interface TestCaseRun {
  id: number;
  name: string;
  purpose: string;
  tables: TableSchema[];
  expected: ResultSet;
  /** Filled in after a submission. */
  actual?: ResultSet & { error?: string };
  passed?: boolean;
  reason?: string;
}

export interface SubmissionResult {
  success: boolean;
  message: string;
  testResults?: TestCaseRun[];
  passedCount?: number;
  totalCount?: number;
  expectedColumns?: string[];
  receivedColumns?: string[];
  expectedRowCount?: number;
  receivedRowCount?: number;
  rowCountDiff?: number;
  hint?: string;
  xpGained?: number;
  milestoneReached?: string;
  executionTimeMs?: number;
}

export interface ConceptMastery {
  name: string;
  completed: number;
  total: number;
  percentage: number;
  color: string;
}
