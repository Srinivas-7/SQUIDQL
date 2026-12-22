import initSqlJs from 'sql.js';
import type { Database, SqlJsStatic } from 'sql.js';
import type { Challenge, QueryResult, ResultSet, SubmissionResult, TableSchema, TestCaseRun } from '../types';
import { generateTestCases } from './testCaseGenerator';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

let SQL: SqlJsStatic | null = null;
let sqlInitPromise: Promise<SqlJsStatic> | null = null;

export async function getSqlEngine(): Promise<SqlJsStatic> {
  if (SQL) return SQL;
  if (!sqlInitPromise) {
    sqlInitPromise = initSqlJs({
      locateFile: () => sqlWasmUrl
    }).then((engine) => {
      SQL = engine;
      return engine;
    });
  }
  return sqlInitPromise;
}

/**
 * Creates and populates an in-memory SQLite sandbox database for the given tables.
 */
/** SQLite has no ENUM type: store those columns as TEXT. Other types pass through. */
export function toSqliteType(type: string): string {
  return /^\s*ENUM\s*\(/i.test(type) ? 'TEXT' : type;
}

export async function createSandboxDatabase(tables: TableSchema[]): Promise<Database> {
  const engine = await getSqlEngine();
  const db = new engine.Database();

  // MySQL-style helpers that SQLite lacks but problems (and learners) use.
  db.create_function('REPEAT', (s: any, n: any) =>
    s === null || n === null ? null : String(s).repeat(Math.max(0, Math.floor(Number(n))))
  );

  for (const table of tables) {
    // Build CREATE TABLE statement
    const colDefs = table.columns.map((c) => {
      let def = `"${c.name}" ${toSqliteType(c.type)}`;
      if (c.primaryKey) def += ' PRIMARY KEY';
      if (c.isNullable === false) def += ' NOT NULL';
      return def;
    }).join(', ');

    db.run(`CREATE TABLE "${table.name}" (${colDefs});`);

    // Insert seed records
    const records = table.seedData || table.rows || [];
    if (records.length > 0) {
      for (const row of records) {
        const keys = Object.keys(row);
        const colNames = keys.map((k) => `"${k}"`).join(', ');
        const placeholders = keys.map(() => '?').join(', ');
        const values = keys.map((k) => row[k]);

        db.run(`INSERT INTO "${table.name}" (${colNames}) VALUES (${placeholders});`, values);
      }
    }
  }

  return db;
}

/**
 * Executes a user SQL query in an isolated SQLite database.
 */
export async function executeQuery(
  rawSql: string,
  tables: TableSchema[],
  timeoutMs: number = 3000
): Promise<QueryResult> {
  const sql = rawSql.trim();
  if (!sql) {
    return {
      columns: [],
      values: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: 'Query is empty. Please enter a valid SQL query.'
    };
  }

  // Basic security check: disallow pragma/attach attempts in sandbox
  const lowerSql = sql.toLowerCase();
  if (lowerSql.includes('pragma ') || lowerSql.includes('attach ') || lowerSql.includes('load_extension')) {
    return {
      columns: [],
      values: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: 'Security Sandbox: PRAGMA and ATTACH operations are restricted in this environment.'
    };
  }

  let db: Database | null = null;
  const startTime = performance.now();

  try {
    db = await createSandboxDatabase(tables);

    // Run query with timeout safety
    const execPromise = new Promise<{ columns: string[]; values: any[][] }>((resolve, reject) => {
      try {
        const res = db!.exec(sql);
        if (!res || res.length === 0) {
          resolve({ columns: [], values: [] });
        } else {
          // Take the result of the last executed statement
          const lastResult = res[res.length - 1];
          // Limit to max 500 rows for browser performance
          const values = lastResult.values.slice(0, 500);
          resolve({
            columns: lastResult.columns,
            values: values
          });
        }
      } catch (err: any) {
        reject(err);
      }
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Query execution timeout exceeded (3000ms). Check for infinite recursion or unindexed Cartesian joins.')), timeoutMs);
    });

    const result = await Promise.race([execPromise, timeoutPromise]);
    const executionTimeMs = Math.round(performance.now() - startTime);

    return {
      columns: result.columns,
      values: result.values,
      rowCount: result.values.length,
      executionTimeMs
    };
  } catch (err: any) {
    const executionTimeMs = Math.round(performance.now() - startTime);
    const friendlyError = formatFriendlyError(err.message || 'Unknown SQL execution error');

    return {
      columns: [],
      values: [],
      rowCount: 0,
      executionTimeMs,
      error: friendlyError.message,
      line: friendlyError.line,
      column: friendlyError.column
    };
  } finally {
    if (db) {
      try {
        db.close();
      } catch {
        // ignore close errors
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Test cases
// ---------------------------------------------------------------------------

/** Runs several read-only queries on one dataset. A query that fails gives null. */
async function runQueries(tables: TableSchema[], queries: string[]): Promise<(ResultSet | null)[]> {
  const db = await createSandboxDatabase(tables);
  try {
    return queries.map((sql) => {
      try {
        const last = db.exec(sql).pop();
        return last ? { columns: last.columns, values: last.values } : { columns: [], values: [] };
      } catch {
        return null;
      }
    });
  } finally {
    db.close();
  }
}

const testSuiteCache = new Map<number, Promise<TestCaseRun[]>>();

/**
 * The challenge's test cases, each with the reference solution's output on it.
 * Test 1 is always the sample data shown in the problem. Cached per challenge.
 */
export function getChallengeTestCases(challenge: Challenge): Promise<TestCaseRun[]> {
  const cached = testSuiteCache.get(challenge.id);
  if (cached) return cached;

  const build = (async () => {
    const solution = challenge.solutionQuery;
    if (!solution) return [];
    const cases = await generateTestCases(challenge, runQueries);
    return Promise.all(
      cases.map(async (tc) => {
        const { columns, values } = await executeQuery(solution, tc.tables);
        return { ...tc, expected: { columns, values } };
      })
    );
  })();

  testSuiteCache.set(challenge.id, build);
  build.catch(() => testSuiteCache.delete(challenge.id));
  return build;
}

/** Compares one result with the expected one. Returns null when they match, else the reason. */
function diffResults(user: ResultSet, ref: ResultSet, orderDependent: boolean): string | null {
  if (user.columns.length !== ref.columns.length) {
    return `Expected ${ref.columns.length} column(s) (${ref.columns.join(', ')}), but your query returned ${user.columns.length} (${user.columns.join(', ') || 'none'}).`;
  }
  const userCols = user.columns.map((c) => c.toLowerCase());
  const refCols = ref.columns.map((c) => c.toLowerCase());
  if (!userCols.every((col, i) => col === refCols[i])) {
    return `Column names do not match. Expected: ${ref.columns.join(', ')}. Yours: ${user.columns.join(', ')}. Check your aliases (AS ...) and column order.`;
  }
  if (user.values.length !== ref.values.length) {
    return `Expected ${ref.values.length} row(s), but your query returned ${user.values.length}.`;
  }
  if (!compareDataSets(user.values, ref.values, orderDependent)) {
    return 'Right columns and row count, but some values differ from the expected output.';
  }
  return null;
}

/**
 * Runs the user's query against every test case of the challenge.
 * The submission passes only if every test case passes.
 */
export async function submitChallengeQuery(
  userSql: string,
  challenge: Challenge
): Promise<SubmissionResult> {
  const tests = await getChallengeTestCases(challenge);

  if (tests.length === 0) {
    return {
      success: false,
      message: 'This problem has no reference solution yet, so it cannot be graded.',
    };
  }

  const orderDependent = challenge.orderDependent ?? false;
  const results: TestCaseRun[] = [];
  let totalTime = 0;

  for (const tc of tests) {
    const res = await executeQuery(userSql, tc.tables);
    totalTime += res.executionTimeMs;
    const actual = { columns: res.columns, values: res.values, error: res.error };
    const reason = res.error ? res.error : diffResults(actual, tc.expected, orderDependent);
    results.push({ ...tc, actual, passed: reason === null, reason: reason ?? undefined });
    // A syntax error fails every test the same way: no need to keep going.
    if (res.error && tc.id === 1) {
      for (const rest of tests.slice(1)) {
        results.push({ ...rest, actual: { columns: [], values: [], error: res.error }, passed: false, reason: res.error });
      }
      break;
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  const firstFail = results.find((r) => !r.passed);
  const success = !firstFail;

  return {
    success,
    message: success
      ? `All ${results.length} test cases passed.`
      : `Test ${firstFail!.id} (${firstFail!.name}) failed: ${firstFail!.reason}`,
    testResults: results,
    passedCount,
    totalCount: results.length,
    hint: success ? undefined : challenge.hints[0],
    xpGained: success ? challenge.xp : undefined,
    executionTimeMs: totalTime,
  };
}

/**
 * Normalizes values for comparison (floats, numbers, string cases, nulls).
 */
function normalizeVal(val: any): string {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    // Round to 4 decimals to avoid float epsilon differences
    return Math.round(val * 10000) / 10000 + '';
  }
  return String(val).trim();
}

/**
 * Compares two 2D value matrices.
 */
function compareDataSets(userVals: any[][], refVals: any[][], orderDependent: boolean): boolean {
  if (userVals.length !== refVals.length) return false;

  const userRows = userVals.map((row) => row.map(normalizeVal).join(':::'));
  const refRows = refVals.map((row) => row.map(normalizeVal).join(':::'));

  if (orderDependent) {
    for (let i = 0; i < userRows.length; i++) {
      if (userRows[i] !== refRows[i]) return false;
    }
    return true;
  }

  // Unordered comparison (multiset matching)
  const userCounts = new Map<string, number>();
  for (const r of userRows) {
    userCounts.set(r, (userCounts.get(r) || 0) + 1);
  }

  for (const r of refRows) {
    const count = userCounts.get(r);
    if (!count || count <= 0) return false;
    userCounts.set(r, count - 1);
  }

  return true;
}

function formatFriendlyError(rawMsg: string): { message: string; line?: number; column?: number } {
  // Parse SQLite error messages cleanly
  if (rawMsg.includes('no such table')) {
    const tableName = rawMsg.split('no such table:')[1]?.trim() || '';
    return { message: `Table "${tableName}" does not exist in this database schema. Check the schema panel on the right.` };
  }
  if (rawMsg.includes('no such column')) {
    const colName = rawMsg.split('no such column:')[1]?.trim() || '';
    return { message: `Column "${colName}" does not exist. Check spelling and table aliases.` };
  }
  if (rawMsg.includes('misuse of aggregate function')) {
    return { message: `Cannot use aggregate function directly in WHERE clause. Try using a subquery or HAVING clause.` };
  }
  if (rawMsg.includes('syntax error')) {
    return { message: `SQL Syntax Error: ${rawMsg}` };
  }
  return { message: rawMsg };
}
