import React from 'react';
import { Lightbulb } from 'lucide-react';

/** Renders `code` and **bold** inside a line of notes. */
export const Inline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
      if (part.startsWith('`') && part.length > 2) return <code key={i}>{part.slice(1, -1)}</code>;
      if (part.startsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
      return part;
    })}
  </>
);

/** Splits `| a | b |` into cells. A pipe inside `code` does not split. */
const cells = (line: string) =>
  (line.trim().slice(1, -1).match(/(?:`[^`]*`|[^|`])+/g) ?? []).map((c) => c.trim());

const isItem = (l: string) => l.startsWith('- ');
const isStep = (l: string) => /^\d+\. /.test(l);
const isRow = (l: string) => l.startsWith('|');

/** Renders the notes format described in data/core/index.ts. */
export const NoteBody: React.FC<{ lines: string[] }> = ({ lines }) => {
  const out: React.ReactNode[] = [];
  let i = 0;
  const take = (test: (l: string) => boolean) => {
    const start = i;
    while (i < lines.length && test(lines[i])) i++;
    return lines.slice(start, i);
  };

  while (i < lines.length) {
    const line = lines[i];
    const key = i;
    if (!line.trim()) {
      i++;
    } else if (line.startsWith('```')) {
      i++;
      const code = take((l) => !l.startsWith('```'));
      i++;
      out.push(<pre key={key} tabIndex={0}>{code.join('\n')}</pre>);
    } else if (line.startsWith('## ')) {
      i++;
      out.push(<h3 key={key}>{line.slice(3)}</h3>);
    } else if (line.startsWith('! ')) {
      i++;
      out.push(
        <aside key={key} className="nt-tip">
          <Lightbulb size={16} aria-hidden="true" />
          <p><b>Interview tip</b><Inline text={line.slice(2)} /></p>
        </aside>
      );
    } else if (isItem(line)) {
      out.push(<ul key={key}>{take(isItem).map((l, n) => <li key={n}><Inline text={l.slice(2)} /></li>)}</ul>);
    } else if (isStep(line)) {
      out.push(<ol key={key}>{take(isStep).map((l, n) => <li key={n}><Inline text={l.replace(/^\d+\. /, '')} /></li>)}</ol>);
    } else if (isRow(line)) {
      const [head, ...rows] = take(isRow).map(cells);
      out.push(
        <div key={key} className="nt-table" tabIndex={0}>
          <table>
            <thead><tr>{head.map((c, n) => <th key={n} scope="col"><Inline text={c} /></th>)}</tr></thead>
            <tbody>
              {rows.map((r, n) => <tr key={n}>{r.map((c, m) => <td key={m}><Inline text={c} /></td>)}</tr>)}
            </tbody>
          </table>
        </div>
      );
    } else {
      i++;
      out.push(<p key={key}><Inline text={line} /></p>);
    }
  }
  return <div className="nt-body">{out}</div>;
};
