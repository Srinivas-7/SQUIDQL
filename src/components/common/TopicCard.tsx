import React from 'react';
import './topics.css';

interface TopicCardProps {
  name: string;
  problems: { title: string }[];
  number: number;
  /** Colour name of a .vz- class in course.css. */
  tone: string;
  done: number;
  onOpen: () => void;
}

/** A topic as a folder. On hover, two of its problems slide out on paper. */
export const TopicCard: React.FC<TopicCardProps> = ({ name, problems, number, tone, done, onOpen }) => {
  const total = problems.length;
  return (
    <button className={`tp vz-${done === total ? 'green' : tone}`} onClick={onOpen}>
      <span className="tp-back" aria-hidden="true" />
      <span className="tp-sheet" aria-hidden="true">{problems[1]?.title}</span>
      <span className="tp-sheet" aria-hidden="true">{problems[0]?.title}</span>
      <span className="tp-front">
        <span className="tp-number">{number}</span>
        <span className="tp-name">{name}</span>
        <span className="tp-count">{done} of {total} solved</span>
        <span className="nb-progress"><span style={{ width: `${(done / total) * 100}%` }} /></span>
      </span>
    </button>
  );
};
