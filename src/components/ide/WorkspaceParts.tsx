import React, { useState } from 'react';
import { Check, X, ChevronDown, ChevronRight, Eye, Target, ListChecks, Lightbulb } from 'lucide-react';
import type { Challenge, ResultSet, TableSchema, TestCaseRun } from '../../types';

// ---------------------------------------------------------------------------
// Result / data tables
// ---------------------------------------------------------------------------

export const ResultTable: React.FC<{ result: ResultSet; maxHeight?: string }> = ({ result, maxHeight = 'max-h-64' }) => {
  if (result.columns.length === 0) {
    return <div className="px-3 py-3 font-mono text-xs font-bold nb-muted">No columns returned.</div>;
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

export const ProblemStatement: React.FC<{
  challenge: Challenge;
  expectedColumns?: string[];
  testCount?: number;
}> = ({ challenge, expectedColumns, testCount }) => {
  const { body, returnLine } = splitDescription(challenge.description);

  return (
    <section className="nb-card nb-card-accent overflow-hidden">
      <div className="nb-head nb-head-violet">
        <span className="flex items-center gap-2">
          <Target className="w-4 h-4 stroke-[2.5]" />
          Your task
        </span>
        {testCount ? <span className="text-[10px]">{testCount} test cases</span> : null}
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="space-y-3">
          {body.map((p, i) => (
            <p key={i} className="font-sans text-[15px] leading-relaxed font-medium whitespace-pre-line" style={{ color: 'var(--nb-text)' }}>
              {p}
            </p>
          ))}
        </div>

        {(expectedColumns?.length || returnLine) && (
          <div className="pt-3 space-y-2" style={{ borderTop: '2px dashed var(--nb-grid)' }}>
            <div className="nb-label">Return these columns, in this order</div>
            {expectedColumns?.length ? (
              <div className="flex flex-wrap gap-2">
                {expectedColumns.map((c, i) => (
                  <span key={`${c}-${i}`} className="nb-chip">
                    <span className="nb-muted mr-1.5">{i + 1}</span>
                    {c}
                  </span>
                ))}
              </div>
            ) : (
              <p className="font-mono text-xs font-bold">{returnLine}</p>
            )}
            <p className="font-mono text-[11px] font-semibold nb-muted">
              {challenge.orderDependent
                ? 'Row order is checked: sort your rows exactly as asked.'
                : 'Row order is not checked. Column names must match (use AS to rename).'}
            </p>
          </div>
        )}

        {challenge.concepts?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="nb-label mr-1">Concepts</span>
            {challenge.concepts.map((c) => (
              <span key={c} className="nb-tag">
                {c}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// ---------------------------------------------------------------------------
// Sample tables and the expected output on them
// ---------------------------------------------------------------------------

export const SampleTable: React.FC<{ table: TableSchema }> = ({ table }) => {
  const rows = table.seedData || table.rows || [];
  return (
    <div className="nb-card overflow-hidden">
      <div className="nb-head">
        <span>
          Table: <span style={{ color: 'var(--nb-indigo)' }}>{table.name}</span>
        </span>
        <span className="text-[10px] nb-muted">
          {table.columns.length} cols · {rows.length} rows
        </span>
      </div>
      <div className="overflow-auto max-h-72">
        <table className="nb-table">
          <thead>
            <tr>
              {table.columns.map((col) => (
                <th key={col.name}>
                  {col.name}
                  <span className="block text-[9px] font-bold opacity-70">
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
  <section className="nb-card nb-card-accent overflow-hidden">
    <div className="nb-head nb-head-violet">
      <span className="flex items-center gap-2">
        <Eye className="w-4 h-4 stroke-[2.5]" />
        Expected output
      </span>
      {expected && (
        <span className="text-[10px]">
          {expected.values.length} row{expected.values.length === 1 ? '' : 's'}
        </span>
      )}
    </div>
    <div className="px-4 pt-3 pb-2 font-mono text-[11px] font-semibold nb-muted">
      This is what a correct query returns when it runs on the sample tables above.
    </div>
    <div className="mx-4 mb-4" style={{ border: '2px solid var(--nb-ink)' }}>
      {loading ? (
        <div className="px-3 py-3 font-mono text-xs font-bold nb-muted">Computing expected output…</div>
      ) : expected ? (
        <ResultTable result={expected} />
      ) : (
        <div className="px-3 py-3 font-mono text-xs font-bold nb-muted">No reference solution available for this problem.</div>
      )}
    </div>
    {explanation && (
      <div className="mx-4 mb-4 p-3 flex gap-2.5" style={{ background: 'var(--nb-surface-2)', border: '2px dashed var(--nb-ink)' }}>
        <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nb-indigo)' }} />
        <p className="font-sans text-sm font-medium leading-relaxed" style={{ color: 'var(--nb-text)' }}>
          <span className="nb-label mr-1.5">Why</span>
          {explanation}
        </p>
      </div>
    )}
  </section>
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
    return <div className="font-mono text-xs font-bold nb-muted">Preparing test cases…</div>;
  }
  if (tests.length === 0) {
    return <div className="font-mono text-xs font-bold nb-muted">This problem has no test cases yet.</div>;
  }

  const tc = tests.find((t) => t.id === selectedId) || tests[0];
  const passed = tests.filter((t) => t.passed).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <ListChecks className="w-4 h-4" style={{ color: 'var(--nb-indigo)' }} />
          <span className="nb-label">
            {submitted ? `${passed} / ${tests.length} passed` : `${tests.length} test cases · submit to run all`}
          </span>
        </div>
      </div>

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
      <div className="nb-card overflow-hidden" style={{ boxShadow: 'none' }}>
        <div className={`nb-head ${submitted ? (tc.passed ? 'nb-head-pass' : 'nb-head-fail') : ''}`}>
          <span className="flex items-center gap-2 normal-case">
            <span className="uppercase">Case {tc.id}</span>
            <span className="opacity-60">/</span>
            <span>{tc.name}</span>
          </span>
          {submitted && (
            <span className={`nb-tag ${tc.passed ? 'nb-tag-pass' : 'nb-tag-fail'}`}>{tc.passed ? 'Passed' : 'Failed'}</span>
          )}
        </div>
        <div className="p-3 space-y-3">
          <p className="font-sans text-sm font-medium" style={{ color: 'var(--nb-text)' }}>
            {tc.purpose}
          </p>

          {submitted && !tc.passed && tc.reason && (
            <div className="p-2.5 font-mono text-xs font-bold nb-tag-fail" style={{ borderWidth: 2, borderStyle: 'solid' }}>
              {tc.reason}
            </div>
          )}

          <button
            onClick={() => setShowInput(!showInput)}
            className="flex items-center gap-1 font-mono text-[11px] font-black uppercase cursor-pointer"
            style={{ color: 'var(--nb-indigo)' }}
          >
            {showInput ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            Input data ({tc.tables.map((t) => `${t.name}: ${(t.seedData || []).length}`).join(', ')} rows)
          </button>
          {showInput && (
            <div className="space-y-2">
              {tc.tables.map((t) => (
                <div key={t.name} style={{ border: '2px solid var(--nb-ink)' }}>
                  <div className="px-2 py-1 font-mono text-[10px] font-black uppercase" style={{ background: 'var(--nb-surface-2)', borderBottom: '2px solid var(--nb-ink)' }}>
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
              <div style={{ border: '2px solid var(--nb-ink)' }}>
                <ResultTable result={tc.expected} maxHeight="max-h-48" />
              </div>
            </div>
            {submitted && tc.actual && (
              <div>
                <div className="nb-label mb-1">Your output</div>
                <div style={{ border: `2px solid ${tc.passed ? 'var(--nb-pass-edge)' : 'var(--nb-fail-edge)'}` }}>
                  {tc.actual.error ? (
                    <div className="px-3 py-2 font-mono text-xs font-bold" style={{ color: 'var(--nb-fail-text)' }}>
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
