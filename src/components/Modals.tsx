import React, { useState } from 'react';
import {
  Check,
  Clock,
  Lock,
  MapPin,
  Minus,
  Moon,
  Plus,
  Search,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import type { QuickCategory } from '../utils/parser';
import { fmtHour } from '../utils/parser';
import type { RouteId } from '../types/planner';

const QUICK_CATS: QuickCategory[] = [
  'Auto',
  'Task',
  'Event',
  'Habit',
  'Expense',
  'Note',
  'Health',
  'Reading',
  'Goal',
  'Mood',
];

const TRY_CHIPS = [
  'Coffee $4.50',
  'Call dentist tomorrow',
  'Read 15 pages',
  'Drink a glass of water',
  'Reply to Leo',
  'Buy train tickets $28',
  'Ask Priya about Goa cafés',
  'Stretch 10m',
];

export const GlobalModals: React.FC = () => {
  const {
    state,
    quickAddOpen,
    setQuickAddOpen,
    submitQuickAdd,
    commandBarOpen,
    setCommandBarOpen,
    navigate,
    closeDayOpen,
    setCloseDayOpen,
    editingBlockId,
    setEditingBlockId,
    updateBlock,
    deleteBlock,
    showToast,
  } = usePlanner();

  const [quickText, setQuickText] = useState('');
  const [quickCat, setQuickCat] = useState<QuickCategory>('Auto');
  const [cmdQuery, setCmdQuery] = useState('');
  const [newCheckItem, setNewCheckItem] = useState('');

  const editingBlock = state.blocks.find((b) => b.id === editingBlockId) || null;

  const navTargets: { id: RouteId; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'garden', label: 'Garden' },
    { id: 'yoga', label: 'Yoga' },
    { id: 'athlete', label: 'Athlete' },
    { id: 'student', label: 'Student' },
    { id: 'travel', label: 'Traveller' },
    { id: 'plans', label: 'Plans' },
    { id: 'health', label: 'Health' },
    { id: 'money', label: 'Money' },
    { id: 'family', label: 'Family' },
    { id: 'library', label: 'Library' },
    { id: 'journal', label: 'Journal' },
    { id: 'account', label: 'Account' },
  ];

  const filteredNav = navTargets.filter((n) =>
    n.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  const tasksDone = state.tasks.filter((t) => t.done).length;
  const habitsDone = state.habits.filter((h) => h.week[3]).length;
  const spentToday = state.expenses.reduce((s, e) => s + e.a, 0);
  const gratCount = state.gratitude.filter((g) => g.trim()).length;

  return (
    <>
      {/* Quick Add Modal */}
      {quickAddOpen && (
        <div className="dl-modal-backdrop" onClick={() => setQuickAddOpen(false)}>
          <div className="dl-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dl-between" style={{ marginBottom: 12 }}>
              <div>
                <h2 className="dl-display" style={{ fontSize: 30, margin: 0 }}>
                  Quick add
                </h2>
                <div className="dl-muted" style={{ fontSize: 12.5 }}>
                  Press N on any page to open this · Esc to close
                </div>
              </div>
              <button
                className="dl-rail-btn"
                onClick={() => setQuickAddOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
              {QUICK_CATS.map((c) => (
                <button
                  key={c}
                  className={`dl-btn ${quickCat === c ? 'primary' : ''}`}
                  style={{ padding: '5px 11px', fontSize: 12, borderRadius: 999 }}
                  onClick={() => setQuickCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!quickText.trim()) return;
                submitQuickAdd(quickText, quickCat);
                setQuickText('');
                setQuickAddOpen(false);
              }}
              style={{ display: 'flex', gap: 8 }}
            >
              <input
                autoFocus
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Coffee $4.50, Call dentist, Read 15 pages…"
                style={{ flex: 1 }}
              />
              <button type="submit" className="dl-btn primary">
                Add
              </button>
            </form>

            <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', margin: '16px 0 8px' }}>
              TRY ONE
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {TRY_CHIPS.map((chip) => (
                <button
                  key={chip}
                  className="dl-btn"
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => {
                    submitQuickAdd(chip, 'Auto');
                    setQuickAddOpen(false);
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Command Bar Modal */}
      {commandBarOpen && (
        <div className="dl-modal-backdrop" onClick={() => setCommandBarOpen(false)}>
          <div className="dl-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dl-row" style={{ marginBottom: 14 }}>
              <Search size={18} className="dl-muted" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Go to a page or type a task to add…"
                style={{ flex: 1, border: 0, background: 'transparent', padding: '6px 0' }}
              />
              <span className="dl-muted" style={{ fontSize: 11 }}>ESC</span>
            </div>

            {cmdQuery.trim() && (
              <div style={{ marginBottom: 12 }}>
                <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', marginBottom: 6 }}>
                  DO
                </div>
                <button
                  className="dl-sug"
                  onClick={() => {
                    submitQuickAdd(cmdQuery, 'Task');
                    setCmdQuery('');
                    setCommandBarOpen(false);
                  }}
                >
                  <span>Add task “{cmdQuery.trim()}”</span>
                </button>
              </div>
            )}

            <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', marginBottom: 8 }}>
              GO TO
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {filteredNav.map((n) => (
                <button
                  key={n.id}
                  className="dl-btn"
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => {
                    navigate(n.id);
                    setCommandBarOpen(false);
                    setCmdQuery('');
                  }}
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Close the Day Modal */}
      {closeDayOpen && (
        <div className="dl-modal-backdrop" onClick={() => setCloseDayOpen(false)}>
          <div
            className="dl-modal-card"
            style={{
              width: 'min(620px, 95vw)',
              background: 'linear-gradient(180deg, #161c38 0%, #0f1529 100%)',
              color: '#fff',
              borderColor: '#2d3760',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dl-between" style={{ marginBottom: 14 }}>
              <div>
                <div className="dl-muted" style={{ fontSize: 12, color: '#9aa5ce' }}>
                  Closing the day
                </div>
                <h2 className="dl-display" style={{ fontSize: 38, margin: 0, color: '#fff' }}>
                  Rest well, {state.name.split(' ')[0]}.
                </h2>
              </div>
              <button
                className="dl-rail-btn"
                style={{ color: '#fff' }}
                onClick={() => setCloseDayOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: 20,
                padding: 18,
                transform: 'rotate(-0.6deg)',
                margin: '8px 0 18px',
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  letterSpacing: '0.12em',
                  color: '#a9b5df',
                  marginBottom: 12,
                  fontWeight: 700,
                }}
              >
                POSTCARD FROM TODAY
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {[
                  ['Tasks ticked', `${tasksDone}/${state.tasks.length}`],
                  ['Habits', `${habitsDone}/${state.habits.length}`],
                  ['Focus sessions', `${state.sessions}/${state.sessionGoal}`],
                  ['Blocks done', `${state.blocks.filter((b) => b.done).length}/${state.blocks.length}`],
                  ['Water', `${state.water}/${state.waterGoal} glasses`],
                  ['Steps', `${state.steps}/${state.stepGoal}`],
                  ['Pages read', `${state.book.p}`],
                  ['Spent ($)', `${spentToday.toFixed(0)}`],
                  ['Grateful for', `${gratCount}/3`],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    style={{
                      background: 'rgba(14, 21, 48, 0.55)',
                      borderRadius: 12,
                      padding: '10px 12px',
                    }}
                  >
                    <div style={{ fontSize: 11, color: '#9aa5ce' }}>{label}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dl-between">
              <span style={{ fontSize: 13, color: '#9aa5ce' }}>
                Tomorrow starts fresh at {fmtHour(state.planFrom)}.
              </span>
              <button
                className="dl-btn primary"
                onClick={() => {
                  setCloseDayOpen(false);
                  showToast('Good night! Today has been closed.');
                }}
              >
                <Moon size={15} /> Good night
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Block Editor Slide-Over Drawer (matching Reference Image 4) */}
      {editingBlock && (
        <div className="dl-drawer-backdrop" onClick={() => setEditingBlockId(null)}>
          <div className="dl-drawer" onClick={(e) => e.stopPropagation()}>
            {/* Colored Gradient Header */}
            <div
              style={{
                background: `linear-gradient(135deg, ${editingBlock.c} 0%, ${editingBlock.c}cc 100%)`,
                color: '#fff',
                padding: '20px 24px 18px',
                position: 'relative',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  right: -28,
                  top: -28,
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.14)',
                  pointerEvents: 'none',
                }}
              />
              <div className="dl-between" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, letterSpacing: '0.1em', fontWeight: 700, opacity: 0.9 }}>
                    {editingBlock.s < 12 ? 'MORNING' : editingBlock.s < 18 ? 'AFTERNOON' : 'EVENING'}
                  </div>
                  <input
                    value={editingBlock.t}
                    onChange={(e) => updateBlock(editingBlock.id, { t: e.target.value })}
                    style={{
                      fontFamily: 'var(--font-dl-display)',
                      fontSize: 32,
                      color: '#fff',
                      background: 'transparent',
                      border: 0,
                      padding: '4px 0 2px',
                      width: '100%',
                    }}
                  />
                  <div className="dl-row" style={{ gap: 6, fontSize: 13, opacity: 0.92 }}>
                    <Clock size={14} />
                    <span>
                      {fmtHour(editingBlock.s)}–{fmtHour(editingBlock.s + editingBlock.d)} ·{' '}
                      {Math.round(editingBlock.d * 60)}m
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setEditingBlockId(null)}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    border: 0,
                    background: 'rgba(14, 21, 48, 0.28)',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div
              style={{
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                flex: 1,
                overflowY: 'auto',
                minHeight: 0,
              }}
            >
              {/* STARTS / ENDS */}
              <div className="dl-grid-2" style={{ marginTop: 0 }}>
                <div
                  style={{
                    background: 'var(--dl-surface-2)',
                    border: '1px solid var(--dl-line)',
                    borderRadius: 16,
                    padding: '12px 14px',
                  }}
                >
                  <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>
                    STARTS
                  </div>
                  <div className="dl-between">
                    <button
                      className="dl-rail-btn"
                      style={{ width: 32, height: 32, border: '1px solid var(--dl-line)', borderRadius: '50%' }}
                      onClick={() => updateBlock(editingBlock.id, { s: Math.max(6, editingBlock.s - 0.25) })}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="dl-display" style={{ fontSize: 26 }}>
                      {fmtHour(editingBlock.s)}
                    </span>
                    <button
                      className="dl-rail-btn"
                      style={{ width: 32, height: 32, border: '1px solid var(--dl-line)', borderRadius: '50%' }}
                      onClick={() => updateBlock(editingBlock.id, { s: Math.min(23, editingBlock.s + 0.25) })}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    background: 'var(--dl-surface-2)',
                    border: '1px solid var(--dl-line)',
                    borderRadius: 16,
                    padding: '12px 14px',
                  }}
                >
                  <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>
                    ENDS
                  </div>
                  <div className="dl-between">
                    <button
                      className="dl-rail-btn"
                      style={{ width: 32, height: 32, border: '1px solid var(--dl-line)', borderRadius: '50%' }}
                      onClick={() =>
                        updateBlock(editingBlock.id, { d: Math.max(0.25, editingBlock.d - 0.25) })
                      }
                    >
                      <Minus size={14} />
                    </button>
                    <span className="dl-display" style={{ fontSize: 26 }}>
                      {fmtHour(editingBlock.s + editingBlock.d)}
                    </span>
                    <button
                      className="dl-rail-btn"
                      style={{ width: 32, height: 32, border: '1px solid var(--dl-line)', borderRadius: '50%' }}
                      onClick={() =>
                        updateBlock(editingBlock.id, { d: Math.min(6, editingBlock.d + 0.25) })
                      }
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Can move toggle */}
              <button
                onClick={() => updateBlock(editingBlock.id, { fixed: !editingBlock.fixed })}
                style={{
                  background: 'var(--dl-surface-2)',
                  border: '1px solid var(--dl-line)',
                  borderRadius: 16,
                  padding: '13px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  textAlign: 'left',
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                {editingBlock.fixed ? (
                  <Lock size={17} style={{ color: 'var(--dl-coral)' }} />
                ) : (
                  <Unlock size={17} style={{ color: 'var(--dl-ink-2)' }} />
                )}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                    {editingBlock.fixed ? 'Fixed time' : 'Can move'}
                  </div>
                  <div className="dl-muted" style={{ fontSize: 12 }}>
                    {editingBlock.fixed
                      ? 'Fixed times stay where they are.'
                      : 'If you run late, this can slide.'}
                  </div>
                </div>
              </button>

              {/* WHERE */}
              <div>
                <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 6 }}>
                  WHERE
                </div>
                <div style={{ position: 'relative' }}>
                  <MapPin
                    size={15}
                    className="dl-muted"
                    style={{ position: 'absolute', left: 12, top: 12 }}
                  />
                  <input
                    value={editingBlock.where || ''}
                    onChange={(e) => updateBlock(editingBlock.id, { where: e.target.value })}
                    placeholder="Home, Outdoor, Tutor, Study…"
                    style={{ width: '100%', paddingLeft: 34 }}
                  />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {['Home', 'Outdoor', 'Tutor', 'Study'].map((loc) => (
                    <button
                      type="button"
                      key={loc}
                      className={`dl-btn ${editingBlock.where === loc ? 'primary' : ''}`}
                      style={{ padding: '4px 11px', fontSize: 12, borderRadius: 999 }}
                      onClick={() => updateBlock(editingBlock.id, { where: loc })}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>

              {/* NOTES */}
              <div>
                <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 6 }}>
                  NOTES
                </div>
                <textarea
                  rows={3}
                  value={editingBlock.notes || ''}
                  onChange={(e) => updateBlock(editingBlock.id, { notes: e.target.value })}
                  placeholder="Add notes for this block…"
                  style={{ width: '100%' }}
                />
              </div>

              {/* CHECKLIST */}
              <div>
                <div
                  className="dl-between dl-muted"
                  style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}
                >
                  <span>CHECKLIST</span>
                  <span>
                    {editingBlock.checklist?.filter((c) => c.done).length || 0}/
                    {editingBlock.checklist?.length || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
                  {(editingBlock.checklist || []).map((item) => (
                    <div
                      key={item.id}
                      className="dl-row"
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        updateBlock(editingBlock.id, {
                          checklist: (editingBlock.checklist || []).map((c) =>
                            c.id === item.id ? { ...c, done: !c.done } : c
                          ),
                        })
                      }
                    >
                      <button className={`dl-check ${item.done ? 'on' : ''}`}>
                        {item.done && <Check size={12} strokeWidth={3} />}
                      </button>
                      <span
                        style={{
                          fontSize: 13,
                          textDecoration: item.done ? 'line-through' : 'none',
                          color: item.done ? 'var(--dl-ink-3)' : 'var(--dl-ink)',
                        }}
                      >
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
                <form
                  className="dl-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCheckItem.trim()) return;
                    updateBlock(editingBlock.id, {
                      checklist: [
                        ...(editingBlock.checklist || []),
                        { id: Date.now(), text: newCheckItem.trim(), done: false },
                      ],
                    });
                    setNewCheckItem('');
                  }}
                >
                  <input
                    value={newCheckItem}
                    onChange={(e) => setNewCheckItem(e.target.value)}
                    placeholder="Add checklist step…"
                    style={{ flex: 1, padding: '8px 11px', fontSize: 13 }}
                  />
                  <button type="submit" className="dl-btn">Add</button>
                </form>
              </div>

              {/* Colour */}
              <div>
                <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>
                  COLOUR
                </div>
                <div className="dl-row">
                  {['#3b6cf6', '#22c55e', '#8b5cf6', '#ec4899', '#f59e0b', '#3b9eff'].map((col) => (
                    <button
                      key={col}
                      onClick={() => updateBlock(editingBlock.id, { c: col })}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        background: col,
                        border: editingBlock.c === col ? '2px solid #fff' : '2px solid transparent',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="dl-between" style={{ marginTop: 'auto', paddingTop: 10 }}>
                <button
                  className="dl-btn danger"
                  onClick={() => {
                    deleteBlock(editingBlock.id);
                    setEditingBlockId(null);
                  }}
                >
                  <Trash2 size={14} /> Delete block
                </button>
                <button
                  className="dl-btn mint"
                  onClick={() => {
                    updateBlock(editingBlock.id, { done: !editingBlock.done });
                    setEditingBlockId(null);
                  }}
                >
                  <Check size={14} /> {editingBlock.done ? 'Reopen' : 'Mark done'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
