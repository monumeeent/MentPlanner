import React, { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  PenLine,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';
import type { JournalEntry } from '../types/planner';
import { pad2 } from '../utils/parser';

const DEFAULT_TAGS = ['work', 'win', 'rest', 'friends', 'weekend', 'writing', 'boundaries'];
const MOOD_LIST: { label: JournalEntry['mood']; color: string }[] = [
  { label: 'Rough', color: '#ef5a6f' },
  { label: 'Low', color: '#f0826f' },
  { label: 'Okay', color: '#f5b52e' },
  { label: 'Good', color: '#3b9eff' },
  { label: 'Great', color: '#22c55e' },
];
const PROMPTS = [
  'What gave you energy today?',
  'A small win worth remembering',
  'One thing to let go of tonight',
];

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function shiftIso(iso: string, deltaDays: number): string {
  const dt = new Date(`${iso}T12:00:00`);
  dt.setDate(dt.getDate() + deltaDays);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}

function formatDiaryDate(iso: string): string {
  const dt = new Date(`${iso}T12:00:00`);
  return dt.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const JournalView: React.FC = () => {
  const {
    state,
    saveGratitude,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    setMood,
  } = usePlanner();

  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const dayGrat =
    state.gratitudeByDate?.[selectedDate] ||
    (selectedDate === todayIso() ? state.gratitude : ['', '', '']);

  const [g1, setG1] = useState(dayGrat[0]);
  const [g2, setG2] = useState(dayGrat[1]);
  const [g3, setG3] = useState(dayGrat[2]);

  useEffect(() => {
    const next =
      state.gratitudeByDate?.[selectedDate] ||
      (selectedDate === todayIso() ? state.gratitude : ['', '', '']);
    setG1(next[0] || '');
    setG2(next[1] || '');
    setG3(next[2] || '');
  }, [selectedDate, state.gratitudeByDate, state.gratitude]);

  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  // Write / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newDate, setNewDate] = useState(selectedDate);
  const [newMood, setNewMood] = useState<JournalEntry['mood']>('Good');
  const [newTags, setNewTags] = useState('win');
  const [newColor, setNewColor] = useState('#3b9eff');

  const openNewModal = (prefillTitle = '', targetDate = selectedDate) => {
    setEditingId(null);
    setNewTitle(prefillTitle);
    setNewBody('');
    setNewDate(targetDate);
    setNewMood('Good');
    setNewTags('win');
    setNewColor('#3b9eff');
    setModalOpen(true);
  };

  const openEditModal = (e: JournalEntry) => {
    setEditingId(e.id);
    setNewTitle(e.title);
    setNewBody(e.body);
    setNewDate(e.date);
    setNewMood(e.mood);
    setNewTags(e.tags.join(', '));
    setNewColor(e.c);
    setModalOpen(true);
  };

  const selectedLabel = formatDiaryDate(selectedDate);
  const isTodaySelected = selectedDate === todayIso();

  const validMoods = state.moods30.filter((v): v is number => v !== null);
  const avgMood = validMoods.length
    ? (validMoods.reduce((s, v) => s + v, 0) / validMoods.length).toFixed(1)
    : '0.0';
  const goodDays = validMoods.filter((v) => v >= 4).length;

  const allTags = Array.from(
    new Set([...DEFAULT_TAGS, ...state.entries.flatMap((e) => e.tags)])
  );

  const filteredEntries = state.entries.filter((e) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.body.toLowerCase().includes(q) ||
      e.date.includes(q) ||
      e.tags.some((t) => t.toLowerCase().includes(q));
    const matchesTag = !activeTag || e.tags.includes(activeTag);
    return matchesQ && matchesTag;
  });

  // Group entries by same date (newest date first, entries appended in order under same date)
  const groupedByDate = filteredEntries.reduce<Record<string, JournalEntry[]>>((acc, entry) => {
    const key = entry.date || todayIso();
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});
  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  // 30-day SVG line chart points
  const chartW = 520;
  const chartH = 115;
  const pts = state.moods30
    .map((m, i) => {
      if (m === null) return null;
      const x = 18 + (i / 29) * (chartW - 36);
      const y = chartH - 14 - ((m - 1) / 4) * (chartH - 28);
      return { x, y, m, i };
    })
    .filter((p): p is { x: number; y: number; m: number; i: number } => p !== null);

  const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints =
    pts.length > 0
      ? `${pts[0].x},${chartH - 10} ${polyPoints} ${pts[pts.length - 1].x},${chartH - 10}`
      : '';

  const totalWords = state.entries.reduce(
    (s, e) => s + e.body.trim().split(/\s+/).filter(Boolean).length,
    0
  );

  return (
    <div>
      <HeroBanner scene="journal">
        <div className="dl-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h1>Journal</h1>
            <p className="dl-hero-sub">{selectedLabel}</p>
          </div>
          <div className="dl-row" style={{ gap: 7 }}>
            <button
              className="dl-chip"
              style={{ width: 34, height: 34, padding: 0, justifyContent: 'center' }}
              onClick={() => setSelectedDate((d) => shiftIso(d, -1))}
              title="Previous day"
            >
              <ChevronLeft size={15} />
            </button>
            <button className="dl-chip" onClick={() => setSelectedDate(todayIso())}>
              {isTodaySelected ? 'Today' : selectedDate}
            </button>
            <button
              className="dl-chip"
              style={{ width: 34, height: 34, padding: 0, justifyContent: 'center' }}
              onClick={() => setSelectedDate((d) => shiftIso(d, 1))}
              title="Next day"
            >
              <ChevronRight size={15} />
            </button>
            <button className="dl-chip" onClick={() => openNewModal()}>
              <PenLine size={14} /> Write
            </button>
          </div>
        </div>
      </HeroBanner>

      {/* Compact Top Row: Three good things + Mood 30d */}
      <div className="dl-grid-2" style={{ gridTemplateColumns: '1fr 1.25fr' }}>
        <div className="dl-card" style={{ padding: 16 }}>
          <div className="dl-between" style={{ marginBottom: 10 }}>
            <div className="dl-row" style={{ gap: 9 }}>
              <div className="dl-ico" style={{ width: 32, height: 32, background: 'var(--dl-coral-soft)', color: 'var(--dl-coral)' }}>
                <Heart size={15} />
              </div>
              <div>
                <h2 style={{ fontSize: 22 }}>Three good things</h2>
                <div className="dl-muted" style={{ fontSize: 11.5 }}>{selectedDate}</div>
              </div>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              style={{ width: 128, padding: '4px 7px', fontSize: 11.5 }}
            />
          </div>

          <div
            style={{
              background: 'var(--dl-surface-2)',
              border: '1px solid var(--dl-line)',
              borderRadius: 14,
              padding: '8px 12px',
            }}
          >
            <div className="dl-ruled-row" style={{ padding: '6px 0' }}>
              <span style={{ color: 'var(--dl-coral)', fontWeight: 700, fontSize: 12 }}>1</span>
              <input
                value={g1}
                onChange={(e) => setG1(e.target.value)}
                placeholder="Something that made you smile…"
                style={{ fontSize: 13 }}
              />
            </div>
            <div className="dl-ruled-row" style={{ padding: '6px 0' }}>
              <span style={{ color: 'var(--dl-coral)', fontWeight: 700, fontSize: 12 }}>2</span>
              <input
                value={g2}
                onChange={(e) => setG2(e.target.value)}
                placeholder="Someone you're glad for…"
                style={{ fontSize: 13 }}
              />
            </div>
            <div className="dl-ruled-row" style={{ padding: '6px 0', borderBottom: 0 }}>
              <span style={{ color: 'var(--dl-coral)', fontWeight: 700, fontSize: 12 }}>3</span>
              <input
                value={g3}
                onChange={(e) => setG3(e.target.value)}
                placeholder="A small win…"
                style={{ fontSize: 13 }}
              />
            </div>
          </div>

          <div className="dl-between" style={{ marginTop: 10, flexWrap: 'wrap', gap: 6 }}>
            <div className="dl-row" style={{ gap: 4 }}>
              {MOOD_LIST.map((m, idx) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setMood(idx + 1)}
                  style={{
                    border: '1px solid var(--dl-line)',
                    background:
                      state.moods30[state.moods30.length - 1] === idx + 1
                        ? `${m.color}33`
                        : 'transparent',
                    color:
                      state.moods30[state.moods30.length - 1] === idx + 1
                        ? m.color
                        : 'var(--dl-ink-3)',
                    borderRadius: 999,
                    padding: '3px 7px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <button
              className="dl-btn"
              style={{
                background: 'var(--dl-coral-soft)',
                color: 'var(--dl-coral)',
                borderColor: 'transparent',
                borderRadius: 999,
                padding: '5px 11px',
                fontSize: 12,
              }}
              onClick={() => saveGratitude([g1, g2, g3], selectedDate)}
            >
              <Heart size={12} /> Keep
            </button>
          </div>
        </div>

        {/* Compact Mood Chart */}
        <div className="dl-card" style={{ padding: 16 }}>
          <div className="dl-between" style={{ alignItems: 'center', marginBottom: 8 }}>
            <div className="dl-row" style={{ gap: 9 }}>
              <div className="dl-ico" style={{ width: 32, height: 32, background: 'var(--dl-primary-soft)', color: 'var(--dl-primary-2)' }}>
                <TrendingUp size={15} />
              </div>
              <div>
                <h2 style={{ fontSize: 22 }}>Mood, 30 days</h2>
                <div className="dl-muted" style={{ fontSize: 11.5 }}>
                  {hoverIdx !== null && state.moods30[hoverIdx]
                    ? `Day ${hoverIdx + 1}: ${MOOD_LIST[(state.moods30[hoverIdx] || 3) - 1]?.label}`
                    : `Avg ${avgMood} · ${goodDays} good days`}
                </div>
              </div>
            </div>
            <div className="dl-row" style={{ gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#3b9eff' }}>Avg {avgMood}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#22b883' }}>{goodDays} good</span>
            </div>
          </div>

          <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: '100%', height: 125 }}>
            <defs>
              <linearGradient id="moodArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[1, 2, 3, 4].map((row) => (
              <line
                key={row}
                x1="14"
                x2={chartW - 14}
                y1={(row / 5) * chartH}
                y2={(row / 5) * chartH}
                stroke="var(--dl-line)"
                strokeDasharray="3 4"
              />
            ))}
            {areaPoints && <polygon points={areaPoints} fill="url(#moodArea)" />}
            {polyPoints && (
              <polyline
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="2.3"
                strokeLinejoin="round"
                points={polyPoints}
              />
            )}
            {pts.map((p) => {
              const dotCol =
                p.m >= 5
                  ? '#22c55e'
                  : p.m === 4
                  ? '#3b9eff'
                  : p.m === 3
                  ? '#f5b52e'
                  : '#ef5a6f';
              return (
                <circle
                  key={p.i}
                  cx={p.x}
                  cy={p.y}
                  r={hoverIdx === p.i ? 5.5 : 3.5}
                  fill={dotCol}
                  stroke="#fff"
                  strokeWidth="1.4"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoverIdx(p.i)}
                  onMouseLeave={() => setHoverIdx(null)}
                />
              );
            })}
          </svg>
          <div className="dl-between dl-muted" style={{ fontSize: 10.5, padding: '0 6px' }}>
            <span>30d ago</span>
            <span>2w ago</span>
            <span>1w ago</span>
            <span>Today</span>
          </div>
        </div>
      </div>

      {/* Compact Diary Entries Grouped by Date */}
      <div className="dl-card dl-card-gap" style={{ padding: 16 }}>
        <div className="dl-between" style={{ marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
          <div className="dl-row" style={{ gap: 9 }}>
            <div className="dl-ico" style={{ width: 32, height: 32, background: 'var(--dl-coral-soft)', color: 'var(--dl-coral)' }}>
              <PenLine size={15} />
            </div>
            <div>
              <h2 style={{ fontSize: 22 }}>Diary</h2>
              <div className="dl-muted" style={{ fontSize: 12 }}>
                {sortedDates.length} {sortedDates.length === 1 ? 'day' : 'days'} · {filteredEntries.length} entries · {totalWords} words
              </div>
            </div>
          </div>

          <div className="dl-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 210 }}>
              <Search size={13} className="dl-muted" style={{ position: 'absolute', left: 10, top: 10 }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search diary…"
                style={{ padding: '6px 10px 6px 30px', fontSize: 12.5, width: '100%' }}
              />
            </div>
            <button className="dl-btn primary" style={{ padding: '7px 13px', fontSize: 12.5 }} onClick={() => openNewModal()}>
              <PenLine size={13} /> New entry
            </button>
          </div>
        </div>

        {/* Prompts & Tags compact bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {PROMPTS.map((pr) => (
            <button
              key={pr}
              className="dl-btn"
              style={{ borderRadius: 999, fontSize: 11.5, padding: '4px 10px' }}
              onClick={() => openNewModal(pr)}
            >
              <Sparkles size={11} style={{ color: 'var(--dl-primary-2)' }} /> {pr}
            </button>
          ))}
          {allTags.map((tag) => {
            const active = activeTag === tag;
            return (
              <button
                key={tag}
                className={`dl-btn ${active ? 'primary' : ''}`}
                style={{ padding: '4px 9px', fontSize: 11.5, borderRadius: 999 }}
                onClick={() => setActiveTag(active ? null : tag)}
              >
                #{tag}
              </button>
            );
          })}
        </div>

        {sortedDates.length === 0 ? (
          <div className="dl-muted" style={{ fontSize: 13, padding: '14px 0' }}>
            Your diary is empty. Click <strong>New entry</strong> or pick a prompt above to write your first page.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {sortedDates.map((dateKey) => {
              const dayEntries = groupedByDate[dateKey];
              return (
                <div
                  key={dateKey}
                  style={{
                    background: 'var(--dl-surface-2)',
                    border: '1px solid var(--dl-line)',
                    borderRadius: 16,
                    padding: '12px 15px',
                  }}
                >
                  {/* Diary Day Header */}
                  <div
                    className="dl-between"
                    style={{
                      paddingBottom: 8,
                      marginBottom: 8,
                      borderBottom: '1px dashed var(--dl-line-2)',
                    }}
                  >
                    <div className="dl-row" style={{ gap: 8 }}>
                      <span
                        className="dl-display"
                        style={{ fontSize: 20, fontWeight: 400, color: 'var(--dl-ink)' }}
                      >
                        {formatDiaryDate(dateKey)}
                      </span>
                      <span
                        className="dl-muted"
                        style={{
                          fontSize: 11,
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: 'var(--dl-surface)',
                          border: '1px solid var(--dl-line)',
                        }}
                      >
                        {dayEntries.length} {dayEntries.length === 1 ? 'note' : 'notes'}
                      </span>
                    </div>
                    <button
                      className="dl-btn"
                      style={{ padding: '4px 10px', fontSize: 11.5, borderRadius: 999 }}
                      onClick={() => openNewModal('', dateKey)}
                      title="Append another entry to this same date"
                    >
                      <Plus size={12} /> Add to day
                    </button>
                  </div>

                  {/* Entries appended under this date */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {dayEntries.map((e, idx) => (
                      <div
                        key={e.id}
                        onClick={() => openEditModal(e)}
                        style={{
                          paddingTop: idx > 0 ? 8 : 0,
                          borderTop: idx > 0 ? '1px solid var(--dl-line)' : 'none',
                          borderLeft: `3px solid ${e.c}`,
                          paddingLeft: 10,
                          cursor: 'pointer',
                        }}
                      >
                        <div className="dl-between" style={{ gap: 8 }}>
                          <strong style={{ fontSize: 14 }}>{e.title}</strong>
                          <span style={{ fontSize: 11.5, fontWeight: 600, color: e.c }}>
                            {e.mood}
                          </span>
                        </div>
                        <p
                          style={{
                            margin: '3px 0 4px',
                            color: 'var(--dl-ink-2)',
                            fontSize: 13,
                            lineHeight: 1.4,
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {e.body}
                        </p>
                        {e.tags.length > 0 && (
                          <div style={{ fontSize: 11 }}>
                            {e.tags.map((t) => (
                              <span key={t} className="dl-muted" style={{ marginRight: 7 }}>
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Write / Edit Entry Modal */}
      {modalOpen && (
        <div className="dl-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="dl-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dl-between" style={{ marginBottom: 12 }}>
              <h2 className="dl-display" style={{ fontSize: 28, margin: 0 }}>
                {editingId ? 'Edit diary entry' : 'New diary entry'}
              </h2>
              <button className="dl-rail-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTitle.trim() || !newBody.trim()) return;
                const payload = {
                  title: newTitle.trim(),
                  body: newBody.trim(),
                  date: newDate || todayIso(),
                  mood: newMood,
                  tags: newTags
                    .split(/[,\s#]+/)
                    .map((t) => t.trim())
                    .filter(Boolean),
                  c: newColor,
                };
                if (editingId) {
                  updateJournalEntry(editingId, payload);
                } else {
                  addJournalEntry(payload);
                }
                setModalOpen(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 11 }}
            >
              <input
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Entry headline…"
              />
              <textarea
                rows={4}
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="Write freely about your day…"
              />
              <div className="dl-grid-2" style={{ marginTop: 0 }}>
                <div style={{ position: 'relative' }}>
                  <Calendar size={14} className="dl-muted" style={{ position: 'absolute', left: 11, top: 13 }} />
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    style={{ paddingLeft: 32, width: '100%' }}
                  />
                </div>
                <select
                  value={newMood}
                  onChange={(e) => setNewMood(e.target.value as JournalEntry['mood'])}
                >
                  {MOOD_LIST.map((m) => (
                    <option key={m.label} value={m.label}>{m.label}</option>
                  ))}
                </select>
              </div>
              <input
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="Tags (comma separated, e.g., work, win)"
              />
              <div className="dl-row" style={{ gap: 7 }}>
                {['#3b9eff', '#22c55e', '#8b5cf6', '#ec4899', '#f59e0b', '#ef5a6f'].map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setNewColor(c)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: c,
                      border: newColor === c ? '2px solid #fff' : '2px solid transparent',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
              <div className="dl-between" style={{ marginTop: 4 }}>
                {editingId ? (
                  <button
                    type="button"
                    className="dl-btn danger"
                    onClick={() => {
                      deleteJournalEntry(editingId);
                      setModalOpen(false);
                    }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                ) : (
                  <span />
                )}
                <button type="submit" className="dl-btn primary">
                  {editingId ? 'Save changes' : 'Save to diary'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
