// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Overview dashboard: KPIs, needs-attention, rhythm, trend.
// Connections: src/logic.ts, src/store.tsx, src/components/ui.tsx.
import { useStore } from '../store';
import {
  currentRag, krStatus, meetingReadiness, needsAttention, overdueTodos,
  ragCounts, scorecardHealth, scorecardTrend, todayIso, weekLabels, memberName,
} from '../logic';
import { CURRENT_WEEK } from '../types';
import { Avatar, Icon } from '../components/ui';

export type View = 'overview' | 'scorecard' | 'okr' | 'meeting' | 'team';

export default function Overview({ go }: { go: (v: View) => void }) {
  const { state } = useStore();
  const today = todayIso();
  const counts = ragCounts(state.metrics);
  const health = scorecardHealth(state.metrics, CURRENT_WEEK);
  const trend = scorecardTrend(state.metrics);
  const labels = weekLabels(state.currentWeekStart);
  const onTrack = state.keyResults.filter((kr) => krStatus(kr) === 'on-track').length;
  const offTrack = state.keyResults.filter((kr) => krStatus(kr) === 'off-track').length;
  const openIssues = state.issues.filter((i) => i.status === 'open').length;
  const overdue = overdueTodos(state.todos, today).length;
  const attention = needsAttention(state, today);
  const readiness = meetingReadiness(state);

  // Next weekly meeting: next Monday 09:00.
  const next = new Date();
  const delta = ((8 - next.getDay()) % 7) || 7;
  next.setDate(next.getDate() + delta);
  const nextMeeting = next.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });

  const maxY = 100;
  const points = trend.map((v, i) => `${(i / 12) * 560 + 20},${150 - (v / maxY) * 130}`).join(' ');

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Week of {labels[CURRENT_WEEK]}</div>
          <h1>Everything delegated, in one place</h1>
          <p>
            Owners report their numbers and confidence every week. Reds surface here
            before anyone has to chase. Nothing relies on remembering to follow up.
          </p>
        </div>
        <button className="btn primary" onClick={() => go('meeting')}>
          <Icon name="play" size={16} /> Run weekly meeting
        </button>
      </div>

      <div className="grid kpi-grid" style={{ marginBottom: 16 }}>
        <div className={`card kpi ${health >= 70 ? 'good' : 'bad'}`}>
          <div className="label">Scorecard on target</div>
          <div className="value">{health}%</div>
          <div className="sub">{counts.green} green, {counts.amber} amber, {counts.red} red</div>
        </div>
        <div className="card kpi">
          <div className="label">OKRs on track</div>
          <div className="value">{onTrack}/{state.keyResults.length}</div>
          <div className="sub">{offTrack} off track, confidence 3 or below</div>
        </div>
        <div className={`card kpi ${counts.red + offTrack > 0 ? 'bad' : 'good'}`}>
          <div className="label">Reds needing attention</div>
          <div className="value">{counts.red + offTrack}</div>
          <div className="sub">Red metrics plus off-track key results</div>
        </div>
        <div className="card kpi">
          <div className="label">Open issues</div>
          <div className="value">{openIssues}</div>
          <div className="sub">For IDS in the weekly meeting</div>
        </div>
        <div className={`card kpi ${overdue > 0 ? 'bad' : 'good'}`}>
          <div className="label">Overdue to-dos</div>
          <div className="value">{overdue}</div>
          <div className="sub">{state.todos.filter((t) => !t.done).length} open to-dos in total</div>
        </div>
        <div className="card kpi">
          <div className="label">Next meeting</div>
          <div className="value" style={{ fontSize: 22, paddingTop: 8 }}>{nextMeeting}</div>
          <div className="sub">09:00, same time, same agenda. Readiness {readiness.percent}%</div>
        </div>
      </div>

      <div className="grid rhythm" style={{ marginBottom: 16 }}>
        <div className="card step">
          <div className="num">1</div>
          <div>
            <h3>Weekly Scorecard</h3>
            <p>Every owner reports their key numbers once a week. You see how the business is performing without chasing anybody.</p>
            <button className="btn small" style={{ marginTop: 10 }} onClick={() => go('scorecard')}>Open scorecard</button>
          </div>
        </div>
        <div className="card step">
          <div className="num">2</div>
          <div>
            <h3>OKR Tracker</h3>
            <p>Every goal has a measurable outcome and a named owner. Each owner updates progress and confidence every week.</p>
            <button className="btn small" style={{ marginTop: 10 }} onClick={() => go('okr')}>Open OKRs</button>
          </div>
        </div>
        <div className="card step">
          <div className="num">3</div>
          <div>
            <h3>Weekly Meeting</h3>
            <p>Same time, same agenda every week. On track moves on in ten seconds. Off track drops into Issues and gets solved.</p>
            <button className="btn small" style={{ marginTop: 10 }} onClick={() => go('meeting')}>Open meeting</button>
          </div>
        </div>
      </div>

      <div className="grid two-col">
        <div className="card">
          <div className="card-head">
            <h2>Needs attention</h2>
            <span className="hint">Auto-derived from reds, off-track confidence and overdue to-dos</span>
          </div>
          {attention.length === 0 ? (
            <p className="empty">All green. Nothing needs attention this week.</p>
          ) : (
            <ul className="attention">
              {attention.map((item) => {
                const member = state.members.find((m) => m.id === item.ownerId);
                return (
                  <li key={`${item.kind}-${item.id}`}>
                    <span className={`dot ${item.severity}`} aria-hidden="true" />
                    <div className="grow">
                      <div className="title">{item.label}</div>
                      <div className="detail">{item.detail} - {memberName(state, item.ownerId)}</div>
                    </div>
                    <Avatar member={member} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Scorecard health</h2>
            <span className="hint">% of metrics on target, 13 weeks</span>
          </div>
          <svg viewBox="0 0 600 180" width="100%" role="img"
            aria-label={`Scorecard health trend, currently ${health} percent on target`}>
            {[0, 25, 50, 75, 100].map((y) => (
              <g key={y}>
                <line x1="20" x2="580" y1={150 - (y / 100) * 130} y2={150 - (y / 100) * 130} stroke="#e3ddd0" />
                <text x="0" y={154 - (y / 100) * 130} fontSize="11" fill="#71807a">{y}</text>
              </g>
            ))}
            <polyline points={points} fill="none" stroke="#0f766e" strokeWidth="3" strokeLinejoin="round" />
            {trend.map((v, i) => (
              <circle key={i} cx={(i / 12) * 560 + 20} cy={150 - (v / 100) * 130} r={i === 12 ? 5 : 3}
                fill={i === 12 ? '#b42318' : '#0f766e'}>
                <title>{labels[i]}: {v}% on target</title>
              </circle>
            ))}
            <text x="20" y="172" fontSize="11" fill="#71807a">{labels[0]}</text>
            <text x="580" y="172" fontSize="11" fill="#71807a" textAnchor="end">{labels[12]} (this week)</text>
          </svg>
          <p style={{ margin: '8px 0 0', fontSize: 13.5, color: 'var(--ink-2)' }}>
            {counts.red > 0
              ? `${counts.red} metric${counts.red === 1 ? '' : 's'} red this week: ${state.metrics.filter((m) => currentRag(m) === 'red').map((m) => m.name).join(', ')}. Anything affecting the numbers shows here before anyone mentions it.`
              : 'No red metrics this week.'}
          </p>
        </div>
      </div>
    </>
  );
}
