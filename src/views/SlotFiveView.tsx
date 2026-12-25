import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Compass,
  Droplets,
  Flower2,
  GraduationCap,
  MapPin,
  Pause,
  Play,
  Plus,
  Sparkles,
  Sprout,
  Trophy,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';
import type { SlotFiveMode } from '../types/planner';
import { pad2 } from '../utils/parser';

const YOGA_POSES = [
  { name: 'Easy seat', cue: 'Sit tall. Breathe low.', dur: '2:00' },
  { name: 'Cat', cue: 'Round the spine slowly.', dur: '2:00' },
  { name: 'Downward dog', cue: 'Press heels toward the mat.', dur: '2:00' },
  { name: 'Low lunge', cue: 'Soften the front hip.', dur: '2:00' },
  { name: 'Warrior', cue: 'Strong back leg, relaxed shoulders.', dur: '2:00' },
  { name: 'Tree', cue: 'Find one steady point ahead.', dur: '2:00' },
  { name: 'Pigeon', cue: 'Slow exhale into the hip.', dur: '2:00' },
  { name: 'Final rest', cue: 'Let everything settle.', dur: '2:00' },
];

const STUDY_CARDS: Record<string, { q: string; a: string }[]> = {
  Biology: [
    { q: 'What happens to an enzyme when it gets too hot?', a: 'Its active site denatures, losing its 3D shape so the substrate no longer fits.' },
    { q: 'Where does aerobic respiration primarily occur?', a: 'Inside the mitochondria of eukaryotic cells.' },
    { q: 'What is osmosis?', a: 'Net movement of water molecules across a partially permeable membrane from high to low water potential.' },
    { q: 'Role of xylem vessels?', a: 'Transport water and mineral ions upward from roots to leaves.' },
  ],
  History: [
    { q: 'What year did the Berlin Wall fall?', a: 'November 1989.' },
    { q: 'What was the Marshall Plan?', a: 'US economic recovery program to rebuild Western Europe after WWII.' },
    { q: 'Significance of 1962 Cuban Missile Crisis?', a: 'Closest Cold War confrontation between the US and USSR.' },
    { q: 'What does détente mean?', a: 'Easing of strained Cold War relations in the 1970s.' },
  ],
  Spanish: [
    { q: 'Preterite of "ir" (I went)?', a: 'Fui.' },
    { q: 'How do you say "I used to read"?', a: 'Leía (imperfect tense).' },
    { q: 'Difference between "por" and "para"?', a: '"Por" expresses cause/exchange/duration; "para" expresses purpose/destination/deadline.' },
    { q: 'Translate "yesterday morning"?', a: 'Ayer por la mañana.' },
  ],
};

