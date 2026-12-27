import React from 'react';
import type { UserProgress } from '../../types';
import { loadUserProgress } from '../../services/storage';
import type { NavPage } from '../layout/Navbar';
import { SqlSheet } from './SqlSheet';

interface ResourcesViewProps {
  initialResourceId?: string | null;
  onNavigate?: (page: NavPage, questionId?: number, trackId?: string) => void;
  progress?: UserProgress;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({ initialResourceId = null, onNavigate, progress }) => (
  <SqlSheet initialTrackId={initialResourceId} progress={progress ?? loadUserProgress()} onOpen={(p) => onNavigate?.('questions', p.id, p.track)} />
);
