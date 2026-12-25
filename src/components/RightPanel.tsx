import React, { useState } from 'react';
import {
  ArrowUp,
  Clock,
  CreditCard,
  Mic,
  NotebookPen,
  PanelRightClose,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Wand2,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';

export const RightPanel: React.FC = () => {
  const {
    state,
    asideOpen,
    setAsideOpen,
    asideTab,
    setAsideTab,
    messages,
    sendAssistant,
    clearAssistant,
    addNote,
    deleteNote,
    showToast,
  } = usePlanner();

  const [prompt, setPrompt] = useState('');
  const [noteInput, setNoteInput] = useState('');

  if (!asideOpen) {
    return (
      <button className="dl-assist-pill" onClick={() => setAsideOpen(true)}>
        <Sparkles size={16} /> Assistant
      </button>
    );
  }

  const firstName = state.name.split(' ')[0];
  const pendingCount = state.tasks.filter((t) => !t.done).length;
  const topTask = state.tasks.find((t) => !t.done && t.top) || state.tasks.find((t) => !t.done);
  const spentToday = state.expenses.reduce((s, e) => s + e.a, 0);
  const habitsDone = state.habits.filter((h) => h.week[3]).length;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    sendAssistant(prompt);
    setPrompt('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addNote(noteInput);
    setNoteInput('');
  };

  return (
    <aside className="dl-aside dl-aside-desktop">
      {/* Header tabs & collapse */}
      <div className="dl-between" style={{ marginBottom: 10 }}>
        <div className="dl-tabs" style={{ padding: 3 }}>
          <button
            className={asideTab === 'assistant' ? 'on' : ''}
            onClick={() => setAsideTab('assistant')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px' }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: 'linear-gradient(135deg,#8fb0ff,#c55cf5)',
              }}
            />
            Assistant
          </button>
          <button
            className={asideTab === 'notes' ? 'on' : ''}
            onClick={() => setAsideTab('notes')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px' }}
          >
            <NotebookPen size={14} /> Notes
          </button>
        </div>

        <div className="dl-row" style={{ gap: 4 }}>
          {asideTab === 'assistant' && messages.length > 0 && (
            <button
              className="dl-rail-btn"
              style={{ width: 32, height: 32 }}
              onClick={clearAssistant}
              title="New chat"
            >
              <RotateCcw size={15} />
            </button>
          )}
          <button
            className="dl-rail-btn"
            style={{ width: 32, height: 32 }}
            onClick={() => setAsideOpen(false)}
            title="Close panel"
          >
            <PanelRightClose size={16} />
          </button>
        </div>
      </div>

      {asideTab === 'assistant' ? (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: 2 }}>
            {messages.length === 0 ? (
              <>
                <div className="dl-orb" />
                <h2
                  className="dl-display"
                  style={{ fontSize: 36, lineHeight: 1.05, margin: '0 0 6px' }}
                >
                  Evening, {firstName}.
                </h2>
                <p className="dl-muted" style={{ margin: '0 0 18px', fontSize: 13.5 }}>
                  {state.blocks.length > 0
                    ? `${state.blocks.length} time blocks planned today.`
                    : 'Clean slate — ask me to plan your day.'}
                </p>

                <button
                  className="dl-sug"
                  onClick={() => sendAssistant('Plan my day')}
                >
                  <div
                    className="dl-ico"
                    style={{ background: 'linear-gradient(135deg,#6f64ff,#b85cff)', color: '#fff' }}
                  >
                    <Wand2 size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>Plan my day</div>
                    <div className="dl-muted" style={{ fontSize: 12 }}>
                      {pendingCount} tasks need a time
                    </div>
                  </div>
                </button>

                <button
                  className="dl-sug"
                  onClick={() => sendAssistant("I'm running 30 min late")}
                >
                  <div className="dl-ico" style={{ background: '#e5486a', color: '#fff' }}>
                    <Clock size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>I'm running 30 min late</div>
                    <div className="dl-muted" style={{ fontSize: 12 }}>
                      Shift movable blocks forward
                    </div>
                  </div>
                </button>

                <button
                  className="dl-sug"
                  onClick={() => sendAssistant('What should I do first?')}
                >
                  <div className="dl-ico" style={{ background: '#22b883', color: '#fff' }}>
                    <Star size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>What should I do first?</div>
                    <div className="dl-muted" style={{ fontSize: 12 }}>
                      {topTask ? topTask.t : 'All tasks done'}
                    </div>
                  </div>
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 6 }}>
                {messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                      maxWidth: '88%',
                      padding: '10px 13px',
                      borderRadius: 15,
                      fontSize: 13,
                      lineHeight: 1.45,
                      background: m.role === 'user' ? 'var(--dl-primary)' : 'var(--dl-surface-2)',
                      color: m.role === 'user' ? '#fff' : 'var(--dl-ink)',
                      border: m.role === 'bot' ? '1px solid var(--dl-line)' : 'none',
                    }}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
            )}
          </div>

          <form className="dl-ask" onSubmit={handleSend}>
            <button
              type="button"
              className="dl-rail-btn"
              style={{ width: 30, height: 30 }}
              onClick={() => showToast('Voice input ready — type a command to test')}
              title="Speak"
            >
              <Mic size={16} />
            </button>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Move lunch to 2pm"
            />
            <button
              type="submit"
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                border: 0,
                background: 'var(--dl-primary-soft)',
                color: 'var(--dl-primary-2)',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
              }}
              title="Send"
            >
              <ArrowUp size={16} />
            </button>
          </form>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, gap: 14, overflowY: 'auto' }}>
          <div style={{ padding: '4px 2px' }}>
            <div className="dl-display" style={{ fontSize: 24 }}>Coming up next.</div>
            <div className="dl-muted" style={{ fontSize: 12.5 }}>
              Read + wind down at 21:00 · ${Math.max(0, state.budget - spentToday)} left today
            </div>
          </div>

          {/* Today so far */}
          <div
            style={{
              background: 'var(--dl-surface-2)',
              borderRadius: 16,
              padding: 12,
              border: '1px solid var(--dl-line)',
            }}
          >
            <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', marginBottom: 8 }}>
              TODAY SO FAR
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12.5 }}>
              <div><strong>{state.water}/{state.waterGoal}</strong> Water</div>
              <div><strong>{(state.steps / 1000).toFixed(1)}k</strong> Steps</div>
              <div><strong>{state.sessions}/{state.sessionGoal}</strong> Focus</div>
              <div><strong>{habitsDone}/{state.habits.length}</strong> Habits</div>
            </div>
          </div>

          {/* Notes List */}
          <div>
            <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', marginBottom: 8 }}>
              NOTES
            </div>
            {state.notes.map((n) => (
              <div
                key={n.id}
                className="dl-between"
                style={{
                  padding: '9px 11px',
                  borderRadius: 12,
                  background: 'var(--dl-surface-2)',
                  border: '1px solid var(--dl-line)',
                  marginBottom: 7,
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ fontSize: 12.5 }}>
                  <span className="dl-muted" style={{ fontSize: 11, marginRight: 6 }}>{n.time}</span>
                  {n.text}
                </div>
                <button
                  onClick={() => deleteNote(n.id)}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: 'var(--dl-ink-3)',
                    cursor: 'pointer',
                    padding: 2,
                  }}
                  title="Delete note"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>

          {/* Tomorrow preview */}
          <div>
            <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', marginBottom: 6 }}>
              TOMORROW
            </div>
            <div style={{ fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div><span className="dl-muted">07:00</span> Morning run</div>
              <div><span className="dl-muted">09:30</span> Send Goa packing list</div>
              <div><span className="dl-muted">18:00</span> Kiki's swim class</div>
            </div>
          </div>

          <form onSubmit={handleAddNote} style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
            <input
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Jot a note…"
              style={{ flex: 1, padding: '9px 12px', fontSize: 13 }}
            />
            <button type="submit" className="dl-btn primary" style={{ padding: '9px 13px' }}>
              Save
            </button>
          </form>
        </div>
      )}
    </aside>
  );
};
