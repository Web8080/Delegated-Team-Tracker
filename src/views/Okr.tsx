// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: OKR Tracker view: objectives, key results, confidence heatmap.
// Connections: src/logic.ts, src/store.tsx, src/components/ui.tsx.
import { useState } from 'react';
import { useStore, newId } from '../store';
import {
  escalateKeyResult, formatDate, formatValue, krProgress, krStatus, todayIso, weekLabels,
} from '../logic';
import { CURRENT_WEEK, type KeyResult, type KrStatus } from '../types';
import { Avatar, Icon, KrBadge } from '../components/ui';

function heatClass(c: number): string {
  if (c >= 8) return 'c-high';
  if (c >= 7) return 'c-mid';
  if (c >= 4) return 'c-low';
  return 'c-bad';
}

export default function Okr() {
  const { state, update } = useStore();
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | KrStatus>('all');
  const [notice, setNotice] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    objectiveTitle: '', krTitle: '', ownerId: state.members[0]?.id ?? '',
    due: '', unit: '', start: '0', target: '', current: '0', confidence: 7,
  });
  const labels = weekLabels(state.currentWeekStart);
  const today = todayIso();

  function setConfidence(krId: string, value: number) {
    const clamped = Math.max(0, Math.min(10, Math.round(value)));
    update((draft) => {
      const kr = draft.keyResults.find((k) => k.id === krId);
      if (kr) kr.confidence[CURRENT_WEEK] = clamped;
      return draft;
    });
  }

  function setCurrentValue(krId: string, raw: string) {
    const value = Number(raw);
    if (raw.trim() === '' || Number.isNaN(value)) return;
    update((draft) => {
      const kr = draft.keyResults.find((k) => k.id === krId);
      if (kr) kr.currentValue = value;
      return draft;
    });
  }

  function sendToIssues(kr: KeyResult) {
    const issue = escalateKeyResult(state, kr, today);
    if (!issue) {
      setNotice('Already on the Issues list for the weekly meeting. No duplicate created.');
      return;
    }
    update((draft) => {
      draft.issues.unshift(issue);
      return draft;
    });
    setNotice(`Sent to Issues: "${kr.title}". It will be worked in IDS at the weekly meeting.`);
  }

  function addDelegated(e: React.FormEvent) {
    e.preventDefault();
    const target = Number(form.target);
    const start = Number(form.start);
    const current = Number(form.current);
    if (!form.objectiveTitle.trim()) return setError('Name the objective.');
    if (!form.krTitle.trim()) return setError('Write the measurable outcome for the key result.');
    if (!form.due) return setError('Set a due date. Delegated work needs a date.');
    if ([target, start, current].some(Number.isNaN)) return setError('Start, target and current must be numbers.');
    setError('');
    const objectiveId = newId('objective');
    update((draft) => {
      draft.objectives.push({ id: objectiveId, title: form.objectiveTitle.trim(), quarter: 'This quarter' });
      draft.keyResults.push({
        id: newId('kr'), objectiveId, title: form.krTitle.trim(), ownerId: form.ownerId,
        due: form.due, unit: form.unit.trim(), startValue: start, targetValue: target,
        currentValue: current,
        confidence: [...Array(12).fill(form.confidence), form.confidence],
      });
      return draft;
    });
    setNotice('Delegated. It is on the tracker with a named owner, a measurable outcome and a date.');
    setForm({ ...form, objectiveTitle: '', krTitle: '', due: '', target: '' });
    setShowForm(false);
  }

  const visibleKrs = (objectiveId: string) =>
    state.keyResults.filter((kr) =>
      kr.objectiveId === objectiveId &&
      (ownerFilter === 'all' || kr.ownerId === ownerFilter) &&
      (statusFilter === 'all' || krStatus(kr) === statusFilter));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Piece 2 of 3</div>
          <h1>OKR Tracker</h1>
          <p>
            A delegated project goes straight on here with the owner name, a clear
            outcome and a date. Owners update confidence before the meeting:
            7 to 10 on track, 4 to 6 at risk, 3 or below off track.
          </p>
        </div>
        <button className="btn primary" onClick={() => setShowForm((s) => !s)}>
          <Icon name="plus" size={16} /> Delegate something
        </button>
      </div>

      {notice && <div className="notice" role="status">{notice}</div>}

      <div className="toolbar">
        <label className="field">Owner
          <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)}>
            <option value="all">All owners</option>
            {state.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <label className="field">Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | KrStatus)}>
            <option value="all">All statuses</option>
            <option value="on-track">On track</option>
            <option value="at-risk">At risk</option>
            <option value="off-track">Off track</option>
          </select>
        </label>
      </div>

      {showForm && (
        <form className="card" style={{ marginBottom: 16 }} onSubmit={addDelegated}>
          <div className="card-head"><h2>Delegate a project</h2>
            <span className="hint">Owner, measurable outcome, date. That is the whole entry.</span></div>
          <div className="form-grid">
            <label className="field">Objective
              <input value={form.objectiveTitle} required placeholder="e.g. Fill the diary"
                onChange={(e) => setForm({ ...form, objectiveTitle: e.target.value })} />
            </label>
            <label className="field">Key result (measurable outcome)
              <input value={form.krTitle} required placeholder="e.g. Utilisation from 79% to 88%"
                onChange={(e) => setForm({ ...form, krTitle: e.target.value })} />
            </label>
            <label className="field">Owner
              <select value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>
                {state.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <label className="field">Due date
              <input type="date" value={form.due} required
                onChange={(e) => setForm({ ...form, due: e.target.value })} />
            </label>
            <label className="field">Unit
              <input value={form.unit} placeholder="%, £, members"
                onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </label>
            <label className="field">Start value
              <input type="number" step="any" value={form.start}
                onChange={(e) => setForm({ ...form, start: e.target.value })} />
            </label>
            <label className="field">Target value
              <input type="number" step="any" value={form.target} required
                onChange={(e) => setForm({ ...form, target: e.target.value })} />
            </label>
            <label className="field">Current value
              <input type="number" step="any" value={form.current}
                onChange={(e) => setForm({ ...form, current: e.target.value })} />
            </label>
            <label className="field">Confidence this week (0-10)
              <input type="number" min="0" max="10" value={form.confidence}
                onChange={(e) => setForm({ ...form, confidence: Number(e.target.value) })} />
            </label>
            <button className="btn primary" type="submit">Put it on the tracker</button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>
      )}

      {state.objectives.map((objective) => {
        const krs = visibleKrs(objective.id);
        if (krs.length === 0) return null;
        return (
          <section key={objective.id} className="card objective" aria-label={objective.title}>
            <div className="objective-head">
              <h2>{objective.title}</h2>
              <span className="quarter">{objective.quarter}</span>
            </div>
            {krs.map((kr) => {
              const member = state.members.find((m) => m.id === kr.ownerId);
              const status = krStatus(kr);
              const confidence = kr.confidence[CURRENT_WEEK];
              return (
                <div key={kr.id} className="kr">
                  <div>
                    <div className="kr-title">{kr.title}</div>
                    <div className="kr-meta">
                      <span className="owner-cell"><Avatar member={member} size={24} /> {member?.name}</span>
                      <span>Due {formatDate(kr.due)}</span>
                      <KrBadge status={status} />
                      {status === 'off-track' && (
                        <button className="btn small" onClick={() => sendToIssues(kr)}>
                          <Icon name="flag" size={14} /> Send to Issues
                        </button>
                      )}
                    </div>
                    <div className="progress" role="progressbar" aria-valuenow={krProgress(kr)}
                      aria-valuemin={0} aria-valuemax={100} aria-label={`${kr.title} progress`}>
                      <div style={{ width: `${krProgress(kr)}%` }} />
                    </div>
                    <div className="progress-label">
                      {krProgress(kr)}% there: {formatValue(kr.currentValue, kr.unit)} of{' '}
                      {formatValue(kr.targetValue, kr.unit)} (started at {formatValue(kr.startValue, kr.unit)})
                    </div>
                    <label className="field" style={{ marginTop: 8, maxWidth: 220 }}>
                      Update current value
                      <input type="number" step="any" defaultValue={kr.currentValue}
                        key={`${kr.id}-${kr.currentValue}`}
                        aria-label={`${kr.title}, current value`}
                        onBlur={(e) => setCurrentValue(kr.id, e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
                    </label>
                  </div>
                  <div>
                    <div className="heat" role="img"
                      aria-label={`Confidence history for ${kr.title}, this week ${confidence} out of 10`}>
                      {kr.confidence.map((c, i) => (
                        <span key={i} className={heatClass(c)} title={`${labels[i]}: ${c}/10`}>{c}</span>
                      ))}
                    </div>
                    <div className="heat-labels"><span>{labels[0]}</span><span>Confidence, 13 weeks</span><span>This week</span></div>
                    <div className="conf-editor">
                      <span className="stepper">
                        <button aria-label="Lower confidence" onClick={() => setConfidence(kr.id, confidence - 1)}>-</button>
                        <button aria-label="Raise confidence" onClick={() => setConfidence(kr.id, confidence + 1)}>+</button>
                      </span>
                      <input type="range" min="0" max="10" step="1" value={confidence}
                        aria-label={`${kr.title}, confidence this week`}
                        onChange={(e) => setConfidence(kr.id, Number(e.target.value))} />
                      <span className="conf-value">{confidence}/10</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
      {state.objectives.every((o) => visibleKrs(o.id).length === 0) && (
        <div className="card"><p className="empty">No key results match those filters.</p></div>
      )}
    </>
  );
}
