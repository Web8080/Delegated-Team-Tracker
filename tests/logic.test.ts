// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Unit tests for Delegated core logic.
// Connections: src/logic.ts, src/seed.ts, src/types.ts.
import { describe, expect, it } from 'vitest';
import {
  confidenceStatus, currentRag, escalateKeyResult, isOverdue, krProgress,
  krStatus, meetingReadiness, needsAttention, overdueTodos, ragCounts,
  ragStatus, scorecardHealth, scorecardTrend, todoFromIssue, weekLabels,
} from '../src/logic';
import { seedState } from '../src/seed';
import { CURRENT_WEEK } from '../src/types';

const state = seedState(new Date('2026-12-26T10:00:00'));
const today = '2026-12-26';

describe('ragStatus, higher is better', () => {
  const m = { target: 100, direction: 'higher' as const };
  it('green on target', () => expect(ragStatus(m, 100)).toBe('green'));
  it('green above target', () => expect(ragStatus(m, 120)).toBe('green'));
  it('amber within 10 percent below', () => expect(ragStatus(m, 90)).toBe('amber'));
  it('amber just below target', () => expect(ragStatus(m, 99)).toBe('amber'));
  it('red beyond 10 percent below', () => expect(ragStatus(m, 89)).toBe('red'));
});

describe('ragStatus, lower is better', () => {
  const m = { target: 10, direction: 'lower' as const };
  it('green below target', () => expect(ragStatus(m, 8)).toBe('green'));
  it('green on target', () => expect(ragStatus(m, 10)).toBe('green'));
  it('amber within 10 percent above', () => expect(ragStatus(m, 11)).toBe('amber'));
  it('red beyond 10 percent above', () => expect(ragStatus(m, 12)).toBe('red'));
  it('handles zero target', () => {
    expect(ragStatus({ target: 0, direction: 'lower' }, 0)).toBe('green');
    expect(ragStatus({ target: 0, direction: 'lower' }, 5)).toBe('red');
  });
});

describe('confidenceStatus', () => {
  it('7 to 10 is on track', () => {
    expect(confidenceStatus(7)).toBe('on-track');
    expect(confidenceStatus(10)).toBe('on-track');
  });
  it('4 to 6 is at risk', () => {
    expect(confidenceStatus(4)).toBe('at-risk');
    expect(confidenceStatus(6)).toBe('at-risk');
  });
  it('3 and below is off track', () => {
    expect(confidenceStatus(3)).toBe('off-track');
    expect(confidenceStatus(0)).toBe('off-track');
  });
});

describe('krProgress', () => {
  it('halfway to an increasing target', () =>
    expect(krProgress({ startValue: 0, targetValue: 100, currentValue: 50 })).toBe(50));
  it('handles decreasing targets', () =>
    expect(krProgress({ startValue: 20, targetValue: 10, currentValue: 15 })).toBe(50));
  it('clamps above 100 and below 0', () => {
    expect(krProgress({ startValue: 0, targetValue: 10, currentValue: 25 })).toBe(100);
    expect(krProgress({ startValue: 0, targetValue: 10, currentValue: -5 })).toBe(0);
  });
});

describe('to-do overdue', () => {
  it('past due and not done is overdue', () =>
    expect(isOverdue({ id: 't', title: 'x', ownerId: 'a', due: '2026-12-20', done: false, source: '' }, today)).toBe(true));
  it('done is never overdue', () =>
    expect(isOverdue({ id: 't', title: 'x', ownerId: 'a', due: '2026-12-20', done: true, source: '' }, today)).toBe(false));
  it('due today is not overdue', () =>
    expect(isOverdue({ id: 't', title: 'x', ownerId: 'a', due: today, done: false, source: '' }, today)).toBe(false));
  it('seed data has overdue to-dos', () =>
    expect(overdueTodos(state.todos, today).length).toBeGreaterThan(0));
});

describe('seed demo data integrity', () => {
  it('has 8 members, 17 metrics, 5 objectives, 14 key results', () => {
    expect(state.members).toHaveLength(8);
    expect(state.metrics).toHaveLength(17);
    expect(state.objectives).toHaveLength(5);
    expect(state.keyResults).toHaveLength(14);
  });
  it('every metric has 13 values and a real owner', () => {
    for (const m of state.metrics) {
      expect(m.values).toHaveLength(13);
      expect(state.members.some((x) => x.id === m.ownerId)).toBe(true);
    }
  });
  it('every key result has 13 confidence scores in range', () => {
    for (const kr of state.keyResults) {
      expect(kr.confidence).toHaveLength(13);
      for (const c of kr.confidence) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThanOrEqual(10);
      }
    }
  });
  it('current week mixes green, amber and red', () => {
    const counts = ragCounts(state.metrics);
    expect(counts.green).toBeGreaterThan(0);
    expect(counts.amber).toBeGreaterThan(0);
    expect(counts.red).toBeGreaterThan(0);
  });
  it('has off-track key results to escalate', () =>
    expect(state.keyResults.some((kr) => krStatus(kr) === 'off-track')).toBe(true));
});

describe('needsAttention', () => {
  it('surfaces reds first with owners', () => {
    const items = needsAttention(state, today);
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].severity).toBe('red');
    for (const item of items) expect(item.ownerId).toBeTruthy();
  });
  it('includes overdue to-dos', () =>
    expect(needsAttention(state, today).some((i) => i.kind === 'todo')).toBe(true));
});

describe('issue escalation', () => {
  it('creates an issue for an off-track key result without one', () => {
    const kr = state.keyResults.find((k) => k.id === 'kr-slots')!;
    const issue = escalateKeyResult(state, kr, today);
    expect(issue).not.toBeNull();
    expect(issue!.ownerId).toBe(kr.ownerId);
    expect(issue!.status).toBe('open');
  });
  it('dedupes when an open issue already covers the key result', () => {
    const kr = state.keyResults.find((k) => k.id === 'kr-hire')!;
    expect(escalateKeyResult(state, kr, today)).toBeNull();
  });
  it('solving an issue creates an owned, dated to-do', () => {
    const issue = state.issues[0];
    const todo = todoFromIssue(issue, 'Next action', 'dan', '2027-01-05');
    expect(todo.done).toBe(false);
    expect(todo.ownerId).toBe('dan');
    expect(todo.due).toBe('2027-01-05');
    expect(todo.source).toBe(`issue:${issue.id}`);
  });
});

describe('scorecard health and readiness', () => {
  it('trend has 13 points between 0 and 100', () => {
    const trend = scorecardTrend(state.metrics);
    expect(trend).toHaveLength(13);
    for (const v of trend) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
  });
  it('health matches green share this week', () => {
    const green = state.metrics.filter((m) => currentRag(m) === 'green').length;
    expect(scorecardHealth(state.metrics, CURRENT_WEEK)).toBe(
      Math.round((green / state.metrics.length) * 100),
    );
  });
  it('readiness reports totals', () => {
    const r = meetingReadiness(state);
    expect(r.scorecardTotal).toBe(state.metrics.length);
    expect(r.confidenceTotal).toBe(state.keyResults.length);
    expect(r.percent).toBe(100);
  });
  it('week labels cover 13 weeks', () =>
    expect(weekLabels(state.currentWeekStart)).toHaveLength(13));
});
