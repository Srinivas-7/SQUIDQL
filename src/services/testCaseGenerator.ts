import type { Challenge, ColumnSchema, TableSchema } from '../types';

/**
 * Builds the hidden test datasets for a challenge.
 *
 * Every test case is a variation of the challenge's sample data (rows removed,
 * duplicated, NULLs injected, tables emptied, ...). The expected output of each
 * variation is not stored: it is computed by running the reference solution on
 * it, so test cases can never drift out of sync with the solution.
 *
 * This module is pure (no sql.js import) so it can also run under Node.
 */

export const MAX_TEST_CASES = 10;

export interface GeneratedTestCase {
  id: number;
  name: string;
  /** One line telling the learner what this dataset is checking. */
  purpose: string;
  tables: TableSchema[];
}

type Row = Record<string, any>;

// ---------------------------------------------------------------------------
// Deterministic PRNG so the same challenge always gets the same test cases.
// ---------------------------------------------------------------------------
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rowsOf = (t: TableSchema): Row[] => t.seedData || t.rows || [];

const cloneTables = (tables: TableSchema[], rowsFor: (t: TableSchema, idx: number) => Row[]): TableSchema[] =>
  tables.map((t, idx) => ({ ...t, seedData: rowsFor(t, idx).map((r) => ({ ...r })), rows: undefined }));

const isKeyColumn = (col: ColumnSchema) => {
  const n = col.name.toLowerCase();
  return !!col.primaryKey || !!col.foreignKey || n === 'id' || n.endsWith('_id') || n.endsWith('id');
};

/** Declared primary key, or failing that an `id`-like first column whose sample values are unique. */
const isPrimaryKey = (table: TableSchema, col: ColumnSchema) => {
  if (table.columns.some((c) => c.primaryKey)) return !!col.primaryKey;
  const first = table.columns[0];
  if (col !== first || !/id$/i.test(col.name)) return false;
  const vals = rowsOf(table).map((r) => r[col.name]);
  return new Set(vals).size === vals.length;
};

/** Next free value for a primary-key column, numeric or text. */
function nextKey(existing: any[], seq: number): any {
  const nums = existing.filter((v) => typeof v === 'number');
  if (nums.length === existing.length && nums.length > 0) return Math.max(...nums) + seq;
  if (nums.length === 0 && existing.length === 0) return seq;
  return `${existing[0] ?? 'K'}_${seq}`;
}

function perturbNumber(v: number, rand: () => number): number {
  const factor = 0.6 + rand() * 0.9; // 0.6x â€“ 1.5x
  const next = v * factor;
  if (Number.isInteger(v)) {
    // Keep "round" values round (salaries, prices) so data still looks realistic.
    const step = Math.abs(v) >= 1000 ? 1000 : Math.abs(v) >= 100 ? 10 : 1;
    return Math.max(step === 1 ? 0 : step, Math.round(next / step) * step);
  }
  return Math.round(next * 100) / 100;
}

/** A brand-new row shaped like `template`, with a fresh primary key. */
function synthesizeRow(table: TableSchema, rows: Row[], template: Row, seq: number, rand: () => number, keepValues: boolean): Row {
  const out: Row = { ...template };
  for (const col of table.columns) {
    const values = rows.map((r) => r[col.name]);
    if (isPrimaryKey(table, col)) {
      out[col.name] = nextKey(values, seq);
      continue;
    }
    if (keepValues) continue;
    const v = template[col.name];
    if (typeof v === 'number' && !isKeyColumn(col)) {
      out[col.name] = perturbNumber(v, rand);
    } else {
      // Keys, dates and text: reuse a value that already exists in this column
      // so joins and string filters stay meaningful.
      const pool = values.filter((x) => x !== undefined);
      if (pool.length) out[col.name] = pool[Math.floor(rand() * pool.length)];
    }
  }
  return out;
}

interface Variant {
  /** Keep even when its expected output matches an earlier test. */
  always?: boolean;
  name: string;
  purpose: string;
  tables: TableSchema[];
}

