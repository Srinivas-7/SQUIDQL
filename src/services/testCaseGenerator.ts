import type { Challenge, ColumnSchema, ResultSet, TableSchema } from '../types';

/**
 * Builds the hidden test datasets for a challenge.
 *
 * Every test case is a variation of the challenge's sample data (rows removed,
 * duplicated, NULLs injected, tables emptied, ...). The expected output of each
 * variation is not stored: it is computed by running the reference solution on
 * it, so test cases can never drift out of sync with the solution.
 *
 * Datasets are chosen by what they catch: the solution is broken in the ways
 * learners usually get it wrong (INNER instead of LEFT JOIN, > instead of >=,
 * LIMIT 1 instead of ties, ...) and the datasets that expose those are kept.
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
  const factor = 0.6 + rand() * 0.9; // 0.6x – 1.5x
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

// ---------------------------------------------------------------------------
// Rules that keep generated data fair: a correct query must never fail because
// the data breaks a promise the problem makes.
// ---------------------------------------------------------------------------
const MIXED_CANDIDATES = 24;

const isDateColumn = (col: ColumnSchema) => /DATE|TIME/i.test(col.type);
/** Columns that number the rows (queue position, billing order): values stay unique. */
const isSequence = (col: ColumnSchema) => /^(turn|ord|position|seq|sequence)$/i.test(col.name);

/** Lookup tables like (grade, min_salary, max_salary): random values would make overlapping or reversed ranges. */
const isRangeTable = (t: TableSchema) =>
  t.columns.some((c) => /^(min|start)/i.test(c.name)) && t.columns.some((c) => /^(max|end)/i.test(c.name));

/** The table whose primary key `col` points to, when the sample data respects that link. */
function referencedTable(tables: TableSchema[], table: TableSchema, col: ColumnSchema): { table: TableSchema; key: string } | null {
  if (isPrimaryKey(table, col)) return null;
  const values = rowsOf(table).map((r) => r[col.name]).filter((v) => v !== null && v !== undefined);
  if (!values.length) return null;
  const name = col.name.toLowerCase();
  for (const parent of tables) {
    const key = parent.columns.find((c) => isPrimaryKey(parent, c));
    if (!key) continue;
    const related =
      parent === table
        ? /manager|parent|reports|boss/.test(name)
        : name === key.name.toLowerCase() || (/id$/.test(name) && name.startsWith(parent.name.toLowerCase().replace(/s$/, '')));
    if (!related) continue;
    const keys = new Set(rowsOf(parent).map((r) => r[key.name]));
    if (values.every((v) => keys.has(v))) return { table: parent, key: key.name };
  }
  return null;
}

/**
 * May this column hold NULL in a test? Always when the sample shows a NULL.
 * Otherwise only where every correct approach treats NULL the same way, which
 * rules out ranking, subquery and grouping columns.
 */
function mayBeNull(challenge: Challenge, table: TableSchema, col: ColumnSchema): boolean {
  if (col.isNullable === false || isPrimaryKey(table, col)) return false;
  if (rowsOf(table).some((r) => r[col.name] === null)) return true;
  const sql = challenge.solutionQuery || '';
  if (/\(\s*SELECT\b|\bOVER\b|\bLIMIT\b|\bORDER BY\b|\bWITH\b/i.test(sql)) return false;
  const groupBy = sql.match(/GROUP BY ([^;)]*?)(?= HAVING|;|\)|$)/i)?.[1] ?? '';
  if (new RegExp(`\\b${col.name}\\b`, 'i').test(groupBy)) return false;
  return isKeyColumn(col) ? /\bJOIN\b/i.test(sql) : true;
}

/** Drops rows pointing at a parent that is not there, unless the sample has such rows too. */
function keepReferences(original: TableSchema[], tables: TableSchema[]): TableSchema[] {
  let current = tables;
  // Twice, so removing a row also removes the rows that depended on it.
  for (let pass = 0; pass < 2; pass++) {
    current = current.map((t, i) => {
      let rows = rowsOf(t);
      for (const col of t.columns) {
        const ref = referencedTable(original, original[i], original[i].columns.find((c) => c.name === col.name)!);
        if (!ref) continue;
        const parent = current[original.indexOf(ref.table)];
        const keys = new Set(rowsOf(parent).map((r) => r[ref.key]));
        const ok = (r: Row) => r[col.name] === null || keys.has(r[col.name]);
        rows = ref.table === original[i] ? rows.map((r) => (ok(r) ? r : { ...r, [col.name]: null })) : rows.filter(ok);
      }
      return { ...t, seedData: rows };
    });
  }
  return current;
}

