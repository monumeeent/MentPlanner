import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Cloud,
  CloudRain,
  CloudSnow,
  Droplets,
  Flame,
  Footprints,
  Heart,
  Lock,
  Mic,
  Moon,
  Pause,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Trash2,
  Wallet,
  Wand2,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';
import { DayDial } from '../components/DayDial';
import { fmtHour, fmtMin, pad2 } from '../utils/parser';
import type { TimeOfDay, TimelineBlock, WeatherKind } from '../types/planner';

const MOOD_LABELS = ['Rough', 'Low', 'Okay', 'Good', 'Great'];
const MOOD_COLORS = ['#ef5a6f', '#f0826f', '#f5b52e', '#3b9eff', '#22c55e'];

export const TodayView: React.FC = () => {
  const {
    state,
    navigate,
    submitQuickAdd,
    setCloseDayOpen,
    setSky,
    addWater,
    addPages,
    toggleTask,
    starTask,
    addTask,
    deleteTask,
    toggleHabit,
    addHabit,
    updateHabit,
    deleteHabit,
    resolveAttention,
    setMood,
    setEditingBlockId,
    updateBlock,
    addBlock,
    shiftLateBlocks,
    autoPlanDay,
    timerMode,
    timerLeft,
    timerRunning,
    setTimerMode,
    toggleTimer,
    resetTimer,
    workingOnId,
    setWorkingOnId,
    showToast,
  } = usePlanner();

  const [now, setNow] = useState(() => new Date());
  const [quickVal, setQuickVal] = useState('');
  const [newTaskVal, setNewTaskVal] = useState('');
  const [showAllTasks, setShowAllTasks] = useState(false);
  const [skyPopover, setSkyPopover] = useState(false);
  const [latePopover, setLatePopover] = useState(false);
  const [dragBlockId, setDragBlockId] = useState<number | null>(null);
  const [editHabits, setEditHabits] = useState(false);
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);
  const [addingHabit, setAddingHabit] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitSub, setNewHabitSub] = useState('');
  const [newHabitCol, setNewHabitCol] = useState('#3b9eff');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const firstName = state.name.split(' ')[0] || 'there';
  const hourDec = now.getHours() + now.getMinutes() / 60;
  const greetWord =
    now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'evening';
  const timeChip = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  const nowHm = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  const dateHeading = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const spentToday = state.expenses.reduce((s, e) => s + e.a, 0);
  const leftToday = Math.max(0, state.budget - spentToday);
  const pendingTasks = state.tasks.filter((t) => !t.done);
  const doneCount = state.tasks.length - pendingTasks.length;
  const taskPct = state.tasks.length ? Math.round((doneCount / state.tasks.length) * 100) : 0;
  const remainMin = pendingTasks.reduce((s, t) => s + t.m, 0);
  const plannedMin = state.blocks.reduce((s, b) => s + Math.round(b.d * 60), 0);

  const topTasks = state.tasks.filter((t) => t.top);
  const laterTasks = state.tasks.filter((t) => !t.top);

  const focusTotal = state.weekFocus.reduce((s, v) => s + v, 0);
  const maxFocus = Math.max(...state.weekFocus, 1);

  const timerProgress = (1 - timerLeft / (timerMode * 60)) * 616;
  const habitsDone = state.habits.filter((h) => h.week[3]).length;
  const pendingAttention = state.attention.filter((a) => !a.done).length;
  const nextPay = state.attention.find((a) => a.kind === 'pay' && !a.done);
  const nextTrip = state.trips[0];

  const isDark = state.theme === 'dark';

  const WeatherIcon =
    state.skyWeather === 'rain'
      ? CloudRain
      : state.skyWeather === 'snow'
      ? CloudSnow
      : state.skyWeather === 'cloudy'
      ? Cloud
      : Sun;

  // Assign vertical lane (0 or 1) for overlapping blocks within a 6h row
  const assignLanes = (rowBlocks: TimelineBlock[]) => {
    const sorted = [...rowBlocks].sort((a, b) => a.s - b.s);
    const laneEnds = [0, 0];
    return sorted.map((b) => {
      let lane = 0;
      if (b.s < laneEnds[0] - 0.01) lane = 1;
      laneEnds[lane] = Math.max(laneEnds[lane], b.s + b.d);
      return { block: b, lane };
    });
  };

  const handleTrackDrop = (e: React.DragEvent<HTMLDivElement>, rowStart: number, span: number) => {
    e.preventDefault();
    if (dragBlockId === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.min(0.96, Math.max(0, (e.clientX - rect.left) / rect.width));
    const rawHour = rowStart + frac * span;
    const snapped = Math.round(rawHour * 4) / 4; // 15m snap
    updateBlock(dragBlockId, { s: Math.min(rowStart + span - 0.5, Math.max(rowStart, snapped)) });
    setDragBlockId(null);
    showToast(`Moved block to ${fmtHour(snapped)}`);
  };

  const handleEmptyTrackClick = (e: React.MouseEvent<HTMLDivElement>, rowStart: number, span: number) => {
    if (e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.min(0.95, Math.max(0, (e.clientX - rect.left) / rect.width));
    const snapped = Math.round((rowStart + frac * span) * 4) / 4;
    addBlock({
      s: Math.min(23, Math.max(6, snapped)),
      d: 1,
      t: 'New time block',
      c: '#3b6cf6',
      where: '',
      fixed: false,
    });
  };

  return (
    <div>
      {/* Hero Banner */}
      <HeroBanner scene="today" tall skyTime={state.skyTime} weather={state.skyWeather}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', position: 'relative' }}>
          <span className="dl-chip static">{dateHeading}</span>
          <button
            className="dl-chip"
            onClick={() => setSkyPopover((v) => !v)}
            title="Change the sky"
          >
            <WeatherIcon size={14} /> {timeChip} · 14°
          </button>

          {skyPopover && (
            <div
              className="dl-card"
              style={{
                position: 'absolute',
                top: 44,
                left: 165,
                zIndex: 20,
                padding: 14,
                width: 260,
                color: 'var(--dl-ink)',
              }}
            >
              <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', marginBottom: 6 }}>
                TIME OF DAY
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                {(['dawn', 'day', 'dusk', 'night'] as TimeOfDay[]).map((t) => (
                  <button
                    key={t}
                    className={`dl-btn ${state.skyTime === t ? 'primary' : ''}`}
                    style={{ padding: '4px 9px', fontSize: 12, textTransform: 'capitalize' }}
                    onClick={() => setSky(t, state.skyWeather)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.07em', marginBottom: 6 }}>
                WEATHER
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['clear', 'cloudy', 'rain', 'snow'] as WeatherKind[]).map((w) => (
                  <button
                    key={w}
                    className={`dl-btn ${state.skyWeather === w ? 'primary' : ''}`}
                    style={{ padding: '4px 9px', fontSize: 12, textTransform: 'capitalize' }}
                    onClick={() => setSky(state.skyTime, w)}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <h1 style={{ marginTop: 22 }}>
          Good {greetWord}, <em>{firstName}.</em>
        </h1>
        <p className="dl-hero-sub">
          {pendingTasks.length
            ? `${pendingTasks.length} things still ahead today.`
            : 'Fresh slate — add a task or time block below.'}
        </p>

        <DayDial hourDecimal={hourDec} blocks={state.blocks} />

        <form
          className="dl-hero-quick"
          style={{ maxWidth: 600 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!quickVal.trim()) return;
            submitQuickAdd(quickVal, 'Auto');
            setQuickVal('');
          }}
        >
          <div className="dl-quick-input-wrap">
            <input
              value={quickVal}
              onChange={(e) => setQuickVal(e.target.value)}
              placeholder="Coffee $4.50 — or type a task and press Enter"
            />
            <button
              type="button"
              className="dl-mic-btn"
              onClick={() => showToast('Voice capture ready — type a quick item')}
              title="Say it"
            >
              <Mic size={17} />
            </button>
          </div>
          <button
            type="button"
            className="dl-close-day-btn"
            onClick={() => setCloseDayOpen(true)}
          >
            <Sparkles size={16} /> Close the day
          </button>
        </form>
      </HeroBanner>

      {/* 1. Your day timeline — movable blocks + red now indicator + overlap stacking */}
      <div className="dl-card dl-card-gap" style={{ position: 'relative' }}>
        <div className="dl-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>Your day</h2>
            <div className="dl-sub">
              {fmtMin(plannedMin)} planned · drag blocks to move or click an empty slot to add
            </div>
          </div>
          <div className="dl-row" style={{ position: 'relative' }}>
            <button
              className="dl-btn"
              onClick={() =>
                addBlock({
                  s: Math.min(22, Math.max(6, Math.round(hourDec * 4) / 4)),
                  d: 1,
                  t: 'Focus block',
                  c: '#3b6cf6',
                  where: '',
                  fixed: false,
                })
              }
            >
              <Plus size={14} /> Add block
            </button>
            <button className="dl-btn ghost" onClick={() => setLatePopover((v) => !v)}>
              <Clock size={15} /> Running late
            </button>
            {latePopover && (
              <div
                className="dl-card"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 42,
                  zIndex: 20,
                  padding: 14,
                  width: 240,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>
                  How late are you?
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  {[15, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      className="dl-btn"
                      style={{ padding: '6px 4px', justifyContent: 'center', fontSize: 12 }}
                      onClick={() => {
                        shiftLateBlocks(m);
                        setLatePopover(false);
                      }}
                    >
                      {m === 60 ? '1h' : `${m}m`}
                    </button>
                  ))}
                </div>
                <div className="dl-muted" style={{ fontSize: 11.5, marginTop: 8 }}>
                  Fixed times stay where they are.
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="dl-row" style={{ margin: '14px 0', flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 13 }}>{pendingTasks.length} to plan</strong>
          {pendingTasks.slice(0, 3).map((t) => (
            <button
              key={t.id}
              className="dl-btn"
              style={{
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 12.5,
                background: 'var(--dl-surface-2)',
              }}
              onClick={() => setShowAllTasks(true)}
            >
              <span className="dl-dot" style={{ background: t.col }} />
              {t.t}
            </button>
          ))}
          {pendingTasks.length > 3 && (
            <button
              className="dl-btn ghost"
              style={{ border: 0, color: 'var(--dl-primary-2)', padding: '4px 8px' }}
              onClick={() => setShowAllTasks((v) => !v)}
            >
              {pendingTasks.length - 3} more
            </button>
          )}
          <span style={{ flex: 1 }} />
          <button className="dl-btn ai" onClick={() => autoPlanDay()}>
            <Wand2 size={15} /> Plan my day
          </button>
        </div>

        {/* 3 Period Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Morning', icon: <Sunrise size={15} style={{ color: '#f5b52e' }} />, start: 6, end: 12 },
            { label: 'Afternoon', icon: <Sun size={15} style={{ color: '#3b9eff' }} />, start: 12, end: 18 },
            { label: 'Evening', icon: <Moon size={15} style={{ color: '#a78bfa' }} />, start: 18, end: 24 },
          ].map((row) => {
            const span = row.end - row.start;
            const rowBlocks = state.blocks.filter((b) => b.s >= row.start && b.s < row.end);
            const occupiedMin = rowBlocks.reduce((s, b) => s + Math.round(b.d * 60), 0);
            const freeMin = Math.max(0, span * 60 - occupiedMin);
            const laned = assignLanes(rowBlocks);
            const hasTwoLanes = laned.some((x) => x.lane === 1);
            const showNowLine = hourDec >= row.start && hourDec < row.end;
            const nowPct = ((hourDec - row.start) / span) * 100;

            return (
              <div
                key={row.label}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '98px 1fr',
                  gap: 12,
                  alignItems: 'center',
                }}
              >
                <div>
                  {row.icon}
                  <div style={{ fontWeight: 600, fontSize: 13.5, marginTop: 3 }}>{row.label}</div>
                  <div className="dl-muted" style={{ fontSize: 11.5 }}>
                    {freeMin === 0 ? 'Full' : `${fmtMin(freeMin)} free`}
                  </div>
                </div>

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleTrackDrop(e, row.start, span)}
                  onClick={(e) => handleEmptyTrackClick(e, row.start, span)}
                  style={{
                    position: 'relative',
                    height: hasTwoLanes ? 120 : 82,
                    background: 'var(--dl-surface-2)',
                    border: '1px solid var(--dl-line)',
                    borderRadius: 16,
                    overflow: 'visible',
                    cursor: 'crosshair',
                  }}
                >
                  {Array.from({ length: span }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: `${(i / span) * 100}%`,
                        borderLeft: i > 0 ? '1px solid rgba(128,140,175,0.12)' : 'none',
                        padding: '6px 0 0 8px',
                        fontSize: 11,
                        color: 'var(--dl-ink-3)',
                        pointerEvents: 'none',
                      }}
                    >
                      {pad2(row.start + i)}:00
                    </div>
                  ))}

                  {showNowLine && (
                    <div
                      style={{
                        position: 'absolute',
                        top: -10,
                        bottom: 0,
                        left: `${nowPct}%`,
                        zIndex: 8,
                        pointerEvents: 'none',
                      }}
                    >
                      <div
                        style={{
                          transform: 'translateX(-50%)',
                          background: '#ff5c72',
                          color: '#fff',
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 999,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {nowHm}
                      </div>
                      <div
                        style={{
                          width: 2,
                          height: 'calc(100% - 14px)',
                          background: '#ff5c72',
                          margin: '0 auto',
                        }}
                      />
                    </div>
                  )}

                  {laned.map(({ block: b, lane }) => {
                    const leftPct = ((b.s - row.start) / span) * 100;
                    const widthPct = Math.max(8, Math.min(100 - leftPct, (b.d / span) * 100));
                    const checklistDone = b.checklist?.filter((c) => c.done).length || 0;
                    const checklistTotal = b.checklist?.length || 0;

                    return (
                      <button
                        key={b.id}
                        draggable
                        onDragStart={() => setDragBlockId(b.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingBlockId(b.id);
                        }}
                        title={`${b.t} (${fmtHour(b.s)}–${fmtHour(b.s + b.d)}) · Drag to move`}
                        style={{
                          position: 'absolute',
                          top: 26 + lane * 46,
                          left: `calc(${leftPct}% + 3px)`,
                          width: `calc(${widthPct}% - 6px)`,
                          height: 44,
                          borderRadius: 12,
                          border: 0,
                          background: b.c,
                          color: '#fff',
                          padding: '5px 10px',
                          textAlign: 'left',
                          cursor: 'grab',
                          overflow: 'hidden',
                          opacity: b.done ? 0.55 : 1,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                          zIndex: 5,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 4,
                          }}
                        >
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.t}</span>
                          {b.fixed && <Lock size={11} style={{ flexShrink: 0, opacity: 0.9 }} />}
                        </div>
                        <div style={{ fontSize: 10.5, opacity: 0.88, whiteSpace: 'nowrap' }}>
                          {fmtHour(b.s)}–{fmtHour(b.s + b.d)}
                          {checklistTotal > 0 ? ` · ${checklistDone}/${checklistTotal}` : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Top 3 Stat Cards: Water, Steps, Reading */}
      <div className="dl-grid-3">
        <div
          className="dl-stat-card"
          style={{
            background: isDark
              ? 'linear-gradient(135deg, #173359 0%, #131c32 100%)'
              : 'linear-gradient(135deg, #e5f1ff 0%, #ffffff 100%)',
            borderColor: isDark ? '#254a7e' : '#cfe2ff',
            color: '#3b9eff',
          }}
        >
          <div className="dl-between">
            <div className="dl-row">
              <div className="dl-ico" style={{ background: '#3b9eff', color: '#fff' }}>
                <Droplets size={18} />
              </div>
              <strong style={{ color: '#4aaef5' }}>Water</strong>
            </div>
            <button
              className="dl-btn"
              style={{ borderRadius: '50%', width: 32, height: 32, padding: 0, justifyContent: 'center' }}
              onClick={addWater}
              title="Add glass"
            >
              <Plus size={15} />
            </button>
          </div>
          <div className="dl-stat-val" style={{ color: 'var(--dl-ink)' }}>
            {state.water} <span className="dl-stat-unit">/ {state.waterGoal} glasses</span>
          </div>
          <div className="dl-muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>
            {Math.max(0, state.waterGoal - state.water)} more to go
          </div>
          <div className="dl-bar">
            <i
              style={{
                width: `${Math.min(100, (state.water / state.waterGoal) * 100)}%`,
                background: '#3b9eff',
              }}
            />
          </div>
        </div>

        <div
          className="dl-stat-card"
          style={{
            background: isDark
              ? 'linear-gradient(135deg, #143b2c 0%, #131c32 100%)'
              : 'linear-gradient(135deg, #dff6ec 0%, #ffffff 100%)',
            borderColor: isDark ? '#215943' : '#bfead7',
            color: '#22b883',
          }}
        >
          <div className="dl-between">
            <div className="dl-row">
              <div className="dl-ico" style={{ background: '#22b883', color: '#fff' }}>
                <Footprints size={18} />
              </div>
              <strong style={{ color: '#22b883' }}>Steps</strong>
            </div>
          </div>
          <div className="dl-stat-val" style={{ color: 'var(--dl-ink)' }}>
            {state.steps}{' '}
            <span className="dl-stat-unit">/ {Math.round(state.stepGoal / 1000)}k</span>
          </div>
          <div className="dl-muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>
            {Math.max(0, state.stepGoal - state.steps).toLocaleString()} to your{' '}
            {state.stepGoal.toLocaleString()} goal
          </div>
          <div className="dl-bar">
            <i
              style={{
                width: `${Math.min(100, (state.steps / state.stepGoal) * 100)}%`,
                background: '#22b883',
              }}
            />
          </div>
        </div>

        <div
          className="dl-stat-card"
          onClick={() => navigate('library')}
          style={{
            cursor: 'pointer',
            background: isDark
              ? 'linear-gradient(135deg, #2b2254 0%, #131c32 100%)'
              : 'linear-gradient(135deg, #efeaff 0%, #ffffff 100%)',
            borderColor: isDark ? '#3e3375' : '#dcd2ff',
            color: '#8b5cf6',
          }}
        >
          <div className="dl-between">
            <div className="dl-row">
              <div className="dl-ico" style={{ background: '#8b5cf6', color: '#fff' }}>
                <BookOpen size={18} />
              </div>
              <strong style={{ color: '#a78bfa' }}>Reading</strong>
            </div>
            <button
              className="dl-btn"
              style={{ padding: '5px 10px', fontSize: 12 }}
              onClick={(e) => {
                e.stopPropagation();
                addPages(10);
              }}
            >
              +10
            </button>
          </div>
          <div className="dl-stat-val" style={{ color: 'var(--dl-ink)' }}>
            {state.book.of ? Math.round((state.book.p / state.book.of) * 100) : 0}%{' '}
            <span className="dl-stat-unit">
              p. {state.book.p}/{state.book.of}
            </span>
          </div>
          <div className="dl-muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>
            {state.book.title}
          </div>
          <div className="dl-bar">
            <i
              style={{
                width: `${state.book.of ? Math.min(100, (state.book.p / state.book.of) * 100) : 0}%`,
                background: '#8b5cf6',
              }}
            />
          </div>
        </div>
      </div>

      {/* 3. Left today + Coming up */}
      <div className="dl-grid-2">
        <div
          className="dl-stat-card"
          onClick={() => navigate('money')}
          style={{
            cursor: 'pointer',
            background: isDark
              ? 'linear-gradient(135deg, #3b2b14 0%, #141a2e 100%)'
              : 'linear-gradient(135deg, #fff4d4 0%, #ffffff 100%)',
            borderColor: isDark ? '#543d1d' : '#fae3a7',
            color: '#f0ae35',
          }}
        >
          <div className="dl-row">
            <div className="dl-ico" style={{ background: '#f5b52e', color: '#18202f' }}>
              <Wallet size={18} />
            </div>
            <strong style={{ color: '#f0ae35' }}>Left today</strong>
          </div>
          <div className="dl-stat-val" style={{ color: 'var(--dl-ink)' }}>
            ${leftToday.toFixed(0)} <span className="dl-stat-unit">of ${state.budget}</span>
          </div>
          <div className="dl-muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>
            {nextPay ? nextPay.n : 'No bills due today'}
          </div>
          <div className="dl-bar">
            <i
              style={{
                width: `${state.budget ? Math.min(100, (leftToday / state.budget) * 100) : 0}%`,
                background: '#f5b52e',
              }}
            />
          </div>
        </div>

        <div
          className="dl-stat-card"
          onClick={() => navigate('plans')}
          style={{
            cursor: 'pointer',
            background: isDark
              ? 'linear-gradient(135deg, #3c1f35 0%, #141a2e 100%)'
              : 'linear-gradient(135deg, #ffe8f0 0%, #ffffff 100%)',
            borderColor: isDark ? '#592c4e' : '#f9cadc',
            color: '#ff7390',
          }}
        >
          <div className="dl-row">
            <div className="dl-ico" style={{ background: '#f0568a', color: '#fff' }}>
              <Plane size={18} />
            </div>
            <strong style={{ color: '#ff7390' }}>Coming up</strong>
          </div>
          <div className="dl-stat-val" style={{ color: 'var(--dl-ink)' }}>
            {nextTrip ? (
              <>
                {nextTrip.daysAway}d <span className="dl-stat-unit">to {nextTrip.name}</span>
              </>
            ) : (
              <>
                0 <span className="dl-stat-unit">upcoming</span>
              </>
            )}
          </div>
          <div className="dl-muted" style={{ fontSize: 12.5, margin: '6px 0 12px' }}>
            {nextTrip ? `${nextTrip.place} · ${nextTrip.date}` : 'Add a trip or milestone in Plans'}
          </div>
          <div className="dl-bar">
            <i
              style={{
                width: nextTrip ? '48%' : '0%',
                background: 'linear-gradient(90deg,#f0568a,#ff8fb0)',
              }}
            />
          </div>
        </div>
      </div>

      {/* 4. Habits (Full Width) */}
      <div className="dl-card dl-card-gap">
        <div className="dl-card-hd">
          <div className="dl-ico" style={{ background: 'var(--dl-coral-soft)', color: 'var(--dl-coral)' }}>
            <Flame size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <h2>Habits</h2>
            <div className="dl-sub">
              {editHabits
                ? 'Click any habit to edit its name, target, or color'
                : `${habitsDone} of ${state.habits.length} done today · tap a habit to tick it`}
            </div>
          </div>
          {editHabits && (
            <button
              className="dl-btn primary"
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => {
                setAddingHabit((v) => !v);
                setEditingHabitId(null);
              }}
            >
              <Plus size={14} /> Add habit
            </button>
          )}
          <button
            className={`dl-btn ${editHabits ? 'primary' : ''}`}
            style={{ padding: '6px 12px', fontSize: 12 }}
            onClick={() => {
              setEditHabits((v) => !v);
              setEditingHabitId(null);
              setAddingHabit(false);
            }}
          >
            {editHabits ? 'Done' : 'Customize'}
          </button>
          <strong style={{ fontSize: 14 }}>
            {habitsDone}/{state.habits.length}
          </strong>
        </div>

        {/* Add new habit form */}
        {editHabits && addingHabit && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newHabitName.trim()) return;
              addHabit(newHabitName, newHabitSub, newHabitCol);
              setNewHabitName('');
              setNewHabitSub('');
              setAddingHabit(false);
            }}
            style={{
              background: 'var(--dl-surface-2)',
              border: '1px solid var(--dl-line)',
              borderRadius: 16,
              padding: 14,
              marginBottom: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 13 }}>New habit</div>
            <div className="dl-row">
              <input
                autoFocus
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="Habit name (e.g., Meditate)"
                style={{ flex: 1 }}
              />
              <input
                value={newHabitSub}
                onChange={(e) => setNewHabitSub(e.target.value)}
                placeholder="Target (e.g., 10 min)"
                style={{ width: 160 }}
              />
            </div>
            <div className="dl-between">
              <div className="dl-row" style={{ gap: 7 }}>
                {['#3b9eff', '#22c55e', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b'].map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setNewHabitCol(c)}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: c,
                      border: newHabitCol === c ? '2px solid #fff' : '2px solid transparent',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
              <button type="submit" className="dl-btn primary">
                <Plus size={14} /> Save habit
              </button>
            </div>
          </form>
        )}

        {/* Single-Habit Editor when clicking a habit in Customize mode */}
        {editHabits && editingHabitId && (() => {
          const h = state.habits.find((x) => x.id === editingHabitId);
          if (!h) return null;
          return (
            <div
              style={{
                background: 'var(--dl-surface-2)',
                border: `1px solid ${h.c}`,
                borderRadius: 16,
                padding: 14,
                marginBottom: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div className="dl-between">
                <strong style={{ fontSize: 13 }}>Editing “{h.n}”</strong>
                <button
                  type="button"
                  className="dl-btn danger"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => {
                    deleteHabit(h.id);
                    setEditingHabitId(null);
                  }}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
              <div className="dl-row">
                <input
                  value={h.n}
                  onChange={(e) => updateHabit(h.id, { n: e.target.value })}
                  placeholder="Habit name"
                  style={{ flex: 1 }}
                />
                <input
                  value={h.sub}
                  onChange={(e) => updateHabit(h.id, { sub: e.target.value })}
                  placeholder="Target"
                  style={{ width: 160 }}
                />
              </div>
              <div className="dl-between">
                <div className="dl-row" style={{ gap: 7 }}>
                  {['#3b9eff', '#22c55e', '#8b5cf6', '#ec4899', '#f59e0b', '#64748b'].map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => updateHabit(h.id, { c })}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: c,
                        border: h.c === c ? '2px solid #fff' : '2px solid transparent',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="dl-btn"
                  style={{ padding: '5px 12px', fontSize: 12 }}
                  onClick={() => setEditingHabitId(null)}
                >
                  Close
                </button>
              </div>
            </div>
          );
        })()}

        <div className="dl-habits-grid">
          {state.habits.map((h) => {
            const doneToday = h.week[3];
            const isSelected = editHabits && editingHabitId === h.id;
            return (
              <div
                key={h.id}
                className={`dl-habit ${doneToday ? 'done' : ''}`}
                style={{
                  background: doneToday ? (isDark ? `${h.c}26` : `${h.c}1c`) : 'var(--dl-surface-2)',
                  borderColor: isSelected ? h.c : doneToday ? `${h.c}66` : 'var(--dl-line)',
                  boxShadow: isSelected ? `0 0 0 1px ${h.c}` : 'none',
                }}
                onClick={() => {
                  if (editHabits) {
                    setEditingHabitId(isSelected ? null : h.id);
                    setAddingHabit(false);
                  } else {
                    toggleHabit(h.id);
                  }
                }}
              >
                <div className="dl-between" style={{ alignItems: 'flex-start' }}>
                  <div
                    className="dl-check"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 9,
                      background: doneToday ? h.c : 'var(--dl-surface)',
                      borderColor: doneToday ? h.c : 'var(--dl-line-2)',
                    }}
                  >
                    {doneToday && <Check size={15} strokeWidth={3} />}
                  </div>
                  <div style={{ flex: 1, marginLeft: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{h.n}</div>
                    <div className="dl-muted" style={{ fontSize: 12 }}>{h.sub}</div>
                  </div>
                  {editHabits ? (
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: `${h.c}26`,
                        color: h.c,
                      }}
                    >
                      Edit
                    </span>
                  ) : h.streak > 0 ? (
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#ffb36b',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                      }}
                    >
                      <Flame size={13} /> {h.streak}d
                    </span>
                  ) : (
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--dl-ink-3)' }}>New</span>
                  )}
                </div>

                <div className="dl-habit-wk">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, idx) => (
                    <span
                      key={idx}
                      className={h.week[idx] ? 'on' : ''}
                      style={{ ['--habit-col' as string]: h.c }}
                    >
                      {letter}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Today's list + Focus timer */}
      <div className="dl-grid-2">
        <div className="dl-card">
          <div className="dl-between">
            <div>
              <h2>Today's list</h2>
              <div className="dl-sub">
                {doneCount} of {state.tasks.length} done · about {fmtMin(remainMin)} of work left
              </div>
            </div>
            <strong style={{ fontSize: 15 }}>{taskPct}%</strong>
          </div>
          <div className="dl-bar" style={{ margin: '12px 0 14px' }}>
            <i
              style={{
                width: `${taskPct}%`,
                background: 'linear-gradient(90deg, #5f78ff, #a46bff)',
              }}
            />
          </div>

          <form
            className="dl-row"
            style={{ marginBottom: 14 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaskVal.trim()) return;
              addTask(newTaskVal);
              setNewTaskVal('');
            }}
          >
            <input
              value={newTaskVal}
              onChange={(e) => setNewTaskVal(e.target.value)}
              placeholder="Add a task and press Enter…"
              style={{ flex: 1 }}
            />
            <button type="submit" className="dl-btn" style={{ padding: '10px 16px' }}>
              Add
            </button>
          </form>

          {state.tasks.length === 0 ? (
            <div className="dl-muted" style={{ fontSize: 13, padding: '16px 0' }}>
              No tasks yet. Add your first task above.
            </div>
          ) : (
            <>
              <div
                className="dl-between dl-muted"
                style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 6 }}
              >
                <span>TOP THREE</span>
                <span>★ star to promote</span>
              </div>
              {topTasks.map((t, idx) => (
                <div key={t.id} className={`dl-task ${t.done ? 'done' : ''}`}>
                  <button className={`dl-check ${t.done ? 'on' : ''}`} onClick={() => toggleTask(t.id)}>
                    {t.done && <Check size={13} strokeWidth={3} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="dl-task-title" style={{ fontWeight: 500 }}>
                      {idx + 1}. {t.t}
                    </div>
                    <div className="dl-row dl-muted" style={{ fontSize: 12, marginTop: 2 }}>
                      <span className="dl-dot" style={{ background: t.col }} />
                      {t.cat} · {fmtMin(t.m)}
                    </div>
                  </div>
                  <button
                    onClick={() => starTask(t.id)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: t.star ? 'var(--dl-amber)' : 'var(--dl-ink-3)',
                      cursor: 'pointer',
                    }}
                  >
                    <Star size={16} fill={t.star ? 'currentColor' : 'none'} />
                  </button>
                </div>
              ))}

              <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', margin: '14px 0 6px' }}>
                LATER TODAY
              </div>
              {(showAllTasks ? laterTasks : laterTasks.slice(0, 3)).map((t) => (
                <div key={t.id} className={`dl-task ${t.done ? 'done' : ''}`}>
                  <button className={`dl-check ${t.done ? 'on' : ''}`} onClick={() => toggleTask(t.id)}>
                    {t.done && <Check size={13} strokeWidth={3} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="dl-task-title" style={{ fontWeight: 500 }}>{t.t}</div>
                    <div className="dl-row dl-muted" style={{ fontSize: 12, marginTop: 2 }}>
                      <span className="dl-dot" style={{ background: t.col }} />
                      {t.cat} · {fmtMin(t.m)}
                    </div>
                  </div>
                  <button
                    onClick={() => starTask(t.id)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: t.star ? 'var(--dl-amber)' : 'var(--dl-ink-3)',
                      cursor: 'pointer',
                    }}
                    title="Promote to Top Three"
                  >
                    <Star size={15} fill={t.star ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => deleteTask(t.id)}
                    style={{
                      border: 0,
                      background: 'transparent',
                      color: 'var(--dl-ink-3)',
                      cursor: 'pointer',
                    }}
                    title="Delete task"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              {laterTasks.length > 3 && (
                <button
                  className="dl-btn"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
                  onClick={() => setShowAllTasks((v) => !v)}
                >
                  {showAllTasks ? 'Show fewer' : `See all ${state.tasks.length}`} <ChevronRight size={15} />
                </button>
              )}
            </>
          )}
        </div>

        {/* Focus timer */}
        <div className="dl-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-mint-soft)', color: 'var(--dl-mint)' }}>
              <Clock size={18} />
            </div>
            <div>
              <h2>Focus timer</h2>
              <div className="dl-sub">
                {state.sessions} of {state.sessionGoal} sessions · {state.sessions * 25}m today
              </div>
            </div>
          </div>

          <div className="dl-tabs" style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <button className={timerMode === 25 ? 'on' : ''} onClick={() => setTimerMode(25)}>
              25 min sprint
            </button>
            <button className={timerMode === 50 ? 'on' : ''} onClick={() => setTimerMode(50)}>
              50 min deep
            </button>
          </div>

          <div style={{ display: 'grid', placeItems: 'center', margin: '18px 0' }}>
            <div style={{ position: 'relative', width: 220, height: 220 }}>
              <svg viewBox="0 0 230 230" width="220" height="220">
                <circle cx="115" cy="115" r="98" fill="none" stroke="var(--dl-line)" strokeWidth="10" />
                <circle
                  cx="115"
                  cy="115"
                  r="98"
                  fill="none"
                  stroke="#22b883"
                  strokeWidth="10"
                  strokeLinecap="round"
                  transform="rotate(-90 115 115)"
                  strokeDasharray={`${timerProgress} 616`}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.1em' }}>
                  {timerRunning ? 'FOCUS' : 'READY'}
                </span>
                <span className="dl-display" style={{ fontSize: 48, lineHeight: 1.05 }}>
                  {pad2(Math.floor(timerLeft / 60))}:{pad2(timerLeft % 60)}
                </span>
                <span className="dl-muted" style={{ fontSize: 12 }}>of {timerMode} min</span>
              </div>
            </div>
          </div>

          <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 6 }}>
            WORKING ON
          </div>
          <select value={workingOnId ?? ''} onChange={(e) => setWorkingOnId(Number(e.target.value))}>
            {pendingTasks.length === 0 ? (
              <option value="">Free focus session</option>
            ) : (
              pendingTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  ★ {t.t}
                </option>
              ))
            )}
          </select>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6, marginTop: 14 }}>
            {Array.from({ length: state.sessionGoal }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: 5,
                  borderRadius: 4,
                  background: i < state.sessions ? 'var(--dl-mint)' : 'var(--dl-line)',
                }}
              />
            ))}
          </div>

          <div className="dl-row" style={{ marginTop: 16 }}>
            <button
              className="dl-btn mint"
              style={{ flex: 1, justifyContent: 'center', padding: '12px' }}
              onClick={toggleTimer}
            >
              {timerRunning ? <Pause size={16} /> : <Play size={16} />}
              {timerRunning ? 'Pause' : 'Start session'}
            </button>
            <button className="dl-btn" style={{ padding: '12px' }} onClick={resetTimer}>
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 6. Mood + This Week */}
      <div className="dl-grid-2">
        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-coral-soft)', color: 'var(--dl-coral)' }}>
              <Heart size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <h2>How are you today?</h2>
              <div className="dl-sub">One tap. It shapes the tip you get back.</div>
            </div>
            <button className="dl-btn" onClick={() => navigate('journal')}>
              Journal <ArrowUpRight size={14} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 8,
              background: 'var(--dl-surface-2)',
              borderRadius: 16,
              padding: 10,
            }}
          >
            {MOOD_LABELS.map((label, idx) => {
              const active = state.moods30[state.moods30.length - 1] === idx + 1;
              return (
                <button
                  key={label}
                  onClick={() => setMood(idx + 1)}
                  style={{
                    border: active ? `1px solid ${MOOD_COLORS[idx]}` : '1px solid transparent',
                    background: active ? 'var(--dl-surface)' : 'transparent',
                    borderRadius: 12,
                    padding: '9px 4px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 7,
                    color: active ? 'var(--dl-ink)' : 'var(--dl-ink-3)',
                    fontSize: 12,
                    fontWeight: active ? 600 : 500,
                  }}
                >
                  <svg width="26" height="14" viewBox="0 0 26 14">
                    {[0, 1, 2, 3, 4].map((bar) => (
                      <rect
                        key={bar}
                        x={bar * 6}
                        y={12 - (bar + 1) * 2.2}
                        width="3"
                        height={(bar + 1) * 2.2}
                        rx="1"
                        fill={bar <= idx ? MOOD_COLORS[idx] : 'var(--dl-line-2)'}
                      />
                    ))}
                  </svg>
                  {label}
                </button>
              );
            })}
          </div>

          <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', margin: '16px 0 8px' }}>
            LAST SEVEN DAYS
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
            {state.moods30.slice(-7).map((m, i) => {
              const dayNames = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Today'];
              return (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div
                    style={{
                      height: 46,
                      borderRadius: 12,
                      background: m ? MOOD_COLORS[m - 1] : 'var(--dl-surface-2)',
                      border: '1px solid var(--dl-line)',
                      opacity: m ? 0.9 : 1,
                    }}
                  />
                  <div
                    style={{
                      fontSize: 11,
                      marginTop: 5,
                      color: i === 6 ? 'var(--dl-primary-2)' : 'var(--dl-ink-3)',
                      fontWeight: i === 6 ? 700 : 500,
                    }}
                  >
                    {dayNames[i]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-primary-soft)', color: 'var(--dl-primary-2)' }}>
              <Clock size={18} />
            </div>
            <div>
              <h2>This week</h2>
              <div className="dl-sub">
                {focusTotal.toFixed(1)}h of focus · {(focusTotal / 7).toFixed(1)}h a day
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 10,
              height: 185,
              marginTop: 10,
            }}
          >
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => {
              const val = state.weekFocus[i] || 0;
              const hPct = Math.round((val / maxFocus) * 100);
              const isToday = i === 4;
              return (
                <div
                  key={d}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    height: '100%',
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      width: '100%',
                      background: 'var(--dl-surface-2)',
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'flex-end',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: `${hPct}%`,
                        background: isToday
                          ? 'var(--dl-primary)'
                          : 'linear-gradient(180deg, #9ccaff, #6aa8f5)',
                        borderRadius: '10px 10px 0 0',
                        transition: 'height 0.3s ease',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: 11.5, color: isToday ? 'var(--dl-primary-2)' : 'var(--dl-ink-3)' }}>
                    {d}
                  </span>
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      padding: isToday ? '2px 7px' : '2px 0',
                      borderRadius: 999,
                      background: isToday ? 'var(--dl-primary)' : 'transparent',
                      color: isToday ? '#fff' : 'var(--dl-ink)',
                    }}
                  >
                    {21 + i}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7. Needs attention (Full Width) */}
      <div className="dl-card dl-card-gap">
        <div className="dl-card-hd">
          <div className="dl-ico" style={{ background: 'var(--dl-coral-soft)', color: 'var(--dl-coral)' }}>
            <Bell size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <h2>Needs attention</h2>
            <div className="dl-sub">
              {pendingAttention
                ? `${pendingAttention} things from Money, Family and Plans`
                : 'All clear — nothing needs attention right now'}
            </div>
          </div>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              background: 'var(--dl-surface-2)',
              border: '1px solid var(--dl-line)',
            }}
          >
            +{pendingAttention}
          </span>
        </div>

        {state.attention.length === 0 ? (
          <div className="dl-muted" style={{ fontSize: 13, padding: '12px 0' }}>
            Bills, plant watering, and chores that need attention will show up here.
          </div>
        ) : (
          state.attention.map((a) => (
            <div
              key={a.id}
              className="dl-between"
              style={{ padding: '11px 0', borderBottom: '1px solid var(--dl-line)' }}
            >
              <div className="dl-row">
                <div
                  className="dl-ico"
                  style={{
                    width: 34,
                    height: 34,
                    background:
                      a.kind === 'water'
                        ? 'var(--dl-mint-soft)'
                        : a.kind === 'chore'
                        ? 'var(--p-lavender)'
                        : 'var(--dl-amber-soft)',
                    color:
                      a.kind === 'water'
                        ? 'var(--dl-mint)'
                        : a.kind === 'chore'
                        ? '#a78bfa'
                        : 'var(--dl-amber)',
                  }}
                >
                  {a.kind === 'water' ? (
                    <Droplets size={15} />
                  ) : a.kind === 'chore' ? (
                    <Sparkles size={15} />
                  ) : (
                    <Wallet size={15} />
                  )}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{a.n}</div>
                  <div className="dl-muted" style={{ fontSize: 12 }}>{a.s}</div>
                </div>
              </div>
              <button className="dl-btn" disabled={a.done} onClick={() => resolveAttention(a.id)}>
                <Check size={14} />
                {a.kind === 'water'
                  ? 'Watered'
                  : a.kind === 'chore'
                  ? 'Done'
                  : a.done
                  ? 'Paid'
                  : 'Mark as paid'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
