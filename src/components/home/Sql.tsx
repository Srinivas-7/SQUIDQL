import React from 'react';

const KEYWORDS = /\b(SELECT|DISTINCT|FROM|WHERE|GROUP BY|ORDER BY|PARTITION BY|LEFT JOIN|JOIN|ON|HAVING|AS|OVER|DESC|LIMIT|OFFSET|BETWEEN|AND|IS NULL|EXISTS|COUNT|SUM|AVG|RANK)\b/;

/** SQL text with its keywords coloured. */
export const Sql: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(KEYWORDS).map((part, i) => (i % 2 ? <span key={i} className="kw">{part}</span> : part))}
  </>
);