const shiftDay = (date: string, days: number) => {
  const d = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10) + date.slice(10);
};

/** Values the solution compares each column with, e.g. salary > 60000 or a date BETWEEN. */
function limitsByColumn(sql: string): Map<string, (number | string)[]> {
  const out = new Map<string, (number | string)[]>();
  const add = (col: string, raw: string) => {
    const value = raw.startsWith("'") ? raw.slice(1, -1) : Number(raw);
    if (typeof value === 'string' && !/^\d{4}-\d\d-\d\d/.test(value)) return;
    out.set(col.toLowerCase(), [...(out.get(col.toLowerCase()) ?? []), value]);
  };
  const literal = "(\\d+(?:\\.\\d+)?|'[^']*')";
  for (const m of sql.matchAll(new RegExp(`(\\w+)\\)?\\s*(?:>=|<=|<>|!=|=|>|<)\\s*${literal}`, 'g'))) add(m[1], m[2]);
  for (const m of sql.matchAll(new RegExp(`(\\w+)\\)?\\s+BETWEEN\\s+${literal}\\s+AND\\s+${literal}`, 'gi'))) {
    add(m[1], m[2]);
    add(m[1], m[3]);
  }
  return out;
}

/** Small dense data: many repeats, some unmatched keys, values on and next to the solution's limits. */
function mixedTables(challenge: Challenge, rand: () => number): TableSchema[] {
  const { tables } = challenge;
  const sql = challenge.solutionQuery || '';
  const limits = limitsByColumn(sql);
  // Range joins (marks BETWEEN g.min_mark AND g.max_mark): the limits are the range edges.
  for (const [, col, low, high] of sql.matchAll(/(\w+) BETWEEN \w+\.(\w+) AND \w+\.(\w+)/gi)) {
    const edges = tables.flatMap((t) => rowsOf(t).flatMap((r) => [r[low], r[high]])).filter((v) => v !== null && v !== undefined);
    limits.set(col.toLowerCase(), [...(limits.get(col.toLowerCase()) ?? []), ...edges]);
  }
  // COUNT(...) > 3 needs groups of about 3 rows, so few distinct keys and more rows.
  const countLimit = Math.max(0, ...[...sql.matchAll(/COUNT\([^)]*\)\s*[<>=]+\s*(\d+)/gi)].map((m) => Number(m[1])));
  const pick = <T,>(list: T[]): T => list[Math.floor(rand() * list.length)];

  // Keys first, so other tables can point at them.
  const keysOf = tables.map((t) => {
    const key = t.columns.find((c) => isPrimaryKey(t, c));
    const rows = rowsOf(t);
    if (!key) return { key, keys: [] as any[] };
    const sample = rows.map((r) => r[key.name]);
    const size = Math.max(1, Math.round(Math.min(10 + countLimit, Math.max(3, rows.length) * (0.5 + rand()) + (rand() < 0.5 ? countLimit : 0))));
    const keys = sample.slice(0, size);
    while (keys.length < size && rows.length && typeof sample[0] === 'number') keys.push(nextKey(keys, 1));
    return { key, keys };
  });

  return tables.map((t, ti) => {
    const rows = rowsOf(t);
    const { key, keys } = keysOf[ti];
    const count = !rows.length ? 0 : key ? keys.length : Math.max(1, Math.round(rows.length * (0.6 + rand())) + (rand() < 0.5 ? countLimit : 0));
    const groups = 1 + Math.floor(rand() * 3);
    const isLinkTable = t.columns.every(isKeyColumn);
    const keyColumns = t.columns.filter((c) => c !== key && isKeyColumn(c));
    const out: Row[] = [];
    for (let i = 0; i < count; i++) {
      const row: Row = {};
      for (const col of t.columns) {
        const pool = rows.map((r) => r[col.name] ?? null);
        if (col === key) {
          row[col.name] = keys[i];
          continue;
        }
        if (mayBeNull(challenge, t, col) && rand() < 0.12) {
          row[col.name] = null;
          continue;
        }
        const ref = referencedTable(tables, t, col);
        if (ref) {
          const parentKeys = keysOf[tables.indexOf(ref.table)].keys;
          row[col.name] = pick(countLimit ? parentKeys.slice(0, groups) : parentKeys);
          continue;
        }
        const known = pool.filter((v) => v !== null);
        if (isKeyColumn(col)) {
          row[col.name] = pick(countLimit ? [...new Set(pool)].slice(0, groups) : pool);
          continue;
        }
        const unique = new Set(known).size === known.length;
        // One row per day / per position in the sample: keep it that way.
        if (unique && known.length > 1 && (isSequence(col) || (isDateColumn(col) && !keyColumns.length))) {
          const last = known[known.length - 1];
          const extra = i - known.length + 1;
          row[col.name] = i < known.length ? known[i] : typeof last === 'number' ? Math.max(...known) + extra : shiftDay([...known].sort()[known.length - 1], extra);
          continue;
        }
        let v = pick(pool);
        const lims = limits.get(col.name.toLowerCase());
        if (lims?.length && rand() < 0.5) {
          const lim = pick(lims);
          const step = Math.floor(rand() * 3) - 1;
          if (typeof lim === 'number' && typeof v === 'number') v = Math.max(0, lim + step);
          else if (typeof lim === 'string' && typeof v === 'string' && isDateColumn(col)) v = shiftDay(v.length > 10 ? lim.slice(0, 10) + v.slice(10) : lim, step);
        } else if (typeof v === 'number' && rand() < 0.25) {
          v = perturbNumber(v, rand);
        }
        row[col.name] = v;
      }
      out.push(row);
    }
    if (key || isLinkTable || !rows.length) return { ...t, seedData: out, rows: undefined };
    // No primary key: rows the sample identifies by their first columns stay unique.
    let width = 1;
    const id = (r: Row, w: number) => JSON.stringify(t.columns.slice(0, w).map((c) => r[c.name]));
    while (width < t.columns.length && new Set(rows.map((r) => id(r, width))).size < rows.length) width++;
    if (width < 2) return { ...t, seedData: out, rows: undefined };
    const seen = new Set<string>();
    return { ...t, seedData: out.filter((r) => !seen.has(id(r, width)) && seen.add(id(r, width))), rows: undefined };
  });
}

