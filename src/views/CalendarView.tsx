import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';
import { DEMO_TODAY_KEY, dkey, pad2 } from '../utils/parser';
import type { CalendarEvent } from '../types/planner';

const CAL_COL: Record<CalendarEvent['c'], string> = {
  work: '#3b82f6',
  me: '#8b5cf6',
  family: '#ec4899',
  health: '#10b981',
  money: '#f59e0b',
  trips: '#f43f5e',
};

const CAL_LABELS: Record<CalendarEvent['c'], string> = {
  work: 'Work',
  me: 'Me',
  family: 'Family',
  health: 'Health',
  money: 'Money',
  trips: 'Trips',
};

export const CalendarView: React.FC = () => {
  const { state, navCalMonth, addEvent, updateEvent, deleteEvent, toggleEventDone } = usePlanner();
  const [mode, setMode] = useState<'month' | 'week'>('month');
  const [hiddenCats, setHiddenCats] = useState<Set<CalendarEvent['c']>>(new Set());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [expandedEvId, setExpandedEvId] = useState<number | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evCat, setEvCat] = useState<CalendarEvent['c']>('work');
  const [evTime, setEvTime] = useState('');
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => new Date(2026, 11, 21)); // Mon 21 Dec 2026

  const y = state.calY;
  const m = state.calM;
  const firstDay = (new Date(y, m, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const prevMonthDays = new Date(y, m, 0).getDate();

  const cells: { d: number; out?: boolean; key?: string }[] = [];
  for (let i = 0; i < firstDay; i++) {
    const prevM = m === 0 ? 11 : m - 1;
    const prevY = m === 0 ? y - 1 : y;
    const dayNum = prevMonthDays - firstDay + 1 + i;
    cells.push({ d: dayNum, out: true, key: dkey(prevY, prevM, dayNum) });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ d, key: dkey(y, m, d) });
  }
  let nextD = 1;
  while (cells.length % 7 !== 0) {
    const nextM = m === 11 ? 0 : m + 1;
    const nextY = m === 11 ? y + 1 : y;
    cells.push({ d: nextD, out: true, key: dkey(nextY, nextM, nextD) });
    nextD++;
  }

  const monthName = new Date(y, m, 1).toLocaleDateString('en-GB', { month: 'long' });
  const visibleEvents = state.events.filter((e) => !hiddenCats.has(e.c));
  const upcoming = visibleEvents
    .filter((e) => e.d >= DEMO_TODAY_KEY)
    .sort((a, b) => a.d.localeCompare(b.d))
    .slice(0, 4);
  const undatedTasks = state.tasks.filter((t) => !t.done).slice(0, 4);

  const toggleCat = (cat: CalendarEvent['c']) => {
    setHiddenCats((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  // Compute 7 days of current week view
  const weekDates = Array.from({ length: 7 }).map((_, idx) => {
    const dt = new Date(weekAnchor);
    dt.setDate(weekAnchor.getDate() + idx);
    return {
      label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx],
      day: dt.getDate(),
      monthShort: dt.toLocaleDateString('en-GB', { month: 'short' }),
      key: dkey(dt.getFullYear(), dt.getMonth(), dt.getDate()),
    };
  });

  const weekRangeTitle =
    weekDates[0].monthShort === weekDates[6].monthShort
      ? `${weekDates[0].day} – ${weekDates[6].day} ${weekDates[0].monthShort}`
      : `${weekDates[0].day} ${weekDates[0].monthShort} – ${weekDates[6].day} ${weekDates[6].monthShort}`;

  const shiftWeek = (delta: number) => {
    setWeekAnchor((prev) => {
      const d = new Date(prev);
      d.setDate(prev.getDate() + delta * 7);
      return d;
    });
  };

  const jumpToToday = () => {
    setWeekAnchor(new Date(2026, 11, 21));
  };

  const selectedDateObj = selectedDate ? new Date(`${selectedDate}T12:00:00`) : null;
  const selectedWeekday = selectedDateObj
    ? selectedDateObj.toLocaleDateString('en-GB', { weekday: 'long' })
    : '';
  const selectedFullDate = selectedDateObj
    ? selectedDateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';
  const selectedDayEvents = selectedDate
    ? visibleEvents.filter((e) => e.d === selectedDate)
    : [];

  const hours = Array.from({ length: 16 }, (_, i) => i + 7); // 07:00 .. 22:00

  return (
    <div>
      <HeroBanner scene="calendar">
        <div className="dl-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1>
              {mode === 'month' ? (
                <>
                  {monthName}{' '}
                  <span style={{ fontSize: 28, fontFamily: 'var(--font-dl)', fontWeight: 500, opacity: 0.85 }}>
                    {y}
                  </span>
                </>
              ) : (
                weekRangeTitle
              )}
            </h1>
            <p className="dl-hero-sub">
              {upcoming[0] ? `${upcoming[0].t}${upcoming[0].time ? `, ${upcoming[0].time}` : ''}` : 'Tap any date to schedule'}
            </p>
          </div>

          <div className="dl-row">
            <div className="dl-hero-tabs">
              <button className={mode === 'month' ? 'on' : ''} onClick={() => setMode('month')}>
                Month
              </button>
              <button className={mode === 'week' ? 'on' : ''} onClick={() => setMode('week')}>
                Week
              </button>
            </div>
            <button
              className="dl-chip"
              style={{ width: 38, height: 38, padding: 0, justifyContent: 'center' }}
              onClick={() => (mode === 'month' ? navCalMonth(-1) : shiftWeek(-1))}
              title="Previous"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className="dl-chip"
              style={{ width: 38, height: 38, padding: 0, justifyContent: 'center' }}
              onClick={() => (mode === 'month' ? navCalMonth(1) : shiftWeek(1))}
              title="Next"
            >
              <ChevronRight size={16} />
            </button>
            {mode === 'week' && (
              <button className="dl-chip" onClick={jumpToToday}>
                Today
              </button>
            )}
          </div>
        </div>
      </HeroBanner>

      {mode === 'month' ? (
        <div className="dl-card dl-card-gap" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="dl-cal-grid">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="dl-cal-dh">{d}</div>
            ))}
          </div>

          <div className="dl-cal-grid">
            {cells.map((c, idx) => {
              const evs = c.key ? visibleEvents.filter((e) => e.d === c.key) : [];
              const isToday = c.key === DEMO_TODAY_KEY;
              return (
                <div
                  key={idx}
                  className={`dl-cal-cell ${c.out ? 'out' : ''} ${isToday ? 'today' : ''}`}
                  onClick={() => {
                    if (c.key) {
                      setSelectedDate(c.key);
                      setEvTime('');
                    }
                  }}
                >
                  <span className="dl-cal-day">{c.d}</span>
                  {isToday && (
                    <div className="dl-cal-ev" style={{ color: 'var(--dl-primary-2)', fontWeight: 600 }}>
                      {state.blocks.length} plans
                    </div>
                  )}
                  {evs.slice(0, 3).map((e) => (
                    <div key={e.id} className="dl-cal-ev">
                      <i style={{ background: CAL_COL[e.c] }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {e.t}
                      </span>
                    </div>
                  ))}
                  {evs.length > 3 && (
                    <div className="dl-cal-ev dl-muted">+{evs.length - 3} more</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Category filter legend */}
          <div
            style={{
              display: 'flex',
              gap: 16,
              justifyContent: 'center',
              padding: 14,
              borderTop: '1px solid var(--dl-line)',
              flexWrap: 'wrap',
            }}
          >
            {(Object.keys(CAL_COL) as CalendarEvent['c'][]).map((k) => {
              const hidden = hiddenCats.has(k);
              return (
                <button
                  key={k}
                  onClick={() => toggleCat(k)}
                  style={{
                    border: 0,
                    background: 'transparent',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    fontSize: 13,
                    color: hidden ? 'var(--dl-ink-3)' : 'var(--dl-ink)',
                    opacity: hidden ? 0.45 : 1,
                  }}
                >
                  <span className="dl-dot" style={{ background: CAL_COL[k], width: 9, height: 9 }} />
                  {CAL_LABELS[k]}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Week View matching Reference Image 3 */
        <div className="dl-card dl-card-gap" style={{ padding: '16px 16px 10px', overflowX: 'auto' }}>
          {/* Day Headers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '64px repeat(7, minmax(105px, 1fr))',
              gap: 8,
              paddingBottom: 12,
            }}
          >
            <div />
            {weekDates.map((wd) => {
              const isToday = wd.key === DEMO_TODAY_KEY;
              return (
                <div key={wd.key} style={{ textAlign: 'center' }}>
                  <div className="dl-muted" style={{ fontSize: 12 }}>{wd.label}</div>
                  <div
                    style={{
                      display: 'inline-grid',
                      placeItems: 'center',
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      marginTop: 4,
                      fontWeight: 700,
                      fontSize: 15,
                      background: isToday ? 'var(--dl-primary)' : 'transparent',
                      color: isToday ? '#fff' : 'var(--dl-ink)',
                    }}
                  >
                    {wd.day}
                  </div>
                </div>
              );
            })}
          </div>

          {/* All Day Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '64px repeat(7, minmax(105px, 1fr))',
              gap: 8,
              padding: '8px 0 12px',
              borderBottom: '1px solid var(--dl-line)',
              alignItems: 'stretch',
            }}
          >
            <div className="dl-muted" style={{ fontSize: 12, display: 'flex', alignItems: 'center' }}>
              All day
            </div>
            {weekDates.map((wd) => {
              const allDayEvs = visibleEvents.filter((e) => e.d === wd.key && e.allDay);
              return (
                <div
                  key={wd.key}
                  onClick={() => setSelectedDate(wd.key)}
                  style={{
                    background: 'var(--dl-surface-2)',
                    borderRadius: 12,
                    padding: 6,
                    minHeight: 38,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    cursor: 'pointer',
                  }}
                >
                  {allDayEvs.map((ev) => (
                    <button
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleEventDone(ev.id);
                      }}
                      style={{
                        border: `1px solid ${CAL_COL[ev.c]}55`,
                        background: `${CAL_COL[ev.c]}24`,
                        borderRadius: 8,
                        padding: '5px 8px',
                        fontSize: 12,
                        fontWeight: 600,
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        textDecoration: ev.done ? 'line-through' : 'none',
                        opacity: ev.done ? 0.55 : 1,
                      }}
                    >
                      <span
                        style={{
                          width: 13,
                          height: 13,
                          borderRadius: 4,
                          border: `1.5px solid ${CAL_COL[ev.c]}`,
                          display: 'inline-grid',
                          placeItems: 'center',
                          flexShrink: 0,
                          background: ev.done ? CAL_COL[ev.c] : 'transparent',
                          color: '#fff',
                        }}
                      >
                        {ev.done && <Check size={9} strokeWidth={3} />}
                      </span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ev.t}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Hourly 07:00 - 22:00 Timegrid */}
          <div>
            {hours.map((hr) => {
              const hrPrefix = `${pad2(hr)}:`;
              return (
                <div
                  key={hr}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '64px repeat(7, minmax(105px, 1fr))',
                    gap: 8,
                    minHeight: 46,
                    borderBottom: '1px solid rgba(128,140,175,0.12)',
                  }}
                >
                  <div className="dl-muted" style={{ fontSize: 12, paddingTop: 6 }}>
                    {pad2(hr)}:00
                  </div>
                  {weekDates.map((wd) => {
                    const slotEvs = visibleEvents.filter(
                      (e) => !e.allDay && e.d === wd.key && (e.time || '09:00').startsWith(hrPrefix)
                    );
                    return (
                      <div
                        key={wd.key}
                        onClick={() => {
                          setSelectedDate(wd.key);
                          setEvTime(`${pad2(hr)}:00`);
                        }}
                        style={{
                          padding: '3px 2px',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 3,
                        }}
                      >
                        {slotEvs.map((ev) => (
                          <div
                            key={ev.id}
                            style={{
                              background: `${CAL_COL[ev.c]}33`,
                              borderLeft: `3px solid ${CAL_COL[ev.c]}`,
                              borderRadius: 8,
                              padding: '4px 7px',
                              fontSize: 11.5,
                              fontWeight: 600,
                            }}
                          >
                            <span style={{ color: CAL_COL[ev.c], marginRight: 5 }}>
                              {ev.time}
                            </span>
                            {ev.t}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Coming up & Needs a date */}
      <div className="dl-grid-2">
        <div className="dl-card">
          <div className="dl-between" style={{ marginBottom: 12 }}>
            <h2>Coming up</h2>
            <ArrowUpRight size={17} className="dl-muted" />
          </div>
          {upcoming.length === 0 ? (
            <div className="dl-muted" style={{ fontSize: 13 }}>No upcoming events scheduled.</div>
          ) : (
            upcoming.map((e) => (
              <div
                key={e.id}
                className="dl-row"
                style={{ padding: '10px 0', borderBottom: '1px solid var(--dl-line)' }}
              >
                <div style={{ width: 3, height: 32, borderRadius: 3, background: CAL_COL[e.c] }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{e.t}</div>
                  <div className="dl-muted" style={{ fontSize: 12 }}>
                    {e.d === '2026-12-25' ? 'Tomorrow' : e.d}
                    {e.time ? `, ${e.time}` : ''}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="dl-card">
          <div className="dl-between" style={{ marginBottom: 6 }}>
            <h2>Needs a date</h2>
            <ArrowUpRight size={17} className="dl-muted" />
          </div>
          <div className="dl-display" style={{ fontSize: 30, marginBottom: 10 }}>
            {state.tasks.filter((t) => !t.done).length} tasks
          </div>
          {undatedTasks.map((t) => (
            <div
              key={t.id}
              className="dl-sug"
              style={{ marginBottom: 8 }}
              onClick={() => setSelectedDate(DEMO_TODAY_KEY)}
            >
              <span className="dl-dot" style={{ background: t.col, width: 8, height: 8 }} />
              <span style={{ fontWeight: 500, fontSize: 13.5 }}>{t.t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Date Slide-Over Drawer (matching Reference Image 2) */}
      {selectedDate && (
        <div className="dl-drawer-backdrop" onClick={() => setSelectedDate(null)}>
          <div className="dl-drawer" style={{ padding: 24 }} onClick={(e) => e.stopPropagation()}>
            <div className="dl-between" style={{ alignItems: 'flex-start', marginBottom: 18 }}>
              <div>
                <h2 className="dl-display" style={{ fontSize: 38, lineHeight: 1.05, margin: 0 }}>
                  {selectedWeekday}
                </h2>
                <div className="dl-muted" style={{ fontSize: 13.5, marginTop: 4 }}>
                  {selectedFullDate}
                </div>
              </div>
              <button
                onClick={() => setSelectedDate(null)}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  border: '1px solid var(--dl-line)',
                  background: 'var(--dl-surface-2)',
                  color: 'var(--dl-ink)',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={17} />
              </button>
            </div>

            {/* Pill Add Something + Blue Circular + */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!evTitle.trim()) return;
                addEvent({
                  d: selectedDate,
                  t: evTitle.trim(),
                  c: evCat,
                  time: evTime || undefined,
                  allDay: !evTime,
                });
                setEvTitle('');
              }}
              style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}
            >
              <input
                autoFocus
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Add something"
                style={{
                  flex: 1,
                  borderRadius: 999,
                  padding: '12px 18px',
                  fontSize: 14,
                }}
              />
              <button
                type="submit"
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  border: 0,
                  background: 'var(--dl-primary)',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Plus size={18} />
              </button>
            </form>

            {/* Category pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
              {(Object.keys(CAL_COL) as CalendarEvent['c'][]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`dl-btn ${evCat === k ? 'primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 11.5, borderRadius: 999 }}
                  onClick={() => setEvCat(k)}
                >
                  <span className="dl-dot" style={{ background: CAL_COL[k] }} />
                  {CAL_LABELS[k]}
                </button>
              ))}
            </div>

            {/* Events for selected date */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
              {selectedDayEvents.length === 0 ? (
                <div className="dl-muted" style={{ fontSize: 13 }}>
                  Nothing scheduled for this day yet.
                </div>
              ) : (
                selectedDayEvents.map((ev) => {
                  const expanded = expandedEvId === ev.id;
                  return (
                    <div
                      key={ev.id}
                      style={{
                        background: 'var(--dl-surface-2)',
                        border: '1px solid var(--dl-line)',
                        borderRadius: 16,
                        padding: '12px 14px',
                      }}
                    >
                      <div
                        className="dl-between"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setExpandedEvId(expanded ? null : ev.id)}
                      >
                        <div className="dl-row" style={{ gap: 12 }}>
                          <div
                            style={{
                              width: 3,
                              height: 32,
                              borderRadius: 3,
                              background: CAL_COL[ev.c],
                            }}
                          />
                          <div>
                            <div
                              style={{
                                fontWeight: 700,
                                fontSize: 14,
                                textDecoration: ev.done ? 'line-through' : 'none',
                                opacity: ev.done ? 0.55 : 1,
                              }}
                            >
                              {ev.t}
                            </div>
                            <div className="dl-muted" style={{ fontSize: 12 }}>
                              {ev.time ? ev.time : 'All day'} · {CAL_LABELS[ev.c]}
                            </div>
                          </div>
                        </div>
                        <ChevronDown
                          size={16}
                          className="dl-muted"
                          style={{
                            transform: expanded ? 'rotate(180deg)' : 'none',
                            transition: 'transform 0.15s',
                          }}
                        />
                      </div>

                      {expanded && (
                        <div
                          style={{
                            marginTop: 12,
                            paddingTop: 12,
                            borderTop: '1px solid var(--dl-line)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 10,
                          }}
                        >
                          <input
                            value={ev.t}
                            onChange={(e) => updateEvent(ev.id, { t: e.target.value })}
                            placeholder="Event title…"
                            style={{ padding: '8px 11px', fontSize: 13 }}
                          />
                          <div className="dl-row">
                            <input
                              type="time"
                              value={ev.time || ''}
                              onChange={(e) =>
                                updateEvent(ev.id, {
                                  time: e.target.value || undefined,
                                  allDay: !e.target.value,
                                })
                              }
                              style={{ flex: 1, padding: '7px 10px', fontSize: 13 }}
                            />
                            <button
                              type="button"
                              className={`dl-btn ${ev.allDay ? 'primary' : ''}`}
                              style={{ padding: '7px 11px', fontSize: 12 }}
                              onClick={() =>
                                updateEvent(ev.id, { allDay: true, time: undefined })
                              }
                            >
                              All day
                            </button>
                          </div>
                          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                            {(Object.keys(CAL_COL) as CalendarEvent['c'][]).map((k) => (
                              <button
                                key={k}
                                type="button"
                                className={`dl-btn ${ev.c === k ? 'primary' : ''}`}
                                style={{ padding: '4px 9px', fontSize: 11, borderRadius: 999 }}
                                onClick={() => updateEvent(ev.id, { c: k })}
                              >
                                <span className="dl-dot" style={{ background: CAL_COL[k] }} />
                                {CAL_LABELS[k]}
                              </button>
                            ))}
                          </div>
                          <div className="dl-between">
                            <button
                              type="button"
                              className="dl-btn danger"
                              style={{ padding: '6px 11px', fontSize: 12 }}
                              onClick={() => {
                                deleteEvent(ev.id);
                                setExpandedEvId(null);
                              }}
                            >
                              <Trash2 size={13} /> Delete
                            </button>
                            <button
                              type="button"
                              className="dl-btn mint"
                              style={{ padding: '6px 11px', fontSize: 12 }}
                              onClick={() => toggleEventDone(ev.id)}
                            >
                              <Check size={13} /> {ev.done ? 'Reopen' : 'Mark done'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Do one of these too? */}
            {undatedTasks.length > 0 && (
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>
                  Do one of these too?
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {undatedTasks.map((t) => (
                    <button
                      key={t.id}
                      className="dl-btn"
                      style={{ borderRadius: 999, padding: '7px 13px', fontSize: 12.5 }}
                      onClick={() =>
                        addEvent({
                          d: selectedDate,
                          t: t.t,
                          c: 'work',
                          allDay: true,
                        })
                      }
                    >
                      <Plus size={13} /> {t.t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
