// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Typed domain models for Delegated.
// Connections: src/seed.ts, src/logic.ts, src/store.tsx, src/views/.

export type Direction = 'higher' | 'lower';
export type Rag = 'green' | 'amber' | 'red';
export type KrStatus = 'on-track' | 'at-risk' | 'off-track';
export type Priority = 'high' | 'medium' | 'low';

export interface Member {
  id: string;
  name: string;
  role: string;
  colour: string;
}

export interface Metric {
  id: string;
  name: string;
  category: string;
  ownerId: string;
  unit: string;
  target: number;
  direction: Direction;
  /** 13 weekly values, oldest first. Index 12 is the current week. */
  values: number[];
}

export interface Objective {
  id: string;
  title: string;
  quarter: string;
}

export interface KeyResult {
  id: string;
  objectiveId: string;
  title: string;
  ownerId: string;
  due: string; // ISO date
  unit: string;
  startValue: number;
  targetValue: number;
  currentValue: number;
  /** 13 weekly confidence scores 0-10, oldest first. */
  confidence: number[];
}

export interface Issue {
  id: string;
  title: string;
  ownerId: string;
  priority: Priority;
  status: 'open' | 'solved';
  source: string;
  createdAt: string; // ISO date
}

export interface Todo {
  id: string;
  title: string;
  ownerId: string;
  due: string; // ISO date
  done: boolean;
  source: string;
}

export interface MeetingRecord {
  id: string;
  date: string; // ISO date
  rating: number; // 1-10
  notes: string;
}

export interface AppState {
  version: number;
  company: string;
  demo: boolean;
  members: Member[];
  metrics: Metric[];
  objectives: Objective[];
  keyResults: KeyResult[];
  issues: Issue[];
  todos: Todo[];
  wins: string[];
  headlines: string[];
  meetings: MeetingRecord[];
  /** Monday of the current week, ISO date. Week labels derive from it. */
  currentWeekStart: string;
}

export const WEEKS = 13;
export const CURRENT_WEEK = WEEKS - 1;
