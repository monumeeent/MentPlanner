import React, { useState } from 'react';
import { ArrowUpRight, Check, Mountain, Plus, Sparkles, X } from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';

export const PlansView: React.FC = () => {
  const {
    state,
    navigate,
    selectGoal,
    toggleGoalStep,
    addGoal,
    toggleTripItem,
    moveWeekChip,
    addWeekChip,
    markWeekReviewed,
  } = usePlanner();

  const [tab, setTab] = useState<'goals' | 'trips' | 'week' | 'review'>('goals');
  const [newGoalOpen, setNewGoalOpen] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalSub, setGoalSub] = useState('');
  const [planInput, setPlanInput] = useState('');
  const [planDayIdx, setPlanDayIdx] = useState(3);
  const [flippedTripId, setFlippedTripId] = useState<number | null>(null);
  const [dragChipId, setDragChipId] = useState<number | null>(null);

  const avgPct = state.goals.length
    ? Math.round(state.goals.reduce((s, g) => s + g.pct, 0) / state.goals.length)
    : 0;
  const selectedGoal = state.goals[state.goalSel] || state.goals[0] || null;

  const pinPositions = [
    { x: 24, y: 82 },
    { x: 44, y: 62 },
    { x: 64, y: 42 },
    { x: 82, y: 24 },
  ];

  const dayHeaders = ['Mon 21', 'Tue 22', 'Wed 23', 'Thu 24', 'Fri 25', 'Sat 26', 'Sun 27'];

  return (
    <div>
      <HeroBanner scene="plans">
        <div className="dl-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1>Plans</h1>
            <p className="dl-hero-sub">
              {state.trips[0]
                ? `${state.trips[0].name} in ${state.trips[0].daysAway} days`
                : `${state.goals.length} goals · ${state.trips.length} trips`}
            </p>
          </div>

          <div className="dl-hero-tabs">
            {(
              [
                ['goals', 'Goals'],
                ['trips', 'Trips'],
                ['week', 'This week'],
                ['review', 'Review'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                className={tab === id ? 'on' : ''}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </HeroBanner>

      {tab === 'goals' && (
        <>
          <div
            className="dl-grid-2"
            style={{ gridTemplateColumns: '1.35fr 1fr', alignItems: 'stretch' }}
          >
            {/* Mountain Trail Card */}
            <div className="dl-mtn">
              <svg viewBox="0 0 600 360" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
                <path d="M0 360 L0 260 L160 155 L280 220 L380 110 L495 190 L600 95 L600 360 Z" fill="#9fbbe0" opacity="0.65" />
                <path d="M0 360 L110 250 L250 300 L370 210 L485 270 L600 180 L600 360 Z" fill="#6aa26d" opacity="0.45" />
                <path
                  d="M35 338 C140 305, 195 260, 265 225 S390 165, 455 115 S535 60, 575 35"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="8"
                  strokeDasharray="10 8"
                  strokeLinecap="round"
                  opacity="0.9"
                />
              </svg>

              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 14,
                  background: 'rgba(14, 21, 48, 0.72)',
                  color: '#fff',
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 12.5,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Mountain size={14} /> {avgPct}% of the way up
              </div>

              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 16,
                  color: '#18202f',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                2027
              </div>

              {state.goals.slice(0, 4).map((g, i) => {
                const pos = pinPositions[i] || pinPositions[0];
                const isActive = i === state.goalSel;
                return (
                  <button
                    key={g.id}
                    className={`dl-pin ${isActive ? 'active' : ''}`}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    onClick={() => selectGoal(i)}
                  >
                    {g.pct}% · {g.n.replace('Run a ', '')}
                  </button>
                );
              })}
            </div>

            {/* Selected Goal Detail */}
            <div className="dl-card">
              <div className="dl-card-hd">
                <div className="dl-ico" style={{ background: 'var(--dl-mint-soft)', color: 'var(--dl-mint)' }}>
                  <Mountain size={18} />
                </div>
                <div>
                  <h2>Goals 2027</h2>
                  <div className="dl-sub">{state.goals.length} goals · tap a flag or a name</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                {state.goals.map((g, i) => (
                  <button
                    key={g.id}
                    className={`dl-btn ${i === state.goalSel ? 'primary' : ''}`}
                    style={{ borderRadius: 999, padding: '6px 12px', fontSize: 12.5 }}
                    onClick={() => selectGoal(i)}
                  >
                    {g.n.replace('Run a ', '')}
                  </button>
                ))}
                <button
                  className="dl-btn ghost"
                  style={{ borderRadius: 999, padding: '6px 12px', fontSize: 12.5, borderStyle: 'dashed' }}
                  onClick={() => setNewGoalOpen(true)}
                >
                  <Plus size={13} /> New goal
                </button>
              </div>

              {selectedGoal && (
                <>
                  <div className="dl-between">
                    <div>
                      <h3 className="dl-display" style={{ fontSize: 28, margin: 0 }}>
                        {selectedGoal.n}
                      </h3>
                      <div className="dl-muted" style={{ fontSize: 13 }}>{selectedGoal.sub}</div>
                    </div>
                    <strong style={{ fontSize: 15 }}>{selectedGoal.pct}%</strong>
                  </div>

                  <div className="dl-bar" style={{ margin: '12px 0 14px' }}>
                    <i style={{ width: `${selectedGoal.pct}%`, background: 'var(--dl-mint)' }} />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selectedGoal.steps.map((st) => (
                      <div
                        key={st.id}
                        className="dl-row"
                        style={{ cursor: 'pointer', padding: '4px 0' }}
                        onClick={() => toggleGoalStep(selectedGoal.id, st.id)}
                      >
                        <button className={`dl-check ${st.d ? 'on' : ''}`}>
                          {st.d && <Check size={13} strokeWidth={3} />}
                        </button>
                        <span
                          style={{
                            textDecoration: st.d ? 'line-through' : 'none',
                            color: st.d ? 'var(--dl-ink-3)' : 'var(--dl-ink)',
                            fontSize: 13.5,
                          }}
                        >
                          {st.t}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="dl-grid-2">
            <div className="dl-card">
              <h2>At a glance</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
                {state.goals.map((g, i) => (
                  <div key={g.id} onClick={() => selectGoal(i)} style={{ cursor: 'pointer' }}>
                    <div className="dl-between" style={{ fontSize: 13, marginBottom: 5 }}>
                      <strong>{g.n}</strong>
                      <span className="dl-muted">{g.pct}%</span>
                    </div>
                    <div className="dl-bar">
                      <i style={{ width: `${g.pct}%`, background: g.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dl-card">
              <h2>Milestones this year</h2>
              <div className="dl-sub">41 steps completed across your 2026–2027 goals</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 110, marginTop: 18 }}>
                {[3, 5, 4, 6, 3, 7, 5, 8].map((v, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${(v / 8) * 100}%`,
                      background: i === 7 ? 'var(--dl-primary)' : 'var(--dl-primary-soft)',
                      borderRadius: '8px 8px 4px 4px',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'trips' && (
        <div className="dl-grid-3">
          {state.trips.map((tr) => {
            const done = tr.items.filter((i) => i.d).length;
            const pct = Math.round((done / tr.items.length) * 100);
            const flipped = flippedTripId === tr.id;
            return (
              <div key={tr.id} className="dl-card">
                <div className="dl-between">
                  <div>
                    <div className="dl-muted" style={{ fontSize: 12 }}>{tr.place} · {tr.date}</div>
                    <h2 style={{ marginTop: 4 }}>{tr.name}</h2>
                  </div>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'var(--dl-coral-soft)',
                      color: 'var(--dl-coral)',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {tr.daysAway}d
                  </span>
                </div>

                <div className="dl-between" style={{ margin: '12px 0 6px', fontSize: 12.5 }}>
                  <span>{done} of {tr.items.length} ready</span>
                  <strong>{pct}%</strong>
                </div>
                <div className="dl-bar" style={{ marginBottom: 14 }}>
                  <i style={{ width: `${pct}%`, background: 'var(--dl-coral)' }} />
                </div>

                {!flipped ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {tr.items.map((it) => (
                      <div
                        key={it.id}
                        className="dl-row"
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleTripItem(tr.id, it.id)}
                      >
                        <button className={`dl-check ${it.d ? 'on' : ''}`}>
                          {it.d && <Check size={12} strokeWidth={3} />}
                        </button>
                        <span
                          style={{
                            fontSize: 13,
                            textDecoration: it.d ? 'line-through' : 'none',
                            color: it.d ? 'var(--dl-ink-3)' : 'var(--dl-ink)',
                          }}
                        >
                          {it.t}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="dl-muted" style={{ fontSize: 13, padding: '12px 0' }}>
                    Booking notes: Coastal cottage confirmed. Morning train departs 07:15.
                  </div>
                )}

                <button
                  className="dl-btn"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}
                  onClick={() => setFlippedTripId(flipped ? null : tr.id)}
                >
                  {flipped ? 'Show checklist' : 'Flip postcard'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'week' && (
        <div className="dl-card dl-card-gap">
          <div className="dl-between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <div>
              <h2>This week</h2>
              <div className="dl-sub">{state.weekChips.length} plans · drag a chip to another day</div>
            </div>
            <button className="dl-btn" onClick={() => navigate('calendar')}>
              Open this week in Calendar <ArrowUpRight size={14} />
            </button>
          </div>

          <form
            className="dl-row"
            style={{ marginBottom: 16 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!planInput.trim()) return;
              addWeekChip(planInput, planDayIdx);
              setPlanInput('');
            }}
          >
            <input
              value={planInput}
              onChange={(e) => setPlanInput(e.target.value)}
              placeholder="New plan…"
              style={{ flex: 1 }}
            />
            <select
              value={planDayIdx}
              onChange={(e) => setPlanDayIdx(Number(e.target.value))}
              style={{ width: 130 }}
            >
              {dayHeaders.map((d, idx) => (
                <option key={d} value={idx}>{d}</option>
              ))}
            </select>
            <button type="submit" className="dl-btn primary">Add plan</button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 10 }}>
            {dayHeaders.map((d, dayIdx) => {
              const chips = state.weekChips.filter((c) => c.dayIdx === dayIdx);
              return (
                <div
                  key={d}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragChipId !== null) {
                      moveWeekChip(dragChipId, dayIdx);
                      setDragChipId(null);
                    }
                  }}
                  style={{
                    background: 'var(--dl-surface-2)',
                    border: '1px solid var(--dl-line)',
                    borderRadius: 14,
                    padding: 10,
                    minHeight: 160,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 12.5,
                      marginBottom: 8,
                      color: dayIdx === 3 ? 'var(--dl-primary-2)' : 'var(--dl-ink)',
                    }}
                  >
                    {d}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {chips.map((c) => (
                      <div
                        key={c.id}
                        draggable
                        onDragStart={() => setDragChipId(c.id)}
                        style={{
                          background: 'var(--dl-surface)',
                          border: '1px solid var(--dl-line)',
                          borderLeft: `3px solid ${c.c}`,
                          borderRadius: 9,
                          padding: '6px 8px',
                          fontSize: 12,
                          cursor: 'grab',
                        }}
                      >
                        {c.t}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'review' && (
        <div className="dl-grid-2">
          <div className="dl-card">
            <h2>Weekly reviews</h2>
            <div className="dl-sub">
              {state.weekReviewed
                ? 'Week 52 reviewed · great momentum heading into 2027.'
                : "Week 52 isn't reviewed yet · takes about 3 minutes"}
            </div>
            <div style={{ marginTop: 18 }}>
              <button
                className="dl-btn primary"
                disabled={state.weekReviewed}
                onClick={markWeekReviewed}
              >
                <Sparkles size={15} />
                {state.weekReviewed ? 'Week 52 completed' : 'Start review'}
              </button>
            </div>
          </div>

          <div className="dl-card">
            <div className="dl-between">
              <h2>Week 50</h2>
              <span className="dl-muted" style={{ fontSize: 12.5 }}>7 Dec · Steady</span>
            </div>
            <div className="dl-grid-3" style={{ marginTop: 14 }}>
              <div style={{ background: 'var(--dl-surface-2)', padding: 12, borderRadius: 12 }}>
                <div className="dl-muted" style={{ fontSize: 11.5 }}>Tasks</div>
                <strong style={{ fontSize: 18 }}>18/22</strong>
              </div>
              <div style={{ background: 'var(--dl-surface-2)', padding: 12, borderRadius: 12 }}>
                <div className="dl-muted" style={{ fontSize: 11.5 }}>Focus</div>
                <strong style={{ fontSize: 18 }}>19.5h</strong>
              </div>
              <div style={{ background: 'var(--dl-surface-2)', padding: 12, borderRadius: 12 }}>
                <div className="dl-muted" style={{ fontSize: 11.5 }}>Habits</div>
                <strong style={{ fontSize: 18 }}>71%</strong>
              </div>
            </div>
            <div className="dl-muted" style={{ fontSize: 12.5, marginTop: 12 }}>
              Three wins: Pitch deck draft · Long run 16k · Book dentist
            </div>
          </div>
        </div>
      )}

      {/* New Goal Modal */}
      {newGoalOpen && (
        <div className="dl-modal-backdrop" onClick={() => setNewGoalOpen(false)}>
          <div className="dl-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dl-between" style={{ marginBottom: 12 }}>
              <h2 className="dl-display" style={{ fontSize: 28, margin: 0 }}>New goal</h2>
              <button className="dl-rail-btn" onClick={() => setNewGoalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!goalName.trim()) return;
                addGoal(goalName, goalSub);
                setGoalName('');
                setGoalSub('');
                setNewGoalOpen(false);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <input
                autoFocus
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="Goal title (e.g., Learn pottery)"
              />
              <input
                value={goalSub}
                onChange={(e) => setGoalSub(e.target.value)}
                placeholder="Why it matters…"
              />
              <button type="submit" className="dl-btn primary" style={{ justifyContent: 'center' }}>
                Create goal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
