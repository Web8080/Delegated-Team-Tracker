// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Weekly Scorecard view: 13-week RAG table, inline edit, add metric.
// Connections: src/logic.ts, src/store.tsx, src/components/ui.tsx.
import { useMemo, useState } from 'react';
import { useStore, newId } from '../store';
import { formatValue, ragCounts, ragStatus, weekLabels } from '../logic';
import { CURRENT_WEEK, type Direction } from '../types';
import { Avatar, Icon, RagBadge } from '../components/ui';
import { currentRag } from '../logic';

export default function Scorecard() {
  const { state, update } = useStore();
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', category: 'Capacity', ownerId: state.members[0]?.id ?? '',
    unit: '', target: '', direction: 'higher' as Direction, current: '',
  });

  const labels = weekLabels(state.currentWeekStart);
  const categories = useMemo(
    () => [...new Set(state.metrics.map((m) => m.category))],
    [state.metrics],
  );
  const counts = ragCounts(state.metrics);

  const visible = state.metrics.filter((m) =>
    (ownerFilter === 'all' || m.ownerId === ownerFilter) &&
    (categoryFilter === 'all' || m.category === categoryFilter) &&
    m.name.toLowerCase().includes(search.toLowerCase()),
  );

  function editCurrent(metricId: string, raw: string) {
    const value = Number(raw);
    if (raw.trim() === '' || Number.isNaN(value)) return;
    update((draft) => {
      const metric = draft.metrics.find((m) => m.id === metricId);
      if (metric) metric.values[CURRENT_WEEK] = value;
      return draft;
    });
  }

  function addMetric(e: React.FormEvent) {
    e.preventDefault();
    const target = Number(form.target);
    const current = Number(form.current);
    if (!form.name.trim()) return setError('Give the metric a name.');
    if (Number.isNaN(target) || form.target.trim() === '') return setError('Target must be a number.');
    if (Number.isNaN(current) || form.current.trim() === '') return setError('This week value must be a number.');
    if (!form.ownerId) return setError('Pick an owner. Every number needs a named owner.');
    setError('');
    update((draft) => {
      draft.metrics.push({
        id: newId('metric'),
        name: form.name.trim(),
        category: form.category.trim() || 'General',
        ownerId: form.ownerId,
        unit: form.unit.trim(),
        target,
        direction: form.direction,
        values: [...Array(12).fill(current), current],
      });
      return draft;
    });
    setForm({ ...form, name: '', target: '', current: '' });
    setShowForm(false);
  }

  let lastCategory = '';

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Piece 1 of 3</div>
          <h1>Weekly Scorecard</h1>
          <p>
            Every owner reports their key numbers once a week. Green is on or better
            than target, amber within 10%, red beyond. Edit this week inline, the
            colour recomputes instantly.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <RagBadge rag="green" /> {counts.green}
          <RagBadge rag="amber" /> {counts.amber}
          <RagBadge rag="red" /> {counts.red}
        </div>
      </div>

      <div className="toolbar">
        <input className="search-input" type="search" placeholder="Search metrics"
          aria-label="Search metrics" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="field">Owner
          <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)}>
            <option value="all">All owners</option>
            {state.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <label className="field">Category
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <div className="spacer" />
        <button className="btn primary" onClick={() => setShowForm((s) => !s)}>
          <Icon name="plus" size={16} /> Add metric
        </button>
      </div>

      {showForm && (
        <form className="card" style={{ marginBottom: 16 }} onSubmit={addMetric}>
          <div className="card-head"><h2>Add a scorecard metric</h2>
            <span className="hint">One number, one owner, one target</span></div>
          <div className="form-grid">
            <label className="field">Metric name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Jobs completed" required />
            </label>
            <label className="field">Category
              <input value={form.category} list="categories"
                onChange={(e) => setForm({ ...form, category: e.target.value })} required />
              <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
            <label className="field">Owner
              <select value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>
                {state.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <label className="field">Unit
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="%, £, or blank" />
            </label>
            <label className="field">Weekly target
              <input type="number" step="any" value={form.target}
                onChange={(e) => setForm({ ...form, target: e.target.value })} required />
            </label>
            <label className="field">Direction
              <select value={form.direction}
                onChange={(e) => setForm({ ...form, direction: e.target.value as Direction })}>
                <option value="higher">Higher is better</option>
                <option value="lower">Lower is better</option>
              </select>
            </label>
            <label className="field">This week value
              <input type="number" step="any" value={form.current}
                onChange={(e) => setForm({ ...form, current: e.target.value })} required />
            </label>
            <button className="btn primary" type="submit">Add metric</button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>
      )}

      <div className="card table-wrap" style={{ padding: 6 }}>
        {visible.length === 0 ? (
          <p className="empty">No metrics match those filters.</p>
        ) : (
          <table className="scorecard">
            <thead>
              <tr>
                <th className="metric-name">Metric</th>
                <th className="owner">Owner</th>
                <th>Target</th>
                {labels.map((label, i) => (
                  <th key={i} aria-current={i === CURRENT_WEEK ? 'true' : undefined}>
                    {i === CURRENT_WEEK ? 'This week' : label}
                  </th>
                ))}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((metric) => {
                const member = state.members.find((m) => m.id === metric.ownerId);
                const showCategory = metric.category !== lastCategory;
                lastCategory = metric.category;
                return [
                  showCategory && (
                    <tr key={`cat-${metric.category}`} className="category-row">
                      <td colSpan={17}>{metric.category}</td>
                    </tr>
                  ),
                  <tr key={metric.id}>
                    <td className="metric-name">{metric.name}</td>
                    <td className="owner">
                      <span className="owner-cell"><Avatar member={member} size={24} />{member?.name.split(' ')[0]}</span>
                    </td>
                    <td className="target-cell">{formatValue(metric.target, metric.unit)}</td>
                    {metric.values.map((value, i) => (
                      <td key={i}>
                        {i === CURRENT_WEEK ? (
                          <input className="cell-input" type="number" step="any"
                            aria-label={`${metric.name}, this week value`}
                            defaultValue={value} key={`${metric.id}-${value}`}
                            onBlur={(e) => editCurrent(metric.id, e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
                        ) : (
                          <span className={`cell ${ragStatus(metric, value)}`}>
                            {formatValue(value, metric.unit)}
                          </span>
                        )}
                      </td>
                    ))}
                    <td><RagBadge rag={currentRag(metric)} /></td>
                  </tr>,
                ];
              })}
            </tbody>
          </table>
        )}
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 13 }}>
        Quiet items sit red in front of the whole team. The system follows up weekly,
        so nothing depends on anyone remembering.
      </p>
    </>
  );
}
