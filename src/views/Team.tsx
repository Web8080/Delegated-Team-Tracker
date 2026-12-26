// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Team view: ownership load and reds per member.
// Connections: src/logic.ts, src/store.tsx, src/components/ui.tsx.
import { useStore } from '../store';
import { currentRag, isOverdue, krStatus, todayIso } from '../logic';
import { Avatar } from '../components/ui';

export default function Team() {
  const { state } = useStore();
  const today = todayIso();

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">{state.company}</div>
          <h1>Team</h1>
          <p>
            Every number and every goal has one named owner. This is the load each
            person is carrying, and where the reds sit.
          </p>
        </div>
      </div>
      <div className="grid team-grid">
        {state.members.map((member) => {
          const metrics = state.metrics.filter((m) => m.ownerId === member.id);
          const reds = metrics.filter((m) => currentRag(m) === 'red').length;
          const krs = state.keyResults.filter((kr) => kr.ownerId === member.id);
          const offTrack = krs.filter((kr) => krStatus(kr) === 'off-track').length;
          const todos = state.todos.filter((t) => t.ownerId === member.id && !t.done);
          const overdue = todos.filter((t) => isOverdue(t, today)).length;
          const issues = state.issues.filter((i) => i.ownerId === member.id && i.status === 'open').length;
          return (
            <div key={member.id} className="card member-card">
              <div className="head">
                <Avatar member={member} size={44} />
                <div>
                  <div className="name">{member.name}</div>
                  <div className="role">{member.role}</div>
                </div>
              </div>
              <div className="stat-row"><span>Scorecard metrics owned</span><b>{metrics.length}</b></div>
              <div className="stat-row"><span>Red metrics</span><b className={reds ? 'bad' : ''}>{reds}</b></div>
              <div className="stat-row"><span>Key results owned</span><b>{krs.length}</b></div>
              <div className="stat-row"><span>Off-track key results</span><b className={offTrack ? 'bad' : ''}>{offTrack}</b></div>
              <div className="stat-row"><span>Open to-dos</span><b>{todos.length}{overdue ? ` (${overdue} overdue)` : ''}</b></div>
              <div className="stat-row"><span>Open issues</span><b>{issues}</b></div>
            </div>
          );
        })}
      </div>
    </>
  );
}
