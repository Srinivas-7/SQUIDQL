import React from 'react';
import { ArrowRight } from 'lucide-react';
import './topics.css';

interface TopicCardProps {
  name: string;
  total: number;
  number: number;
  done: number;
  onOpen: () => void;
}

/** A topic with its progress, for a .tp-grid list. */
export const TopicCard: React.FC<TopicCardProps> = ({ name, total, number, done, onOpen }) => (
  <li>
    <button className={`tp ${done === total ? 'is-done' : ''}`} onClick={onOpen}>
      <span className="tp-top">
        <span className="tp-number">{number}</span>
        <span className="tp-name">{name}</span>
        <ArrowRight size={16} aria-hidden="true" />
      </span>
      <span className="tp-count">{done} of {total} solved</span>
      <span className="nb-progress"><span style={{ width: `${(done / total) * 100}%` }} /></span>
    </button>
  </li>
);
