import oop from './oop.md?raw';
import dbms from './dbms.md?raw';
import os from './os.md?raw';
import cn from './cn.md?raw';
import oopQuiz from './oop.quiz.json';
import dbmsQuiz from './dbms.quiz.json';
import osQuiz from './os.quiz.json';
import cnQuiz from './cn.quiz.json';
import oopVisual from './oop.visual.txt?raw';
import dbmsVisual from './dbms.visual.txt?raw';
import osVisual from './os.visual.txt?raw';
import cnVisual from './cn.visual.txt?raw';
import { parseVisuals, type Visual } from './visual';

/**
 * Core subject notes. Each .md file uses a small set of marks:
 *   # Topic      starts a new topic
 *   ## Heading   a section inside it
 *   - item, 1. item, | cell | cell | (first row is the header), ``` code
 *   ! text       an interview tip
 *   Q: / A:      an interview question and its answer, one line each
 * The step-by-step pictures are in *.visual.txt; their format is in visual.ts.
 */
export interface QuizQuestion {
  section: string;
  q: string;
  code?: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
  why?: string;
}

export interface Topic {
  id: string;
  title: string;
  /** Lines of the notes, without the questions. */
  lines: string[];
  questions: { q: string; a: string }[];
  visual?: Visual;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  topics: Topic[];
  quiz: QuizQuestion[];
}

function parseTopics(source: string, visualSource: string): Topic[] {
  const topics: Topic[] = [];
  let inCode = false;
  for (const line of source.split(/\r?\n/)) {
    const topic = topics[topics.length - 1];
    if (line.startsWith('```')) inCode = !inCode;
    if (!inCode && line.startsWith('# ')) {
      const title = line.slice(2).trim();
      const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      topics.push({ id, title, lines: [], questions: [] });
    } else if (!inCode && line.startsWith('Q: ')) {
      topic?.questions.push({ q: line.slice(3), a: '' });
    } else if (!inCode && line.startsWith('A: ') && topic?.questions.length) {
      topic.questions[topic.questions.length - 1].a = line.slice(3);
    } else {
      topic?.lines.push(line);
    }
  }
  const visuals = new Map(parseVisuals(visualSource).map((v) => [v.topic, v]));
  return topics.map((t) => ({ ...t, visual: visuals.get(t.title) }));
}

export const SUBJECTS: Subject[] = [
  {
    id: 'oop',
    name: 'Object-Oriented Programming',
    description: 'The four pillars, constructors, copying, memory, virtual functions, exceptions and SOLID, with C++ and Java code.',
    topics: parseTopics(oop, oopVisual),
    quiz: oopQuiz,
  },
  {
    id: 'dbms',
    name: 'DBMS',
    description: 'Keys, normalisation, transactions, isolation levels, indexing, window functions and the SQL queries asked most.',
    topics: parseTopics(dbms, dbmsVisual),
    quiz: dbmsQuiz,
  },
  {
    id: 'os',
    name: 'Operating Systems',
    description: 'Processes, scheduling, synchronisation, deadlock, memory, files, disks and containers, with worked examples.',
    topics: parseTopics(os, osVisual),
    quiz: osQuiz,
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    description: 'OSI layers, IP and subnetting, routing, TCP and UDP, DNS, HTTP, load balancers, security and what happens when you open a page.',
    topics: parseTopics(cn, cnVisual),
    quiz: cnQuiz,
  },
];
