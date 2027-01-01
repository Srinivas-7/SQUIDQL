import React, { useState } from 'react';
import { Check, X, ChevronDown, ChevronRight } from 'lucide-react';
import type { Challenge, ResultSet, TableSchema, TestCaseRun } from '../../types';

// ---------------------------------------------------------------------------
// Result / data tables
// ---------------------------------------------------------------------------

export const ResultTable: React.FC<{ result: ResultSet; maxHeight?: string }> = ({ result, maxHeight = 'max-h-64' }) => {
  if (result.columns.length === 0) {
    return <div className="px-3 py-3 text-xs font-medium nb-muted">No columns returned.</div>;
  }
  return (
    <div className={`overflow-auto ${maxHeight}`}>
      <table className="nb-table">
        <thead>
          <tr>
            {result.columns.map((c, i) => (
              <th key={`${c}-${i}`}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.values.length === 0 ? (
            <tr>
              <td colSpan={result.columns.length} className="nb-muted">
                (0 rows)
              </td>
            </tr>
          ) : (
            result.values.map((row, r) => (
              <tr key={r}>
                {row.map((v, c) => (
                  <td key={c}>{v === null || v === undefined ? <span className="nb-null">NULL</span> : String(v)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const tableToResult = (t: TableSchema): ResultSet => ({
  columns: t.columns.map((c) => c.name),
  values: (t.seedData || t.rows || []).map((row) => t.columns.map((c) => row[c.name] ?? null)),
});

// ---------------------------------------------------------------------------
// Problem statement
// ---------------------------------------------------------------------------

/** Splits a description into prose paragraphs and its trailing "Return ..." line. */
function splitDescription(description: string) {
  const paragraphs = description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const returnIdx = paragraphs.findIndex((p) => /^return\b/i.test(p));
  const returnLine = returnIdx >= 0 ? paragraphs[returnIdx] : null;
  const body = returnIdx >= 0 ? paragraphs.filter((_, i) => i !== returnIdx) : paragraphs;
  return { body, returnLine };
}

export const ProblemStatement: React.FC<{ challenge: Challenge; expectedColumns?: string[] }> = ({ challenge, expectedColumns }) => {
  const { body, returnLine } = splitDescription(challenge.description);
  return (
    <>
      <div className="space-y-2">{body.map((p) => <p key={p} className="whitespace-pre-line">{p}</p>)}</div>
      {(expectedColumns?.length || returnLine) && (
        <>
          <h2>Return these columns, in this order:</h2>
          {expectedColumns?.length ? (
            <div className="flex flex-wrap gap-2">
              {expectedColumns.map((col, i) => <span key={`${col}-${i}`} className="nb-chip"><span className="nb-muted">{i + 1}</span> {col}</span>)}
            </div>
          ) : <p>{returnLine}</p>}
          <p className="pb-note">{challenge.orderDependent ? 'Row order is checked: sort your rows exactly as asked.' : 'Row order is not checked. Column names must match (use AS to rename).'}</p>
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------
// Sample tables and the expected output on them
// ---------------------------------------------------------------------------

export const SampleTable: React.FC<{ table: TableSchema }> = ({ table }) => {
  const rows = table.seedData || table.rows || [];
  return (
    <div className="pb-box">
      <p className="pb-table-name"><strong>{table.name}</strong> {rows.length} {rows.length === 1 ? 'row' : 'rows'}</p>
      <div className="overflow-auto max-h-72">
        <table className="nb-table">
          <thead>
            <tr>
              {table.columns.map((col) => (
                <th key={col.name}>
                  {col.name}
                  <span className="block text-xs font-medium opacity-70">
                    {/^\s*ENUM/i.test(col.type) ? col.type : col.type.toUpperCase()}
                    {col.primaryKey ? ' · PK' : ''}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={table.columns.length} className="nb-muted">
                  (empty table)
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={idx}>
                  {table.columns.map((col) => (
                    <td key={col.name}>
                      {row[col.name] === null || row[col.name] === undefined ? <span className="nb-null">NULL</span> : String(row[col.name])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ExpectedOutputCard: React.FC<{
  expected?: ResultSet;
  explanation?: string;
  loading: boolean;
}> = ({ expected, explanation, loading }) => (
  <>
    <h2>Expected output:{expected && <small>{expected.values.length} row{expected.values.length === 1 ? '' : 's'}, from the sample data above</small>}</h2>
    <div className="pb-box">
      {expected ? <ResultTable result={expected} /> : <p className="p-3 text-xs nb-muted">{loading ? 'Computing expected output…' : 'No reference solution available for this problem.'}</p>}
    </div>
    {explanation && <p className="pb-note !text-sm"><strong>Explanation:</strong> {explanation}</p>}
  </>
);

// ---------------------------------------------------------------------------
// Test cases panel (bottom of the editor)
// ---------------------------------------------------------------------------

export const TestCasesPanel: React.FC<{
  tests: TestCaseRun[];
  loading: boolean;
  submitted: boolean;
  selectedId: number;
  onSelect: (id: number) => void;
}> = ({ tests, loading, submitted, selectedId, onSelect }) => {
  const [showInput, setShowInput] = useState(false);

  if (loading) {
    return <div className="text-xs font-medium nb-muted">Preparing test cases…</div>;
  }
  if (tests.length === 0) {
    return <div className="text-xs font-medium nb-muted">This problem has no test cases yet.</div>;
  }

  const tc = tests.find((t) => t.id === selectedId) || tests[0];
  const passed = tests.filter((t) => t.passed).length;

  return (
    <div className="space-y-3">
      <p className="nb-label">{submitted ? `${passed} / ${tests.length} passed` : `${tests.length} test cases. Submit runs all of them.`}</p>

      {/* Case selector */}
      <div role="tablist" className="flex flex-wrap gap-2">
        {tests.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={t.id === tc.id}
            onClick={() => onSelect(t.id)}
            className={`nb-tab flex items-center gap-1.5 ${
              submitted ? (t.passed ? 'nb-tab-pass' : 'nb-tab-fail') : ''
            }`}
            title={t.name}
          >
            {submitted && (t.passed ? <Check className="w-3 h-3 stroke-[3]" /> : <X className="w-3 h-3 stroke-[3]" />)}
            Case {t.id}
          </button>
        ))}
      </div>

      {/* Selected case */}
      <div className="nb-box">
        <div className={`nb-head ${submitted ? (tc.passed ? 'nb-head-pass' : 'nb-head-fail') : ''}`}>
          <span className="flex items-center gap-2">
            <span>Case {tc.id}</span>
            <span className="opacity-60">/</span>
            <span>{tc.name}</span>
          </span>
          {submitted && (
            <span className={`nb-tag ${tc.passed ? 'nb-tag-pass' : 'nb-tag-fail'}`}>{tc.passed ? 'Passed' : 'Failed'}</span>
          )}
        </div>
        <div className="p-3 space-y-3">
          <p className="text-sm font-medium" style={{ color: 'var(--nb-text)' }}>
            {tc.purpose}
          </p>

          {submitted && !tc.passed && tc.reason && (
            <div className="p-2.5 text-xs font-medium nb-tag-fail" style={{ borderWidth: 1, borderStyle: 'solid' }}>
              {tc.reason}
            </div>
          )}

          <button
            onClick={() => setShowInput(!showInput)}
            className="flex items-center gap-1 text-xs font-medium cursor-pointer"
            style={{ color: 'var(--nb-indigo)' }}
          >
            {showInput ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            Input data ({tc.tables.map((t) => `${t.name}: ${(t.seedData || []).length}`).join(', ')} rows)
          </button>
          {showInput && (
            <div className="space-y-2">
              {tc.tables.map((t) => (
                <div key={t.name} className="nb-box">
                  <div className="px-2 py-1 text-xs font-medium" style={{ background: 'var(--nb-surface-2)', borderBottom: '1px solid var(--nb-ink)' }}>
                    {t.name}
                  </div>
                  <ResultTable result={tableToResult(t)} maxHeight="max-h-40" />
                </div>
              ))}
            </div>
          )}

          <div className={`grid gap-3 ${submitted ? 'lg:grid-cols-2' : ''}`}>
            <div>
              <div className="nb-label mb-1">Expected</div>
              <div className="nb-box">
                <ResultTable result={tc.expected} maxHeight="max-h-48" />
              </div>
            </div>
            {submitted && tc.actual && (
              <div>
                <div className="nb-label mb-1">Your output</div>
                <div className="nb-box">
                  {tc.actual.error ? (
                    <div className="px-3 py-2 text-xs font-medium" style={{ color: 'var(--nb-fail-text)' }}>
                      {tc.actual.error}
                    </div>
                  ) : (
                    <ResultTable result={tc.actual} maxHeight="max-h-48" />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