/** How many test cases a challenge gets (2â€“10), based on how much can go wrong. */
export function targetTestCount(challenge: Challenge): number {
  const sql = (challenge.solutionQuery || '').toUpperCase();
  let n = 3;
  n += Math.min(2, challenge.tables.length - 1);
  if (challenge.difficulty === 'Medium') n += 2;
  if (challenge.difficulty === 'Hard') n += 4;
  if (/\bJOIN\b/.test(sql)) n += 1;
  if (/\bGROUP BY\b|\bHAVING\b/.test(sql)) n += 1;
  if (/\(\s*SELECT\b/.test(sql)) n += 1;
  if (/\bOVER\s*\(/.test(sql)) n += 1;
  return Math.max(2, Math.min(MAX_TEST_CASES, n));
}

function buildVariants(challenge: Challenge): Variant[] {
  const rand = mulberry32(challenge.id * 2654435761);
  const tables = challenge.tables;
  const sql = challenge.solutionQuery || '';
  // When row order or "first N rows" matters, duplicated values would create
  // ties that make more than one answer correct. Avoid those datasets.
  const tieSensitive = /\bLIMIT\b|\bOFFSET\b|ROW_NUMBER|\bTOP\s+\d/i.test(sql);
  const variants: Variant[] = [];
  const many = tables.length > 1;

  variants.push({
    name: 'Sample data',
    purpose: 'The exact tables shown in the problem.',
    tables: cloneTables(tables, rowsOf),
  });

  // More rows with new values: the "general case".
  variants.push({
    name: 'Larger dataset',
    purpose: 'Extra rows with different values, so a hardcoded answer will not pass.',
    tables: cloneTables(tables, (t) => {
      const rows = rowsOf(t);
      if (!rows.length) return rows;
      const extra = Math.max(2, Math.ceil(rows.length * 0.75));
      const out = rows.map((r) => ({ ...r }));
      for (let i = 1; i <= extra; i++) {
        out.push(synthesizeRow(t, out, rows[Math.floor(rand() * rows.length)], 1, rand, false));
      }
      return out;
    }),
  });

  // Every id shifted by the same amount in every table, so joins still line up
  // but a query that hardcodes an id (WHERE department_id = 10) breaks.
  // An even offset keeps odd/even ids odd/even.
  const isIdColumn = (name: string) => /^id$|_id$|[a-z]Id$/.test(name);
  if (tables.some((t) => t.columns.some((c) => isIdColumn(c.name)))) {
    const offset = 100;
    variants.push({
      always: true,
      name: 'Shifted ids',
      purpose: 'Every id is different from the sample (relationships are kept). Hardcoded ids will fail here.',
      tables: cloneTables(tables, (t) =>
        rowsOf(t).map((r) => {
          const out = { ...r };
          for (const col of t.columns) {
            if (isIdColumn(col.name) && typeof r[col.name] === 'number') out[col.name] = r[col.name] + offset;
          }
          return out;
        })
      ),
    });
  }

  // Same rows, but numbers changed.
  variants.push({
    name: 'Changed values',
    purpose: 'Same rows with different numbers, to catch answers tuned to the sample.',
    tables: cloneTables(tables, (t) =>
      rowsOf(t).map((r) => {
        const out = { ...r };
        for (const col of t.columns) {
          if (typeof r[col.name] === 'number' && !isKeyColumn(col)) out[col.name] = perturbNumber(r[col.name], rand);
        }
        return out;
      })
    ),
  });

  // Reversed order: results must not depend on insertion order.
  variants.push({
    name: 'Shuffled rows',
    purpose: 'Rows stored in a different order. Your result must not rely on insertion order.',
    tables: cloneTables(tables, (t) => [...rowsOf(t)].reverse()),
  });

  if (!tieSensitive) {
    variants.push({
      name: 'Ties and duplicates',
      purpose: 'Copies of existing rows (new ids, same values) to test ties and duplicate handling.',
      tables: cloneTables(tables, (t) => {
        const rows = rowsOf(t);
        if (!rows.length) return rows;
        const out = rows.map((r) => ({ ...r }));
        const copies = Math.max(1, Math.floor(rows.length / 2));
        for (let i = 0; i < copies; i++) {
          out.push(synthesizeRow(t, out, rows[Math.floor(rand() * rows.length)], 1, rand, true));
        }
        return out;
      }),
    });
  }

  // Fewer rows: drops related rows and leaves orphans behind in joins.
  variants.push({
    name: many ? 'Missing related rows' : 'Fewer rows',
    purpose: many
      ? 'Some rows removed from each table, leaving unmatched keys for your joins.'
      : 'A smaller version of the table.',
    tables: cloneTables(tables, (t) => {
      const rows = rowsOf(t);
      if (rows.length <= 1) return rows;
      const kept = rows.filter(() => rand() > 0.4);
      return kept.length ? kept : [rows[rows.length - 1]];
    }),
  });

  // NULLs in nullable, non-key columns.
  const nullable = tables.some((t) => t.columns.some((c) => c.isNullable !== false && !isPrimaryKey(t, c)));
  if (nullable) {
    variants.push({
      name: 'NULL values',
      purpose: 'Some values set to NULL. Check how your filters, joins and aggregates treat NULL.',
      tables: cloneTables(tables, (t) =>
        rowsOf(t).map((r, i) => {
          const out = { ...r };
          const cols = t.columns.filter((c) => c.isNullable !== false && !isPrimaryKey(t, c));
          if (cols.length && i % 3 === 1) {
            const col = cols[Math.floor(rand() * cols.length)];
            out[col.name] = null;
          }
          return out;
        })
      ),
    });
  }

  // One row per table.
  variants.push({
    name: 'Single row',
    purpose: 'Only one row in each table: the smallest non-empty input.',
    tables: cloneTables(tables, (t) => rowsOf(t).slice(0, 1)),
  });

  // Each table emptied on its own (only the related tables for multi-table problems).
  tables.forEach((empty, idx) => {
    variants.push({
      name: many ? `Empty ${empty.name}` : 'Empty table',
      purpose: many
        ? `${empty.name} has no rows while the other tables keep theirs.`
        : 'The table has no rows at all.',
      tables: cloneTables(tables, (t, i) => (i === idx ? [] : rowsOf(t))),
    });
  });

  return variants;
}

/**
 * Builds up to `targetTestCount` test cases. `evaluate` runs the reference
 * solution on a dataset and returns a signature of its result, or null when
 * the solution fails on it (that dataset is then skipped).
 */
export async function generateTestCases(
  challenge: Challenge,
  evaluate: (tables: TableSchema[]) => Promise<string | null>
): Promise<GeneratedTestCase[]> {
  const target = targetTestCount(challenge);
  const variants = buildVariants(challenge);

  const seenData = new Set<string>();
  const seenResult = new Map<string, number>();
  const picked: Variant[] = [];
  const backups: Variant[] = [];

  for (const v of variants) {
    const dataSig = JSON.stringify(v.tables.map((t) => rowsOf(t)));
    if (seenData.has(dataSig)) continue;
    seenData.add(dataSig);
    const resultSig = await evaluate(v.tables);
    if (resultSig === null) continue;
    if (picked.length === 0 || v.always) {
      picked.push(v); // sample data is always test 1
    } else if (seenResult.has(resultSig)) {
      backups.push(v); // same answer as an earlier test: keep only if we run short
    } else {
      picked.push(v);
    }
    seenResult.set(resultSig, (seenResult.get(resultSig) || 0) + 1);
  }

  const chosen = [...picked, ...backups].slice(0, target);
  return chosen.map((v, i) => ({
    id: i + 1,
    name: v.name,
    purpose: v.purpose,
    tables: v.tables,
  }));
}
