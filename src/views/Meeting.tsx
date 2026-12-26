// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Weekly Meeting view: fixed agenda, run mode, IDS issues, to-dos.
// Connections: src/logic.ts, src/store.tsx, src/components/ui.tsx.
import { useEffect, useRef, useState } from 'react';
import { useStore, newId } from '../store';
import {
  currentRag, formatDate, formatValue, isOverdue, krStatus, meetingReadiness,
  memberName, todayIso, todoFromIssue,
} from '../logic';
import { CURRENT_WEEK, type Issue, type Priority } from '../types';
import { Avatar, Icon } from '../components/ui';

const AGENDA = [
  { name: 'Wins', mins: 5, what: 'Good news first. Personal and business wins from the week.' },
  { name: 'Scorecard review', mins: 5, what: 'Reds only. On target moves on in ten seconds.' },
  { name: 'OKR review', mins: 5, what: 'Off-track confidence only. The rest is already reported.' },
  { name: 'Headlines', mins: 5, what: 'Customer and employee headlines, good and bad.' },
  { name: 'To-do review', mins: 5, what: 'Done or not done. Overdue to-dos get a new date or an owner change.' },
  { name: 'IDS', mins: 60, what: 'Identify, Discuss, Solve. Work the Issues list top down.' },
  { name: 'Conclude', mins: 5, what: 'Recap to-dos, agree messages, rate the meeting 1 to 10.' },
];