export const SlotFiveView: React.FC = () => {
  const {
    state,
    setSlotFiveMode,
    waterGarden,
    toggleGardenPlot,
    setGardenGrow,
    setYogaPoseIdx,
    setAthleteGoalMin,
    setStudentSubject,
    nextStudentCard,
    setTravelMode,
    setTravelDay,
    reorderTravelStop,
    addTravelStop,
    addTask,
    showToast,
  } = usePlanner();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [yogaRunning, setYogaRunning] = useState(false);
  const [yogaSec, setYogaSec] = useState(120);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [studySec, setStudySec] = useState(25 * 60);
  const [studyRun, setStudyRun] = useState(false);
  const [newStop, setNewStop] = useState('');

  useEffect(() => {
    if (!yogaRunning) return;
    const id = window.setInterval(() => {
      setYogaSec((s) => (s <= 1 ? 120 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [yogaRunning]);

  useEffect(() => {
    if (!studyRun) return;
    const id = window.setInterval(() => {
      setStudySec((s) => (s <= 1 ? 25 * 60 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [studyRun]);

  const mode = state.slotFiveMode;

  const modes: { id: SlotFiveMode; label: string; icon: React.ReactNode }[] = [
    { id: 'garden', label: 'Garden', icon: <Flower2 size={14} /> },
    { id: 'yoga', label: 'Yoga', icon: <Sparkles size={14} /> },
    { id: 'athlete', label: 'Athlete', icon: <Trophy size={14} /> },
    { id: 'student', label: 'Student', icon: <GraduationCap size={14} /> },
    { id: 'travel', label: 'Traveller', icon: <Compass size={14} /> },
  ];

  const heroTitles: Record<SlotFiveMode, { title: string; sub: string }> = {
    garden: { title: 'Garden', sub: 'Thursday 24 December · Ready to pick: lettuce.' },
    yoga: { title: 'Practice', sub: 'Thursday 24 December · 16:00 flow' },
    athlete: { title: 'Training', sub: 'Half marathon · 47 days to go' },
    student: { title: 'Studies', sub: '12 days until the exam on 5 January' },
    travel: { title: 'Travel', sub: 'Lisbon · 16 January, in 23 days' },
  };

  const thirstyCount = state.gardenPlots.filter((p) => p.thirsty).length;
  const pose = YOGA_POSES[state.yogaPoseIdx % YOGA_POSES.length];
  const studyList = STUDY_CARDS[state.studentSubject] || STUDY_CARDS.Biology;
  const studyCard = studyList[state.studentCardIdx % studyList.length];

  return (
    <div>
      <HeroBanner scene={mode}>
        <div className="dl-between" style={{ alignItems: 'flex-start', position: 'relative' }}>
          <div>
            <h1>{heroTitles[mode].title}</h1>
            <p className="dl-hero-sub">{heroTitles[mode].sub}</p>
          </div>

          <div style={{ position: 'relative' }}>
            <button className="dl-chip" onClick={() => setSwitcherOpen((v) => !v)}>
              Change your page ({modes.find((m) => m.id === mode)?.label})
            </button>
            {switcherOpen && (
              <div
                className="dl-card"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 44,
                  zIndex: 50,
                  padding: 10,
                  width: 200,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  boxShadow: '0 18px 44px rgba(0,0,0,0.45)',
                }}
              >
                {modes.map((m) => (
                  <button
                    key={m.id}
                    className={`dl-btn ${mode === m.id ? 'primary' : ''}`}
                    style={{ justifyContent: 'flex-start' }}
                    onClick={() => {
                      setSlotFiveMode(m.id);
                      setSwitcherOpen(false);
                    }}
                  >
                    {m.icon} {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </HeroBanner>

      {/* GARDEN */}
      {mode === 'garden' && (
        <>
          <div className="dl-card dl-card-gap">
            <div className="dl-between" style={{ flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <div>
                <h2>Today</h2>
                <div className="dl-sub">Ready to pick: lettuce.</div>
              </div>
              <button
                className="dl-btn primary"
                disabled={thirstyCount === 0}
                onClick={waterGarden}
              >
                <Droplets size={15} />
                {thirstyCount > 0 ? `Water ${thirstyCount} thirsty plants` : 'All plants watered'}
              </button>
            </div>

            <div className="dl-row" style={{ marginBottom: 16 }}>
              <span className="dl-muted" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>
                Slide to see it grow
              </span>
              <input
                type="range"
                min={0}
                max={3}
                value={state.gardenGrow}
                onChange={(e) => setGardenGrow(Number(e.target.value))}
                style={{ flex: 1, padding: 0 }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
              {state.gardenPlots.map((p) => (
                <div
                  key={p.id}
                  onClick={() => toggleGardenPlot(p.id)}
                  style={{
                    background: 'var(--dl-surface-2)',
                    border: `1px solid ${p.thirsty ? '#3b9eff' : p.ready ? 'var(--dl-mint)' : 'var(--dl-line)'}`,
                    borderRadius: 16,
                    padding: 14,
                    textAlign: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: 24 + Math.min(3, p.stage + state.gardenGrow) * 3 }}>
                    {p.emoji}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 6 }}>{p.name}</div>
                  <div className="dl-muted" style={{ fontSize: 11.5 }}>
                    {p.thirsty ? '💧 Needs water' : p.ready ? '✓ Ready to pick' : 'Growing nicely'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dl-grid-3">
            <div className="dl-card">
              <div className="dl-between">
                <h2>Jobs today</h2>
                <span className="dl-muted" style={{ fontSize: 12 }}>3 to do</span>
              </div>
              <div style={{ margin: '12px 0', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                <div>• Water the tomato (5 min)</div>
                <div>• Water the strawberry (5 min)</div>
                <div>• Pick the lettuce (10 min)</div>
              </div>
              <button
                className="dl-btn"
                onClick={() => addTask('Pick lettuce & water garden', 'Home', 20)}
              >
                Put it on my day
              </button>
            </div>

            <div className="dl-card">
              <div className="dl-row" style={{ marginBottom: 8 }}>
                <Sprout size={18} style={{ color: 'var(--dl-mint)' }} />
                <h2>Next harvest</h2>
              </div>
              <div className="dl-display" style={{ fontSize: 28 }}>Strawberry</div>
              <div className="dl-muted" style={{ fontSize: 13 }}>In about 1 week</div>
            </div>

            <div className="dl-card">
              <h2>Plant this month</h2>
              <div className="dl-display" style={{ fontSize: 28, marginTop: 8 }}>Garlic</div>
              <div className="dl-muted" style={{ fontSize: 13 }}>Hardy cloves for spring</div>
            </div>
          </div>
        </>
      )}

      {/* YOGA */}
      {mode === 'yoga' && (
        <div className="dl-grid-2">
          <div className="dl-card">
            <div className="dl-muted" style={{ fontSize: 12 }}>
              Pose {(state.yogaPoseIdx % YOGA_POSES.length) + 1} of {YOGA_POSES.length}
            </div>
            <h2 style={{ fontSize: 36, marginTop: 4 }}>{pose.name}</h2>
            <p className="dl-muted" style={{ marginTop: 6 }}>{pose.cue}</p>

            <div className="dl-display" style={{ fontSize: 48, margin: '16px 0' }}>
              {pad2(Math.floor(yogaSec / 60))}:{pad2(yogaSec % 60)}
            </div>

            <div className="dl-row" style={{ flexWrap: 'wrap' }}>
              <button className="dl-btn primary" onClick={() => setYogaRunning((r) => !r)}>
                {yogaRunning ? <Pause size={15} /> : <Play size={15} />}
                {yogaRunning ? 'Pause flow' : 'Start the flow'}
              </button>
              <button
                className="dl-btn"
                onClick={() => {
                  setYogaPoseIdx((state.yogaPoseIdx + 1) % YOGA_POSES.length);
                  setYogaSec(120);
                }}
              >
                Next pose
              </button>
              <button className="dl-btn" onClick={() => addTask('16m Yoga flow', 'Health', 16)}>
                Put it on my day
              </button>
            </div>
          </div>

          <div className="dl-card">
            <h2>8-pose flow</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
              {YOGA_POSES.map((p, i) => (
                <button
                  key={p.name}
                  className={`dl-btn ${i === state.yogaPoseIdx % YOGA_POSES.length ? 'primary' : ''}`}
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => {
                    setYogaPoseIdx(i);
                    setYogaSec(120);
                  }}
                >
                  <span>{i + 1}. {p.name}</span>
                  <span style={{ opacity: 0.75 }}>{p.dur}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ATHLETE */}
      {mode === 'athlete' && (
        <div className="dl-grid-2">
          <div className="dl-card">
            <h2>Half marathon</h2>
            <div className="dl-sub">
              {Math.floor(state.athleteGoalMin / 60)}:{pad2(state.athleteGoalMin % 60)}:00 target · 47 days to go
            </div>
            <div style={{ margin: '18px 0' }}>
              <label className="dl-muted" style={{ fontSize: 12 }}>Slide to set your goal</label>
              <input
                type="range"
                min={85}
                max={140}
                value={state.athleteGoalMin}
                onChange={(e) => setAthleteGoalMin(Number(e.target.value))}
                style={{ width: '100%', padding: 0, marginTop: 8 }}
              />
            </div>
            <div
              style={{
                background: 'var(--dl-surface-2)',
                borderRadius: 14,
                padding: 14,
                border: '1px solid var(--dl-line)',
                marginBottom: 14,
              }}
            >
              <strong>Today: 7.9 km</strong>
              <div className="dl-muted" style={{ fontSize: 13 }}>
                Fast reps, about 46 min · Hard, then easy
              </div>
            </div>
            <button className="dl-btn primary" onClick={() => addTask('7.9 km interval run', 'Health', 46)}>
              Put it on my day
            </button>
          </div>

          <div className="dl-card">
            <h2>This week · 0 of 44 km</h2>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 150, marginTop: 20 }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                <div key={d} style={{ flex: 1, textAlign: 'center' }}>
                  <div
                    style={{
                      height: [45, 70, 35, 65, 30, 85, 100][i],
                      background: i === 3 ? 'var(--dl-primary)' : 'var(--dl-surface-2)',
                      borderRadius: 8,
                      marginBottom: 6,
                    }}
                  />
                  <span className="dl-muted" style={{ fontSize: 11.5 }}>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STUDENT */}
      {mode === 'student' && (
        <div className="dl-grid-2">
          <div className="dl-card">
            <div className="dl-between" style={{ marginBottom: 12 }}>
              <div className="dl-row" style={{ gap: 6 }}>
                {['Biology', 'History', 'Spanish'].map((s) => (
                  <button
                    key={s}
                    className={`dl-btn ${state.studentSubject === s ? 'primary' : ''}`}
                    style={{ borderRadius: 999, padding: '5px 12px', fontSize: 12.5 }}
                    onClick={() => {
                      setStudentSubject(s);
                      setCardFlipped(false);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <span className="dl-muted" style={{ fontSize: 12 }}>47% ready</span>
            </div>

            <div
              onClick={() => setCardFlipped((f) => !f)}
              style={{
                background: 'var(--dl-surface-2)',
                border: '1px solid var(--dl-line)',
                borderRadius: 16,
                padding: 24,
                minHeight: 140,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                cursor: 'pointer',
                marginBottom: 14,
              }}
            >
              <div className="dl-muted" style={{ fontSize: 11, marginBottom: 6 }}>
                {state.studentSubject.toUpperCase()} · {cardFlipped ? 'ANSWER' : 'TAP TO FLIP'}
              </div>
              <div style={{ fontSize: 17, fontWeight: 600 }}>
                {cardFlipped ? studyCard.a : studyCard.q}
              </div>
            </div>

            <div className="dl-row">
              <button
                className="dl-btn"
                onClick={() => {
                  setCardFlipped(false);
                  nextStudentCard();
                }}
              >
                Not yet
              </button>
              <button
                className="dl-btn mint"
                onClick={() => {
                  setCardFlipped(false);
                  nextStudentCard();
                }}
              >
                <Check size={14} /> I knew it
              </button>
            </div>
          </div>

          <div className="dl-card">
            <h2>Study timer</h2>
            <div className="dl-sub">90 min planned across Biology, History & Spanish</div>
            <div className="dl-display" style={{ fontSize: 48, margin: '18px 0' }}>
              {pad2(Math.floor(studySec / 60))}:{pad2(studySec % 60)}
            </div>
            <div className="dl-row">
              <button className="dl-btn primary" onClick={() => setStudyRun((r) => !r)}>
                <Clock size={15} /> {studyRun ? 'Pause' : 'Start'}
              </button>
              <button className="dl-btn" onClick={() => addTask('Study Biology: Enzymes', 'Work', 30)}>
                Put it on my day
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRAVELLER */}
      {mode === 'travel' && (
        <div className="dl-card dl-card-gap">
          <div className="dl-between" style={{ flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div className="dl-tabs">
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  className={state.travelDay === d ? 'on' : ''}
                  onClick={() => setTravelDay(d)}
                >
                  Day {d}
                </button>
              ))}
            </div>
            <div className="dl-row" style={{ gap: 6 }}>
              {(['Walk', 'Tram or metro', 'Taxi'] as const).map((tm) => (
                <button
                  key={tm}
                  className={`dl-btn ${state.travelMode === tm ? 'primary' : ''}`}
                  style={{ borderRadius: 999, padding: '5px 12px', fontSize: 12.5 }}
                  onClick={() => setTravelMode(tm)}
                >
                  {tm}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {state.travelStops.map((st, idx) => (
              <div
                key={st.id}
                className="dl-between"
                style={{
                  background: 'var(--dl-surface-2)',
                  border: '1px solid var(--dl-line)',
                  borderRadius: 14,
                  padding: '10px 14px',
                }}
              >
                <div className="dl-row">
                  <MapPin size={15} style={{ color: 'var(--dl-primary-2)' }} />
                  <div>
                    <strong>{st.name}</strong>
                    <div className="dl-muted" style={{ fontSize: 12 }}>
                      {st.time} · {st.durMin} min · {state.travelMode}
                    </div>
                  </div>
                </div>
                <div className="dl-row" style={{ gap: 4 }}>
                  <button
                    className="dl-rail-btn"
                    style={{ width: 28, height: 28 }}
                    disabled={idx === 0}
                    onClick={() => reorderTravelStop(st.id, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    className="dl-rail-btn"
                    style={{ width: 28, height: 28 }}
                    disabled={idx === state.travelStops.length - 1}
                    onClick={() => reorderTravelStop(st.id, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            className="dl-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newStop.trim()) return;
              addTravelStop(newStop);
              setNewStop('');
            }}
          >
            <input
              value={newStop}
              onChange={(e) => setNewStop(e.target.value)}
              placeholder="Add a place in Lisbon…"
              style={{ flex: 1 }}
            />
            <button type="submit" className="dl-btn primary">
              <Plus size={14} /> Add a place
            </button>
            <button
              type="button"
              className="dl-btn"
              onClick={() => showToast('Route optimized — saved 2.8 km')}
            >
              Save 2.8 km
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
