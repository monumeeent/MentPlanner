import React, { useState } from 'react';
import { Cake, Check, Gift, Repeat, Users } from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';

export const FamilyView: React.FC = () => {
  const { state, passChore, toggleGiftIdea } = usePlanner();
  const [litCake, setLitCake] = useState<number | null>(1);

  return (
    <div>
      <HeroBanner scene="family">
        <div className="dl-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1>Family</h1>
            <p className="dl-hero-sub">Ana's birthday is in 5 days</p>
          </div>
          <div className="dl-row" style={{ gap: 8 }}>
            {state.family.map((m) => (
              <div
                key={m.id}
                title={`${m.name} (${m.role})`}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: m.color,
                  color: '#fff',
                  fontWeight: 700,
                  display: 'grid',
                  placeItems: 'center',
                  border: '2px solid rgba(255,255,255,0.65)',
                }}
              >
                {m.name[0]}
              </div>
            ))}
          </div>
        </div>
      </HeroBanner>

      <div className="dl-grid-2">
        {/* The family + Whose turn */}
        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-coral-soft)', color: 'var(--dl-coral)' }}>
              <Users size={18} />
            </div>
            <div>
              <h2>The family</h2>
              <div className="dl-sub">4 people · shared chores and plans</div>
            </div>
          </div>

          <div className="dl-grid-2" style={{ marginTop: 0, marginBottom: 18 }}>
            {state.family.map((m) => (
              <div
                key={m.id}
                style={{
                  background: 'var(--dl-surface-2)',
                  border: '1px solid var(--dl-line)',
                  borderRadius: 16,
                  padding: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: m.color,
                    color: '#fff',
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {m.name[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{m.name}</div>
                  <div className="dl-muted" style={{ fontSize: 12 }}>
                    {m.role} · {m.upCount} up · {m.todoCount} to do
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>
            WHOSE TURN
          </div>
          {state.chores.map((c) => {
            const who = state.family[c.whoIdx % state.family.length];
            return (
              <div
                key={c.id}
                className="dl-between"
                style={{ padding: '10px 0', borderBottom: '1px solid var(--dl-line)' }}
              >
                <div className="dl-row">
                  <span className="dl-dot" style={{ background: who.color, width: 9, height: 9 }} />
                  <div>
                    <strong style={{ fontSize: 13.5 }}>{c.name}</strong>
                    <div className="dl-muted" style={{ fontSize: 12 }}>{who.name}'s turn</div>
                  </div>
                </div>
                <button className="dl-btn" onClick={() => passChore(c.id)}>
                  <Repeat size={13} /> Pass
                </button>
              </div>
            );
          })}
        </div>

        {/* Birthdays + Gift Ideas */}
        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-amber-soft)', color: 'var(--dl-amber)' }}>
              <Cake size={18} />
            </div>
            <div>
              <h2>Birthdays</h2>
              <div className="dl-sub">Hover a cake to light it. Tap to count the sleeps.</div>
            </div>
          </div>

          <div className="dl-grid-3" style={{ marginTop: 0, marginBottom: 18 }}>
            {state.birthdays.map((b) => {
              const lit = litCake === b.id;
              return (
                <div
                  key={b.id}
                  onMouseEnter={() => setLitCake(b.id)}
                  onClick={() => setLitCake(b.id)}
                  style={{
                    background: lit ? 'var(--p-rose)' : 'var(--dl-surface-2)',
                    border: `1px solid ${lit ? b.color : 'var(--dl-line)'}`,
                    borderRadius: 16,
                    padding: 14,
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: '0.15s',
                  }}
                >
                  <div style={{ fontSize: 28 }}>{lit ? '🕯️🎂' : '🎂'}</div>
                  <div style={{ fontWeight: 700, marginTop: 6 }}>{b.name}</div>
                  <div className="dl-muted" style={{ fontSize: 12 }}>
                    {b.dateLabel} · turns {b.turns}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: b.color, marginTop: 4 }}>
                    {b.daysLeft} days
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dl-between" style={{ marginBottom: 10 }}>
            <div className="dl-row">
              <Gift size={16} style={{ color: 'var(--dl-coral)' }} />
              <strong>Gift ideas for Ana</strong>
            </div>
            <span className="dl-muted" style={{ fontSize: 12 }}>
              {state.giftIdeas.filter((g) => g.done).length}/{state.giftIdeas.length} · 5d
            </span>
          </div>

          {state.giftIdeas.map((g) => (
            <div
              key={g.id}
              className="dl-row"
              style={{ padding: '9px 0', borderBottom: '1px solid var(--dl-line)', cursor: 'pointer' }}
              onClick={() => toggleGiftIdea(g.id)}
            >
              <button className={`dl-check ${g.done ? 'on' : ''}`}>
                {g.done && <Check size={12} strokeWidth={3} />}
              </button>
              <span
                style={{
                  fontSize: 13.5,
                  textDecoration: g.done ? 'line-through' : 'none',
                  color: g.done ? 'var(--dl-ink-3)' : 'var(--dl-ink)',
                }}
              >
                {g.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
