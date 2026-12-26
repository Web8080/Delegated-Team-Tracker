// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: App shell: sidebar navigation, data controls, view routing.
// Connections: src/store.tsx, src/views/, src/components/ui.tsx.
import { useRef, useState } from 'react';
import { useStore } from './store';
import { krStatus, needsAttention, todayIso } from './logic';
import { Icon, Logo } from './components/ui';
import Overview, { type View } from './views/Overview';
import Scorecard from './views/Scorecard';
import Okr from './views/Okr';
import Meeting from './views/Meeting';
import Team from './views/Team';

const NAV: { id: View; label: string; icon: 'overview' | 'scorecard' | 'okr' | 'meeting' | 'team' }[] = [
  { id: 'overview', label: 'Overview', icon: 'overview' },
  { id: 'scorecard', label: 'Weekly Scorecard', icon: 'scorecard' },
  { id: 'okr', label: 'OKR Tracker', icon: 'okr' },
  { id: 'meeting', label: 'Weekly Meeting', icon: 'meeting' },
  { id: 'team', label: 'Team', icon: 'team' },
];

export default function App() {
  const { state, resetDemo, exportState, importState } = useStore();
  const [view, setView] = useState<View>('overview');
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const redCount = needsAttention(state, todayIso()).filter((i) => i.severity === 'red').length;
  const openIssues = state.issues.filter((i) => i.status === 'open').length;
  const offTrack = state.keyResults.filter((kr) => krStatus(kr) === 'off-track').length;
  const badges: Partial<Record<View, number>> = {
    overview: redCount,
    okr: offTrack,
    meeting: openIssues,
  };

  function download() {
    const blob = new Blob([exportState()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'delegated-export.json';
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Exported. Your data is a JSON file you own.');
  }

  async function onImport(file: File) {
    const text = await file.text();
    const error = importState(text);
    setMessage(error ?? 'Imported. The tracker now shows the imported data.');
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <Logo size={46} />
          <div>
            <div className="brand-name">Delegated</div>
            <div className="brand-tag">Track everything you delegate. Nothing falls through the cracks.</div>
          </div>
        </div>
        <nav className="nav" aria-label="Main">
          {NAV.map((item) => (
            <button key={item.id} className={view === item.id ? 'active' : ''}
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => setView(item.id)}>
              <Icon name={item.icon} />
              {item.label}
              {!!badges[item.id] && <span className="count">{badges[item.id]}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="company-card">
            <div className="name">{state.company}</div>
            {state.demo && <span className="demo-pill">Demo data</span>}
            <div style={{ fontSize: 12, color: '#9fc4b4', marginTop: 6 }}>
              Fictional company. Edit anything, it saves in this browser.
            </div>
          </div>
          <div className="side-actions">
            <button onClick={download}><Icon name="download" size={14} /> Export</button>
            <button onClick={() => fileRef.current?.click()}><Icon name="upload" size={14} /> Import</button>
            <button onClick={() => { resetDemo(); setMessage('Demo data reset.'); }}>
              <Icon name="reset" size={14} /> Reset
            </button>
          </div>
          <input ref={fileRef} type="file" accept="application/json" hidden
            aria-label="Import Delegated JSON export"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void onImport(f); e.target.value = ''; }} />
          {message && <div role="status" style={{ fontSize: 12.5, color: '#cfe3d8' }}>{message}</div>}
        </div>
      </aside>
      <main className="main">
        {view === 'overview' && <Overview go={setView} />}
        {view === 'scorecard' && <Scorecard />}
        {view === 'okr' && <Okr />}
        {view === 'meeting' && <Meeting />}
        {view === 'team' && <Team />}
      </main>
    </div>
  );
}
