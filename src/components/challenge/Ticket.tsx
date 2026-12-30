import React from 'react';
import './challenge.css';

interface TicketProps {
  /** Number and word on the stub, left of the tear line. */
  stub: [value: number, label: string];
  title: string;
  text: string;
  /** The page title is an h1, a section on another page is an h3. */
  as?: 'h1' | 'h3';
  children?: React.ReactNode;
  /** Shown at the right end of the ticket. */
  aside?: React.ReactNode;
}

/** Large paper ticket, the same shape as the one in the navigation bar. */
export const Ticket: React.FC<TicketProps> = ({ stub: [value, label], title, text, as: Heading = 'h3', children, aside }) => (
  <div className="ch-ticket">
    <p className="ch-stub"><b>{value}</b> {label}</p>
    <div className="ch-body">
      <Heading>{title}</Heading>
      <p>{text}</p>
      {children}
    </div>
    {aside}
  </div>
);