// ---------------------------------------------------------------------------
// Typical mistakes, made by editing the reference solution.
// ---------------------------------------------------------------------------
export function commonMistakes(solution: string): string[] {
  const out = new Set<string>();
  /** One mistake per place the pattern occurs. */
  const swap = (re: RegExp, to: string | ((...groups: string[]) => string)) => {
    for (const m of solution.matchAll(re)) {
      const text = typeof to === 'string' ? to : to(...m.map((g) => g ?? ''));
      out.add(solution.slice(0, m.index) + text + solution.slice(m.index! + m[0].length));
    }
  };
  swap(/\bLEFT JOIN\b/gi, 'JOIN');
  swap(/\bFULL (?:OUTER )?JOIN\b/gi, 'LEFT JOIN');
  swap(/(?<!(?:LEFT|CROSS|OUTER|FULL) )\b(?:INNER )?JOIN\b/gi, 'LEFT JOIN');
  swap(/\bCOUNT\(DISTINCT /gi, 'COUNT(');
  swap(/\bSELECT DISTINCT /gi, 'SELECT ');
  swap(/\bCOUNT\((?!DISTINCT)[\w.]+\)/gi, 'COUNT(*)');
  swap(/\bCOUNT\((?!DISTINCT)([\w.]+)\)/gi, (_, x) => `COUNT(DISTINCT ${x})`);
  swap(/ ([<>])(=?) /g, (_, op, eq) => (eq ? ` ${op} ` : ` ${op}= `));
  swap(/\b(MAX|MIN|AVG|SUM)\(/gi, (_, fn) => (fn.toUpperCase() === 'MAX' ? 'MIN(' : 'MAX('));
  swap(/\bDENSE_RANK\b/gi, 'RANK');
  swap(/\b(?:DENSE_)?RANK\b/gi, 'ROW_NUMBER');
  swap(/\bUNION( ALL)?\b/gi, (_, all) => (all ? 'UNION' : 'UNION ALL'));
  swap(/([\w.]+) BETWEEN ('[^']*'|[\w.]+) AND ('[^']*'|[\w.]+)/gi, (_, c, a, b) => `(${c} > ${a} AND ${c} <= ${b})`);
  swap(/([\w.]+) BETWEEN ('[^']*'|[\w.]+) AND ('[^']*'|[\w.]+)/gi, (_, c, a, b) => `(${c} >= ${a} AND ${c} < ${b})`);
  swap(/(?<=(?:[<>=]|LIMIT) )\d+\b/g, (n) => String(Number(n) + 1));
  swap(/ AND [\w.]+ (?:=|!=|<>|<|>|<=|>=) (?:[\w.]+|'[^']*')(?= |\)|;|$)/gi, '');
  swap(/ WHERE [\w.]+ (?:=|!=|<>|<|>|<=|>=) (?:[\w.]+|'[^']*') AND /gi, ' WHERE ');
  swap(/ WHERE [\w.]+ (?:(?:=|!=|<>|<|>|<=|>=) (?:[\w.]+|'[^']*')|IS (?:NOT )?NULL)(?=\)|;|$| GROUP| ORDER)/gi, '');
  swap(/ AND [\w.]+ IS NOT NULL/gi, '');
  // The right value from the wrong group: the group is not compared, only the value.
  swap(/ = \(SELECT ([^()]*\([^()]*\)[^()]*?) WHERE (\w+) = \w+\.\2\)/gi, (_, select, group) => ` IN (SELECT ${select} GROUP BY ${group})`);
  swap(/\([\w.]+, ([\w.]+)\) IN \(SELECT [\w.]+, /gi, (_, value) => `${value} IN (SELECT `);
  // Filter on the joined table written in WHERE instead of ON.
  if (!/\bWHERE\b/i.test(solution)) {
    swap(/(LEFT JOIN \w+ \w+ ON [\w.]+ = [\w.]+) AND (.+?)(?= GROUP BY| ORDER BY|;|$)/gi, (_, join, cond) => `${join} WHERE ${cond}`);
  }
  if (!/\bLIMIT\b/i.test(solution)) out.add(solution.replace(/;?\s*$/, ' LIMIT 1;'));
  out.delete(solution);
  return [...out];
}

interface Variant {
  /** Keep even when its expected output matches an earlier test. */
  always?: boolean;
  name: string;
  purpose: string;
  tables: TableSchema[];
}

/** How many test cases a challenge gets (2–10), based on how much can go wrong. */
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
  const nullable = tables.some((t) => t.columns.some((c) => mayBeNull(challenge, t, c)));
  if (nullable) {
    variants.push({
      name: 'NULL values',
      purpose: 'Some values set to NULL. Check how your filters, joins and aggregates treat NULL.',
      tables: cloneTables(tables, (t) =>
        rowsOf(t).map((r, i) => {
          const out = { ...r };
          const cols = t.columns.filter((c) => mayBeNull(challenge, t, c));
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
    // "Bought every product" has no agreed answer when there are no products.
    if (new RegExp(`HAVING .*\\(SELECT COUNT\\([^)]*\\) FROM ${empty.name}\\)`, 'i').test(sql)) return;
    variants.push({
      name: many ? `Empty ${empty.name}` : 'Empty table',
      purpose: many
        ? `${empty.name} has no rows while the other tables keep theirs.`
        : 'The table has no rows at all.',
      tables: cloneTables(tables, (t, i) => (i === idx ? [] : rowsOf(t))),
    });
  });

  // Everything tied: the strictest check for > vs >= and for "return all ties".
  variants.push({
    name: 'All values equal',
    purpose: 'Every row has the same numbers and dates. Check > against >= and return every tie.',
    tables: cloneTables(tables, (t) => {
      const rows = rowsOf(t);
      return rows.map((r) => {
        const out = { ...r };
        for (const col of t.columns) {
          if (isKeyColumn(col) || isPrimaryKey(t, col) || isSequence(col)) continue;
          if (typeof r[col.name] === 'number' || isDateColumn(col)) out[col.name] = rows[0][col.name];
        }
        return out;
      });
    }),
  });

  for (let i = 0; i < MIXED_CANDIDATES; i++) {
    variants.push({
      name: 'Mixed edge cases',
      purpose: 'Repeated values, missing matches and values right on the limits, all in one dataset.',
      tables: mixedTables(challenge, rand),
    });
  }

  const newValues = ['Larger dataset', 'Changed values', 'Ties and duplicates', 'NULL values', 'All values equal', 'Mixed edge cases'];
  return variants.map((v, i) => {
    if (i === 0) return v;
    const kept = newValues.includes(v.name) ? v.tables.map((t, ti) => (isRangeTable(t) ? { ...t, seedData: rowsOf(tables[ti]) } : t)) : v.tables;
    return { ...v, tables: keepReferences(tables, kept) };
  });
}

/** Runs every query on one dataset; null for a query that fails. */
export type QueryRunner = (tables: TableSchema[], queries: string[]) => Promise<(ResultSet | null)[]>;

const signature = (res: ResultSet, ordered: boolean) => {
  const rows = res.values.map((row) =>
    JSON.stringify(row.map((v) => (typeof v === 'number' ? Math.round(v * 10000) / 10000 : typeof v === 'string' ? v.trim() : v)))
  );
  return JSON.stringify(ordered ? rows : rows.sort());
};

/**
 * Picks the challenge's test cases: the sample data, then the datasets that
 * expose the most mistakes not caught yet, then varied ones up to
 * `targetTestCount` (never more than MAX_TEST_CASES).
 */
export async function generateTestCases(challenge: Challenge, run: QueryRunner): Promise<GeneratedTestCase[]> {
  const solution = challenge.solutionQuery || '';
  const ordered = challenge.orderDependent ?? false;
  const mistakes = commonMistakes(solution);

  const seenData = new Set<string>();
  const candidates: { variant: Variant; result: string; catches: Set<number> }[] = [];

  for (const variant of buildVariants(challenge)) {
    const data = JSON.stringify(variant.tables.map(rowsOf));
    if (seenData.has(data)) continue;
    seenData.add(data);

    const [expected, ...wrong] = await run(variant.tables, [solution, ...mistakes]);
    if (!expected) continue;
    const result = signature(expected, ordered);

    if (candidates.length > 0) {
      // Same rows stored in another order must give the same answer. If not, a tie
      // makes several answers correct and the dataset would be unfair.
      const reversed = variant.tables.map((t) => ({
        ...t,
        columns: t.columns.map((c) => ({ ...c, primaryKey: false })),
        seedData: [...rowsOf(t)].reverse(),
      }));
      const forward = reversed.map((t) => ({ ...t, seedData: [...t.seedData].reverse() }));
      const [a] = await run(reversed, [solution]);
      const [b] = await run(forward, [solution]);
      if (!a || !b || signature(a, ordered) !== result || signature(b, ordered) !== result) continue;
    }

    const catches = new Set<number>();
    wrong.forEach((res, i) => {
      if (!res || signature(res, ordered) !== result) catches.add(i);
    });
    candidates.push({ variant, result, catches });
  }

  const target = targetTestCount(challenge);
  const picked = candidates.filter((c, i) => i === 0 || c.variant.always);
  const caught = new Set(picked.flatMap((c) => [...c.catches]));

  while (picked.length < MAX_TEST_CASES) {
    const gain = (c: (typeof candidates)[number]) => [...c.catches].filter((i) => !caught.has(i)).length;
    const best = candidates.reduce((top, c) => (gain(c) > gain(top) ? c : top), candidates[0]);
    if (!best || gain(best) === 0) break;
    picked.push(best);
    best.catches.forEach((i) => caught.add(i));
  }

  // Room left: add datasets with answers not seen yet, then any others.
  const named = candidates.filter((c) => c.variant.name !== 'Mixed edge cases');
  const results = new Set(picked.map((c) => c.result));
  for (const fresh of [true, false]) {
    for (const c of named) {
      if (picked.length >= target) break;
      if (picked.includes(c) || (fresh && results.has(c.result))) continue;
      picked.push(c);
      results.add(c.result);
    }
  }

  return candidates
    .filter((c) => picked.includes(c))
    .map(({ variant }, i) => ({ id: i + 1, name: variant.name, purpose: variant.purpose, tables: variant.tables }));
}
