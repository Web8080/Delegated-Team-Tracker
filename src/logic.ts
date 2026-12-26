// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Pure business logic: RAG, confidence, escalation, readiness.
// Connections: src/types.ts, src/views/, tests/logic.test.ts.
import {
  CURRENT_WEEK,
  type AppState,
  type Issue,
  type KeyResult,
  type KrStatus,
  type Metric,
  type Rag,
  type Todo,
} from './types';

/** Green on or better than target, amber within 10% of target, red beyond. */
export function ragStatus(metric: Pick<Metric, 'target' | 'direction'>, value: number): Rag {
  const { target, direction } = metric;
  if (target === 0) {
    if (direction === 'higher') return value >= 0 ? 'green' : 'red';
    return value <= 0 ? 'green' : value <= 1 ? 'amber' : 'red';
  }
  const ratio = value / target;
  if (direction === 'higher') {
    if (ratio >= 1) return 'green';
    if (ratio >= 0.9) return 'amber';
    return 'red';
  }
  if (ratio <= 1) return 'green';
  if (ratio <= 1.1) return 'amber';
  return 'red';
}

export function currentRag(metric: Metric): Rag {
  return ragStatus(metric, metric.values[CURRENT_WEEK]);
}

export function ragCounts(metrics: Metric[]): Record<Rag, number> {
  const counts: Record<Rag, number> = { green: 0, amber: 0, red: 0 };
  for (const m of metrics) counts[currentRag(m)] += 1;
  return counts;
}

/** Percentage of metrics on target (green) for a given week index. */
export function scorecardHealth(metrics: Metric[], weekIndex: number): number {
  if (metrics.length === 0) return 0;
  const green = metrics.filter((m) => ragStatus(m, m.values[weekIndex]) === 'green').length;
  return Math.round((green / metrics.length) * 100);
}

export function scorecardTrend(metrics: Metric[]): number[] {
  return Array.from({ length: 13 }, (_, i) => scorecardHealth(metrics, i));
}

export function confidenceStatus(confidence: number): KrStatus {
  if (confidence >= 7) return 'on-track';
  if (confidence >= 4) return 'at-risk';
  return 'off-track';
}

export function krStatus(kr: KeyResult): KrStatus {
  return confidenceStatus(kr.confidence[CURRENT_WEEK]);
}

/** Progress 0-100 from start to target. Handles decreasing targets. */
export function krProgress(kr: Pick<KeyResult, 'startValue' | 'targetValue' | 'currentValue'>): number {
  const span = kr.targetValue - kr.startValue;
  if (span === 0) return kr.currentValue >= kr.targetValue ? 100 : 0;
  const pct = ((kr.currentValue - kr.startValue) / span) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

export function isOverdue(todo: Todo, todayIso: string): boolean {
  return !todo.done && todo.due < todayIso;
}

export function overdueTodos(todos: Todo[], todayIso: string): Todo[] {
  return todos.filter((t) => isOverdue(t, todayIso));
}

export interface AttentionItem {
  kind: 'metric' | 'key-result' | 'todo';
  id: string;
  label: string;
  detail: string;
  ownerId: string;
  severity: 'red' | 'amber';
}

/** Everything the leader must see without chasing anybody. */
export function needsAttention(state: AppState, todayIso: string): AttentionItem[] {
  const items: AttentionItem[] = [];
  for (const m of state.metrics) {
    const rag = currentRag(m);
    if (rag !== 'green') {
      items.push({
        kind: 'metric',
        id: m.id,
        label: m.name,
        detail: `${formatValue(m.values[CURRENT_WEEK], m.unit)} against target ${formatValue(m.target, m.unit)}`,
        ownerId: m.ownerId,
        severity: rag,
      });
    }
  }
  for (const kr of state.keyResults) {
    const status = krStatus(kr);
    if (status !== 'on-track') {
      items.push({
        kind: 'key-result',
        id: kr.id,
        label: kr.title,
        detail: `Confidence ${kr.confidence[CURRENT_WEEK]}/10, ${krProgress(kr)}% of target`,
        ownerId: kr.ownerId,
        severity: status === 'off-track' ? 'red' : 'amber',
      });
    }
  }
  for (const t of overdueTodos(state.todos, todayIso)) {
    items.push({
      kind: 'todo',
      id: t.id,
      label: t.title,
      detail: `To-do overdue since ${formatDate(t.due)}`,
      ownerId: t.ownerId,
      severity: 'red',
    });
  }
  return items.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'red' ? -1 : 1));
}

/**
 * Escalate an off-track key result into the meeting Issues list.
 * Returns the new issue, or null if an open issue already covers it.
 */
export function escalateKeyResult(state: AppState, kr: KeyResult, todayIso: string): Issue | null {
  const source = `okr:${kr.id}`;
  const exists = state.issues.some((i) => i.source === source && i.status === 'open');
  if (exists) return null;
  return {
    id: `issue-${kr.id}-${todayIso}`,
    title: `Off track: ${kr.title}`,
    ownerId: kr.ownerId,
    priority: 'high',
    status: 'open',
    source,
    createdAt: todayIso,
  };
}

/** Solving an issue in IDS produces a to-do with an owner and a date. */
export function todoFromIssue(issue: Issue, title: string, ownerId: string, due: string): Todo {
  return {
    id: `todo-${issue.id}-${due}`,
    title,
    ownerId,
    due,
    done: false,
    source: `issue:${issue.id}`,
  };
}

export interface Readiness {
  scorecardReported: number;
  scorecardTotal: number;
  confidenceReported: number;
  confidenceTotal: number;
  percent: number;
}

/**
 * Meeting readiness: owners report before the meeting, not in it.
 * A metric counts as reported when this week's value differs from a blank
 * entry (demo data always carries a value, so edits keep it reported);
 * a key result counts when this week's confidence has been set (> 0 or an
 * explicit zero recorded in history). We treat confidence history length
 * as the record: current week present means reported.
 */
export function meetingReadiness(state: AppState): Readiness {
  const scorecardTotal = state.metrics.length;
  const scorecardReported = state.metrics.filter(
    (m) => typeof m.values[CURRENT_WEEK] === 'number' && !Number.isNaN(m.values[CURRENT_WEEK]),
  ).length;
  const confidenceTotal = state.keyResults.length;
  const confidenceReported = state.keyResults.filter(
    (kr) => typeof kr.confidence[CURRENT_WEEK] === 'number',
  ).length;
  const total = scorecardTotal + confidenceTotal;
  const done = scorecardReported + confidenceReported;
  return {
    scorecardReported,
    scorecardTotal,
    confidenceReported,
    confidenceTotal,
    percent: total === 0 ? 100 : Math.round((done / total) * 100),
  };
}

export function formatValue(value: number, unit: string): string {
  const rounded = Number.isInteger(value) ? value.toLocaleString('en-GB') : value.toFixed(1);
  if (unit === '£') return `£${rounded}`;
  if (unit === '%') return `${rounded}%`;
  if (unit === '') return rounded;
  return `${rounded} ${unit}`;
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function memberName(state: AppState, id: string): string {
  return state.members.find((m) => m.id === id)?.name ?? 'Unassigned';
}

export function weekLabels(currentWeekStartIso: string): string[] {
  const start = new Date(`${currentWeekStartIso}T00:00:00`);
  return Array.from({ length: 13 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() - (12 - i) * 7);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  });
}

export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function mondayOf(now = new Date()): string {
  const d = new Date(now);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
