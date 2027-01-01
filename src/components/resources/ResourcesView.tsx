import React from 'react';
import type { UserProgress } from '../../types';
import { loadUserProgress } from '../../services/storage';
import type { NavPage } from '../layout/Navbar';
import { SqlSheet } from './SqlSheet';

interface ResourcesViewProps {
  onNavigate?: (page: NavPage, questionId?: number, trackId?: string) => void;
  progress?: UserProgress;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({ onNavigate, progress }) => (
  <SqlSheet progress={progress ?? loadUserProgress()} onOpen={(p) => onNavigate?.('questions', p.id, p.track)} onTrack={(id) => onNavigate?.('resources', undefined, id)} onChallenge={() => onNavigate?.('challenge')} />
);