export default function Meeting() {
  const { state, update } = useStore();
  const today = todayIso();
  const readiness = meetingReadiness(state);
  const redMetrics = state.metrics.filter((m) => currentRag(m) === 'red');
  const offTrack = state.keyResults.filter((kr) => krStatus(kr) === 'off-track');
  const openIssues = state.issues.filter((i) => i.status === 'open');
  const solvedIssues = state.issues.filter((i) => i.status === 'solved');

  const [running, setRunning] = useState(false);
  const [section, setSection] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(AGENDA[0].mins * 60);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const timer = useRef<number | null>(null);

  const [notice, setNotice] = useState('');
  const [issueForm, setIssueForm] = useState({ title: '', ownerId: state.members[0]?.id ?? '', priority: 'medium' as Priority });
  const [todoForm, setTodoForm] = useState({ title: '', ownerId: state.members[0]?.id ?? '', due: '' });
  const [solving, setSolving] = useState<string | null>(null);
  const [solveForm, setSolveForm] = useState({ title: '', ownerId: state.members[0]?.id ?? '', due: '' });
  const [win, setWin] = useState('');
  const [headline, setHeadline] = useState('');
  const [rating, setRating] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!running) return;
    timer.current = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [running]);

  function startMeeting() {
    setRunning(true);
    setSection(0);
    setSecondsLeft(AGENDA[0].mins * 60);
    setChecked({});
  }

  function nextSection() {
    if (section >= AGENDA.length - 1) {
      setRunning(false);
      return;
    }
    const next = section + 1;
    setSection(next);
    setSecondsLeft(AGENDA[next].mins * 60);
  }

  const mm = String(Math.floor(Math.abs(secondsLeft) / 60)).padStart(2, '0');
  const ss = String(Math.abs(secondsLeft) % 60).padStart(2, '0');

  function addIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!issueForm.title.trim()) return setError('Write the issue in one line: what is blocking, what is needed.');
    setError('');
    update((draft) => {
      draft.issues.unshift({
        id: newId('issue'), title: issueForm.title.trim(), ownerId: issueForm.ownerId,
        priority: issueForm.priority, status: 'open', source: 'manual', createdAt: today,
      });
      return draft;
    });
    setIssueForm({ ...issueForm, title: '' });
  }

  function solveIssue(issue: Issue) {
    if (!solveForm.title.trim()) return setError('Solving means a to-do: write the next action.');
    if (!solveForm.due) return setError('Give the to-do a due date.');
    setError('');
    const todo = todoFromIssue(issue, solveForm.title.trim(), solveForm.ownerId, solveForm.due);
    update((draft) => {
      const target = draft.issues.find((i) => i.id === issue.id);
      if (target) target.status = 'solved';
      draft.todos.unshift({ ...todo, id: newId('todo') });
      return draft;
    });
    setSolving(null);
    setSolveForm({ title: '', ownerId: state.members[0]?.id ?? '', due: '' });
    setNotice(`Solved in IDS. To-do created for ${memberName(state, solveForm.ownerId)}, due ${formatDate(solveForm.due)}.`);
  }

  function addTodo(e: React.FormEvent) {
    e.preventDefault();
    if (!todoForm.title.trim()) return setError('Write the to-do.');
    if (!todoForm.due) return setError('Every to-do needs a due date.');
    setError('');
    update((draft) => {
      draft.todos.unshift({
        id: newId('todo'), title: todoForm.title.trim(), ownerId: todoForm.ownerId,
        due: todoForm.due, done: false, source: 'manual',
      });
      return draft;
    });
    setTodoForm({ ...todoForm, title: '', due: '' });
  }

  function saveRating() {
    if (rating < 1) return setError('Pick a rating from 1 to 10 to conclude.');
    setError('');
    update((draft) => {
      draft.meetings.unshift({
        id: newId('meeting'), date: today, rating,
        notes: `${openIssues.length} issues left open, ${state.todos.filter((t) => !t.done).length} to-dos carried.`,
      });
      return draft;
    });
    setNotice(`Meeting rated ${rating}/10 and saved to history.`);
    setRating(0);
    setRunning(false);
  }

  const checklistFor = (name: string): string[] => {
    switch (name) {
      case 'Wins': return state.wins.length ? state.wins : ['Share one win each'];
      case 'Scorecard review':
        return redMetrics.length
          ? redMetrics.map((m) => `${m.name}: ${formatValue(m.values[CURRENT_WEEK], m.unit)} vs target ${formatValue(m.target, m.unit)} (${memberName(state, m.ownerId)})`)
          : ['No red metrics. Move on.'];
      case 'OKR review':
        return offTrack.length
          ? offTrack.map((kr) => `${kr.title}: confidence ${kr.confidence[CURRENT_WEEK]}/10 (${memberName(state, kr.ownerId)}) - already on Issues list?`)
          : ['Nothing off track. Move on.'];
      case 'Headlines': return state.headlines.length ? state.headlines : ['Any customer or employee headlines?'];
      case 'To-do review':
        return state.todos.filter((t) => !t.done).slice(0, 8)
          .map((t) => `${t.title} (${memberName(state, t.ownerId)}, due ${formatDate(t.due)}${isOverdue(t, today) ? ', OVERDUE' : ''})`);
      case 'IDS':
        return openIssues.length
          ? openIssues.map((i) => `Identify, discuss, solve: ${i.title}`)
          : ['Issues list is clear.'];
      case 'Conclude':
        return ['Recap every new to-do: owner and date read back', 'Agree what gets communicated, and by whom', 'Rate the meeting 1 to 10 below'];
      default: return [];
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Piece 3 of 3</div>
          <h1>Weekly Meeting</h1>
          <p>
            Same time, same agenda, every week. The scorecard and OKRs come together
            here. Readiness before the meeting: {readiness.percent}% reported
            ({readiness.scorecardReported}/{readiness.scorecardTotal} metrics,{' '}
            {readiness.confidenceReported}/{readiness.confidenceTotal} confidence scores).
          </p>
        </div>
        {!running && (
          <button className="btn primary" onClick={startMeeting}>
            <Icon name="play" size={16} /> Run meeting
          </button>
        )}
      </div>

      {notice && <div className="notice" role="status">{notice}</div>}
      {error && <div className="notice" style={{ background: 'var(--red-bg)', color: 'var(--red)' }} role="alert">{error}</div>}

      <div className="grid two-col" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-head">
            <h2>Fixed agenda, 90 minutes</h2>
            <span className="hint">Never renegotiated in the room</span>
          </div>
          <ol className="agenda">
            {AGENDA.map((item, i) => (
              <li key={item.name} className={`${running && i < section ? 'done' : ''} ${running && i === section ? 'live' : ''}`}>
                <span className="mins">{item.mins} min</span>
                <span className="what"><b>{item.name}</b><small>{item.what}</small></span>
                {running && i < section && <Icon name="check" size={16} />}
              </li>
            ))}
          </ol>
        </div>

        <div className="card" aria-live="polite">
          {running ? (
            <>
              <div className="card-head">
                <h2>{AGENDA[section].name}</h2>
                <span className="hint">Section {section + 1} of {AGENDA.length}</span>
              </div>
              <div className={`timer ${secondsLeft < 0 ? 'over' : ''}`}>
                {secondsLeft < 0 ? '-' : ''}{mm}:{ss}
              </div>
              <p style={{ color: 'var(--ink-2)', marginTop: 0 }}>{AGENDA[section].what}</p>
              <ul className="checklist">
                {checklistFor(AGENDA[section].name).map((line) => (
                  <li key={line}>
                    <label>
                      <input type="checkbox" checked={!!checked[`${section}:${line}`]}
                        onChange={(e) => setChecked({ ...checked, [`${section}:${line}`]: e.target.checked })} />
                      <span>{line}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                <button className="btn primary" onClick={nextSection}>
                  {section >= AGENDA.length - 1 ? 'Finish meeting' : `Next: ${AGENDA[section + 1].name}`}
                </button>
                <button className="btn" onClick={() => setSecondsLeft(AGENDA[section].mins * 60)}>Reset timer</button>
                <button className="btn" onClick={() => setRunning(false)}>End early</button>
              </div>
            </>
          ) : (
            <>
              <div className="card-head"><h2>Before you start</h2></div>
              <ul className="simple-list">
                <li><span className="dot red" style={{ marginTop: 5 }} /> {redMetrics.length} red metric{redMetrics.length === 1 ? '' : 's'} will be pulled into Scorecard review automatically.</li>
                <li><span className="dot amber" style={{ marginTop: 5 }} /> {offTrack.length} off-track key result{offTrack.length === 1 ? '' : 's'} will be pulled into OKR review.</li>
                <li><span className="dot green" style={{ marginTop: 5 }} /> {openIssues.length} open issues ready for IDS. On track items move on in ten seconds.</li>
              </ul>
              <p style={{ color: 'var(--ink-2)', fontSize: 13.5 }}>
                Owners update numbers and confidence before the meeting, not in it.
                If something is off track, it drops into Issues: what is blocking,
                and what they need from the leader to get back on line.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="grid two-col" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="card-head">
            <h2>Issues list (IDS)</h2>
            <span className="hint">{openIssues.length} open, {solvedIssues.length} solved</span>
          </div>
          {openIssues.length === 0 && <p className="empty">No open issues. The list is clear.</p>}
          {openIssues.map((issue) => {
            const member = state.members.find((m) => m.id === issue.ownerId);
            return (
              <div key={issue.id} className="issue">
                <Avatar member={member} />
                <div className="grow">
                  <div className="title">{issue.title}</div>
                  <div className="meta-line">
                    <span className={`prio prio-${issue.priority}`}>{issue.priority}</span>
                    <span>{member?.name}</span>
                    <span>Raised {formatDate(issue.createdAt)}</span>
                    <span>{issue.source.startsWith('okr:') ? 'From OKR tracker' : 'Raised in meeting'}</span>
                  </div>
                  {solving === issue.id ? (
                    <div className="form-grid" style={{ marginTop: 10 }}>
                      <label className="field">Solve: next action (becomes a to-do)
                        <input value={solveForm.title} placeholder="e.g. Call agency, shortlist by Friday"
                          onChange={(e) => setSolveForm({ ...solveForm, title: e.target.value })} />
                      </label>
                      <label className="field">To-do owner
                        <select value={solveForm.ownerId}
                          onChange={(e) => setSolveForm({ ...solveForm, ownerId: e.target.value })}>
                          {state.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </label>
                      <label className="field">Due date
                        <input type="date" value={solveForm.due}
                          onChange={(e) => setSolveForm({ ...solveForm, due: e.target.value })} />
                      </label>
                      <span style={{ display: 'flex', gap: 6 }}>
                        <button className="btn primary small" onClick={() => solveIssue(issue)}>Solve it</button>
                        <button className="btn small" onClick={() => setSolving(null)}>Cancel</button>
                      </span>
                    </div>
                  ) : (
                    <button className="btn small" style={{ marginTop: 8 }}
                      onClick={() => { setSolving(issue.id); setSolveForm({ title: '', ownerId: issue.ownerId, due: '' }); }}>
                      Identify, discuss, solve
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          <form onSubmit={addIssue} style={{ marginTop: 14 }}>
            <div className="form-grid">
              <label className="field">Add an issue
                <input value={issueForm.title} placeholder="What is blocking, what is needed"
                  onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })} />
              </label>
              <label className="field">Owner
                <select value={issueForm.ownerId}
                  onChange={(e) => setIssueForm({ ...issueForm, ownerId: e.target.value })}>
                  {state.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </label>
              <label className="field">Priority
                <select value={issueForm.priority}
                  onChange={(e) => setIssueForm({ ...issueForm, priority: e.target.value as Priority })}>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </label>
              <button className="btn" type="submit"><Icon name="plus" size={15} /> Add issue</button>
            </div>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-head">
              <h2>To-dos</h2>
              <span className="hint">Done or not done, reviewed weekly</span>
            </div>
            {state.todos.length === 0 && <p className="empty">No to-dos yet.</p>}
            {state.todos.map((todo) => {
              const member = state.members.find((m) => m.id === todo.ownerId);
              const overdue = isOverdue(todo, today);
              return (
                <div key={todo.id} className={`todo ${todo.done ? 'done' : ''} ${overdue ? 'overdue' : ''}`}>
                  <input type="checkbox" checked={todo.done} aria-label={`Mark done: ${todo.title}`}
                    onChange={(e) => update((draft) => {
                      const t = draft.todos.find((x) => x.id === todo.id);
                      if (t) t.done = e.target.checked;
                      return draft;
                    })} />
                  <div className="grow">
                    <div className="title">{todo.title}</div>
                    <div className="meta-line">
                      <span>{member?.name}</span>
                      <span className="due">Due {formatDate(todo.due)}{overdue ? ', overdue' : ''}</span>
                    </div>
                  </div>
                  <Avatar member={member} size={26} />
                </div>
              );
            })}
            <form onSubmit={addTodo} style={{ marginTop: 14 }}>
              <div className="form-grid">
                <label className="field">Add a to-do
                  <input value={todoForm.title} placeholder="One action, one owner"
                    onChange={(e) => setTodoForm({ ...todoForm, title: e.target.value })} />
                </label>
                <label className="field">Owner
                  <select value={todoForm.ownerId}
                    onChange={(e) => setTodoForm({ ...todoForm, ownerId: e.target.value })}>
                    {state.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </label>
                <label className="field">Due date
                  <input type="date" value={todoForm.due}
                    onChange={(e) => setTodoForm({ ...todoForm, due: e.target.value })} />
                </label>
                <button className="btn" type="submit"><Icon name="plus" size={15} /> Add to-do</button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-head"><h2>Wins and headlines</h2></div>
            <h3 style={{ fontSize: 14 }}>Wins</h3>
            <ul className="simple-list">
              {state.wins.map((w) => <li key={w}><Icon name="check" size={15} /> {w}</li>)}
            </ul>
            <form className="inline-add" onSubmit={(e) => {
              e.preventDefault();
              if (!win.trim()) return;
              update((draft) => { draft.wins.unshift(win.trim()); return draft; });
              setWin('');
            }}>
              <input value={win} placeholder="Add a win for this week" aria-label="Add a win"
                onChange={(e) => setWin(e.target.value)} />
              <button className="btn small" type="submit">Add win</button>
            </form>
            <h3 style={{ fontSize: 14, marginTop: 16 }}>Headlines</h3>
            <ul className="simple-list">
              {state.headlines.map((h) => <li key={h}><Icon name="flag" size={15} /> {h}</li>)}
            </ul>
            <form className="inline-add" onSubmit={(e) => {
              e.preventDefault();
              if (!headline.trim()) return;
              update((draft) => { draft.headlines.unshift(headline.trim()); return draft; });
              setHeadline('');
            }}>
              <input value={headline} placeholder="Add a customer or employee headline" aria-label="Add a headline"
                onChange={(e) => setHeadline(e.target.value)} />
              <button className="btn small" type="submit">Add headline</button>
            </form>
          </div>

          <div className="card">
            <div className="card-head">
              <h2>Conclude: rate the meeting</h2>
              <span className="hint">1 is a waste of time, 10 is excellent</span>
            </div>
            <div className="rating-row" role="radiogroup" aria-label="Meeting rating">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" role="radio" aria-checked={rating === n}
                  className={rating === n ? 'picked' : ''} onClick={() => setRating(n)}>{n}</button>
              ))}
            </div>
            <button className="btn primary" style={{ marginTop: 12 }} onClick={saveRating}>
              Save rating and conclude
            </button>
            <h3 style={{ fontSize: 14, marginTop: 18 }}>Meeting history</h3>
            <ul className="simple-list">
              {state.meetings.map((m) => (
                <li key={m.id}>
                  <b>{m.rating}/10</b>
                  <span>{formatDate(m.date)} - {m.notes}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
