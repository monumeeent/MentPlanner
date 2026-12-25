import React, { useEffect, useState } from 'react';
import { Check, Droplets, Dumbbell, Footprints, Moon, Undo2 } from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';

export const HealthView: React.FC = () => {
  const { state, addWater, undoWater, toggleGymSet } = usePlanner();
  const [restSec, setRestSec] = useState(0);
  const [hoverMuscle, setHoverMuscle] = useState<string | null>(null);

  useEffect(() => {
    if (restSec <= 0) return;
    const id = window.setInterval(() => setRestSec((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [restSec]);

  const totalSets = state.gym.reduce((s, ex) => s + ex.sets.length, 0);
  const doneSets = state.gym.reduce((s, ex) => s + ex.sets.filter(Boolean).length, 0);
  const overallPct = Math.round(
    ((state.water / state.waterGoal +
      state.steps / state.stepGoal +
      doneSets / Math.max(1, totalSets) +
      1) /
      4) *
      100
  );

  const muscles = ['Shoulders', 'Chest', 'Arms', 'Core', 'Upper back', 'Legs'];

  return (
    <div>
      <HeroBanner scene="health">
        <h1>Health</h1>
        <p className="dl-hero-sub">{overallPct}% of today's goals</p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
          <span className="dl-chip static">
            <Droplets size={14} /> {state.water}/{state.waterGoal} water
          </span>
          <span className="dl-chip static">
            <Footprints size={14} /> {(state.steps / 1000).toFixed(1)}k steps
          </span>
          <span className="dl-chip static">
            <Dumbbell size={14} /> {doneSets}/{totalSets} gym sets
          </span>
          <span className="dl-chip static">
            <Moon size={14} /> {state.sleepHours}h sleep
          </span>
        </div>
      </HeroBanner>

      <div className="dl-grid-2">
        {/* Water bottle card */}
        <div className="dl-card">
          <div className="dl-between" style={{ marginBottom: 14 }}>
            <div>
              <h2>Water</h2>
              <div className="dl-sub">{state.water} of {state.waterGoal} glasses</div>
            </div>
            <button className="dl-btn" onClick={undoWater} disabled={state.water === 0}>
              <Undo2 size={14} /> Undo
            </button>
          </div>

          <div
            onClick={addWater}
            style={{
              background: 'var(--dl-surface-2)',
              border: '1px solid var(--dl-line)',
              borderRadius: 20,
              padding: 24,
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              cursor: 'pointer',
            }}
          >
            {/* Interactive SVG Water Bottle */}
            <div style={{ position: 'relative', width: 84, height: 150, flexShrink: 0 }}>
              <svg viewBox="0 0 84 150" width="84" height="150">
                <rect x="28" y="4" width="28" height="14" rx="4" fill="#3b9eff" />
                <rect
                  x="12"
                  y="22"
                  width="60"
                  height="120"
                  rx="18"
                  fill="var(--dl-surface)"
                  stroke="#3b9eff"
                  strokeWidth="3"
                />
                <clipPath id="bottleClip">
                  <rect x="14" y="24" width="56" height="116" rx="16" />
                </clipPath>
                <rect
                  x="14"
                  y={24 + (1 - Math.min(1, state.water / state.waterGoal)) * 116}
                  width="56"
                  height={Math.min(1, state.water / state.waterGoal) * 116}
                  fill="#3b9eff"
                  opacity="0.78"
                  clipPath="url(#bottleClip)"
                />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>
                Drink a glass of water.
              </div>
              <div className="dl-muted" style={{ fontSize: 13.5, marginTop: 4 }}>
                {state.water} of {state.waterGoal} so far.
              </div>
              <div className="dl-muted" style={{ fontSize: 12, marginTop: 12 }}>
                Last glass 08:50 · tap the bottle for another
              </div>
            </div>
          </div>
        </div>

        {/* Gym & Muscle recovery */}
        <div className="dl-card">
          <div className="dl-between" style={{ marginBottom: 12 }}>
            <div>
              <h2>Upper body + core</h2>
              <div className="dl-sub">
                {doneSets} of {totalSets} sets · 60 s rest after each set
              </div>
            </div>
            {restSec > 0 && (
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'var(--dl-mint-soft)',
                  color: 'var(--dl-mint)',
                  fontWeight: 700,
                  fontSize: 12.5,
                }}
              >
                Rest {restSec}s
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {state.gym.map((ex) => (
              <div
                key={ex.id}
                className="dl-between"
                style={{
                  padding: '10px 12px',
                  borderRadius: 14,
                  background: 'var(--dl-surface-2)',
                  border: '1px solid var(--dl-line)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{ex.name}</div>
                  <div className="dl-muted" style={{ fontSize: 12 }}>
                    {ex.detail} · {ex.muscle}
                  </div>
                </div>
                <div className="dl-row" style={{ gap: 6 }}>
                  {ex.sets.map((done, sIdx) => (
                    <button
                      key={sIdx}
                      onClick={() => {
                        toggleGymSet(ex.id, sIdx);
                        if (!done) setRestSec(60);
                      }}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
                        border: '1px solid var(--dl-line-2)',
                        background: done ? 'var(--dl-mint)' : 'var(--dl-surface)',
                        color: done ? '#fff' : 'var(--dl-ink-3)',
                        fontWeight: 700,
                        fontSize: 12,
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {done ? <Check size={14} strokeWidth={3} /> : sIdx + 1}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', margin: '14px 0 8px' }}>
            THIS WEEK · MUSCLE RECOVERY
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {muscles.map((m) => (
              <span
                key={m}
                onMouseEnter={() => setHoverMuscle(m)}
                onMouseLeave={() => setHoverMuscle(null)}
                style={{
                  padding: '5px 11px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  background: hoverMuscle === m ? 'var(--dl-mint)' : 'var(--dl-surface-2)',
                  color: hoverMuscle === m ? '#fff' : 'var(--dl-ink-2)',
                  border: '1px solid var(--dl-line)',
                  cursor: 'default',
                }}
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
