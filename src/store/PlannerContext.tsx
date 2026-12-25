import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AssistantMsg,
  CalendarEvent,
  Expense,
  Goal,
  JournalEntry,
  PlannerState,
  RouteId,
  SlotFiveMode,
  TimeOfDay,
  TimelineBlock,
  WeatherKind,
} from '../types/planner';
import { CATEGORY_COLORS, FRESH_STATE, SEED_STATE } from '../data/seed';
import {
  buildAssistantReply,
  createTaskObject,
  DEMO_TODAY_KEY,
  pad2,
  parseQuickInput,
  type QuickCategory,
} from '../utils/parser';

const STORAGE_KEY = 'dpp-pro-v2';

function loadInitialState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tasks)) {
        return { ...structuredClone(FRESH_STATE), ...parsed };
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return structuredClone(FRESH_STATE);
}

function parseHash(): RouteId {
  const raw = window.location.hash.replace('#', '').trim() as RouteId;
  const valid: RouteId[] = [
    'today',
    'calendar',
    'garden',
    'yoga',
    'athlete',
    'student',
    'travel',
    'plans',
    'health',
    'money',
    'family',
    'library',
    'journal',
    'account',
  ];
  if (valid.includes(raw)) return raw;
  return 'today';
}

interface PlannerContextValue {
  state: PlannerState;
  route: RouteId;
  navigate: (r: RouteId) => void;
  toast: string | null;
  showToast: (msg: string) => void;

  // Panel & Modals
  asideOpen: boolean;
  setAsideOpen: (v: boolean) => void;
  asideTab: 'assistant' | 'notes';
  setAsideTab: (t: 'assistant' | 'notes') => void;
  quickAddOpen: boolean;
  setQuickAddOpen: (v: boolean) => void;
  commandBarOpen: boolean;
  setCommandBarOpen: (v: boolean) => void;
  closeDayOpen: boolean;
  setCloseDayOpen: (v: boolean) => void;
  editingBlockId: number | null;
  setEditingBlockId: (id: number | null) => void;

  // Assistant Chat
  messages: AssistantMsg[];
  sendAssistant: (text: string) => void;
  clearAssistant: () => void;

  // Focus Timer
  timerMode: 25 | 50;
  timerLeft: number;
  timerRunning: boolean;
  workingOnId: number | null;
  setWorkingOnId: (id: number | null) => void;
  setTimerMode: (m: 25 | 50) => void;
  toggleTimer: () => void;
  resetTimer: () => void;

  // Actions
  toggleTheme: () => void;
  setTheme: (t: 'dark' | 'light') => void;
  setSlotFiveMode: (m: SlotFiveMode) => void;
  setSky: (time: TimeOfDay, weather: WeatherKind) => void;
  resetDemo: () => void;
  deleteAccount: () => void;
  exportBackup: () => void;
  importBackup: (file: File) => void;

  // Domain Mutations
  submitQuickAdd: (text: string, cat?: QuickCategory) => void;
  addWater: () => void;
  undoWater: () => void;
  addPages: (delta: number) => void;
  setBookPage: (page: number) => void;
  finishBook: () => void;
  toggleTask: (id: number) => void;
  starTask: (id: number) => void;
  addTask: (title: string, cat?: string, mins?: number) => void;
  deleteTask: (id: number) => void;
  toggleHabit: (id: string) => void;
  addHabit: (name: string, sub: string, color: string) => void;
  updateHabit: (id: string, patch: { n?: string; sub?: string; c?: string }) => void;
  deleteHabit: (id: string) => void;
  resolveAttention: (id: number) => void;
  setMood: (val: number) => void;
  saveGratitude: (vals: [string, string, string], dateKey?: string) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id'>) => void;
  updateJournalEntry: (id: number, patch: Partial<JournalEntry>) => void;
  deleteJournalEntry: (id: number) => void;

  updateBlock: (id: number, patch: Partial<TimelineBlock>) => void;
  addBlock: (block: Omit<TimelineBlock, 'id'>) => void;
  deleteBlock: (id: number) => void;
  shiftLateBlocks: (minutes: number) => void;
  autoPlanDay: () => string;

  addNote: (text: string) => void;
  deleteNote: (id: number) => void;

  navCalMonth: (delta: number) => void;
  addEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: number, patch: Partial<CalendarEvent>) => void;
  deleteEvent: (id: number) => void;
  toggleEventDone: (id: number) => void;

  selectGoal: (idx: number) => void;
  toggleGoalStep: (goalId: number, stepId: number) => void;
  addGoal: (name: string, sub: string) => void;
  toggleTripItem: (tripId: number, itemId: number) => void;
  moveWeekChip: (chipId: number, dayIdx: number) => void;
  addWeekChip: (title: string, dayIdx: number) => void;
  markWeekReviewed: () => void;

  addExpense: (t: string, a: number, cat: Expense['cat']) => void;
  deleteExpense: (id: number) => void;
  addSavings: (goalId: number, amount: number) => void;
  addSavingsGoal: (name: string, target: number, monthly: number, color: string) => void;
  deleteSavingsGoal: (goalId: number) => void;
  updateBudgets: (daily: number, monthly: number) => void;

  toggleGymSet: (exId: number, setIdx: number) => void;
  passChore: (choreId: number) => void;
  toggleGiftIdea: (id: number) => void;
  nextSpanishCard: (gotIt: boolean) => void;
  waterGarden: () => void;
  toggleGardenPlot: (id: number) => void;
  setGardenGrow: (val: number) => void;
  setYogaPoseIdx: (idx: number) => void;
  setAthleteGoalMin: (val: number) => void;
  setStudentSubject: (subj: string) => void;
  nextStudentCard: () => void;
  setTravelMode: (m: 'Walk' | 'Tram or metro' | 'Taxi') => void;
  setTravelDay: (d: number) => void;
  reorderTravelStop: (id: number, dir: -1 | 1) => void;
  addTravelStop: (name: string) => void;

  updateProfile: (name: string, email: string, avatarUrl?: string) => void;
  updatePlanHours: (from: number, to: number) => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlannerState>(loadInitialState);
  const [route, setRoute] = useState<RouteId>(parseHash);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const [asideOpen, setAsideOpen] = useState(true);
  const [asideTab, setAsideTab] = useState<'assistant' | 'notes'>('assistant');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [closeDayOpen, setCloseDayOpen] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<number | null>(null);

  const [messages, setMessages] = useState<AssistantMsg[]>([]);
  const [timerMode, setTimerModeState] = useState<25 | 50>(25);
  const [timerLeft, setTimerLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [workingOnId, setWorkingOnId] = useState<number | null>(1);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  };

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
    document.body.setAttribute('data-theme', state.theme);
  }, [state]);

  // Hash navigation listener
  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Global keyboard shortcuts (N, Cmd+K, Escape)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        setQuickAddOpen(false);
        setCommandBarOpen(false);
        setCloseDayOpen(false);
        setEditingBlockId(null);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandBarOpen((v) => !v);
        return;
      }
      if (!typing && e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setQuickAddOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Focus timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setState((s) => ({
            ...s,
            sessions: s.sessions + 1,
            weekFocus: s.weekFocus.map((v, i) => (i === 3 ? +(v + timerMode / 60).toFixed(1) : v)),
          }));
          showToast('Focus session complete! +1 session logged');
          return timerMode * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerMode]);

  const navigate = (r: RouteId) => {
    window.location.hash = `#${r}`;
    setRoute(r);
  };

  const setTimerMode = (m: 25 | 50) => {
    setTimerRunning(false);
    setTimerModeState(m);
    setTimerLeft(m * 60);
  };

  const toggleTimer = () => setTimerRunning((r) => !r);
  const resetTimer = () => {
    setTimerRunning(false);
    setTimerLeft(timerMode * 60);
  };

  const toggleTheme = () =>
    setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));

  const setTheme = (theme: 'dark' | 'light') => setState((s) => ({ ...s, theme }));

  const setSlotFiveMode = (slotFiveMode: SlotFiveMode) => {
    setState((s) => ({ ...s, slotFiveMode }));
    navigate(slotFiveMode);
  };

  const setSky = (skyTime: TimeOfDay, skyWeather: WeatherKind) =>
    setState((s) => ({ ...s, skyTime, skyWeather }));

  const resetDemo = () => {
    const fresh = structuredClone(SEED_STATE);
    setState(fresh);
    setMessages([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    showToast('Demo day reset to initial state');
  };

  const deleteAccount = () => {
    const blank = structuredClone(FRESH_STATE);
    blank.theme = state.theme;
    setState(blank);
    setMessages([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blank));
    navigate('today');
    showToast('Account deleted — fresh start ready!');
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `day-planner-pro-backup-${DEMO_TODAY_KEY}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  };

  const importBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.tasks)) {
          setState({ ...structuredClone(SEED_STATE), ...parsed });
          showToast('Backup restored successfully');
        } else {
          showToast('Invalid backup file');
        }
      } catch {
        showToast('Could not parse backup JSON');
      }
    };
    reader.readAsText(file);
  };

  const addWater = () => {
    setState((s) => ({ ...s, water: Math.min(s.waterGoal + 4, s.water + 1) }));
    showToast('Logged 1 glass of water');
  };

  const undoWater = () => {
    setState((s) => ({ ...s, water: Math.max(0, s.water - 1) }));
  };

  const addPages = (delta: number) => {
    setState((s) => ({
      ...s,
      book: { ...s.book, p: Math.min(s.book.of, Math.max(0, s.book.p + delta)) },
    }));
    showToast(`+${delta} pages logged`);
  };

  const setBookPage = (page: number) => {
    setState((s) => ({
      ...s,
      book: { ...s.book, p: Math.min(s.book.of, Math.max(0, page)) },
    }));
  };

  const finishBook = () => {
    setState((s) => ({
      ...s,
      book: { ...s.book, p: s.book.of, booksDone: s.book.booksDone + 1 },
    }));
    showToast('Book marked as finished!');
  };

  const addTask = (title: string, cat = 'Work', mins = 25) => {
    if (!title.trim()) return;
    setState((s) => ({
      ...s,
      tasks: [createTaskObject(title.trim(), cat, mins), ...s.tasks],
    }));
    showToast(`Added task: ${title.trim()}`);
  };

  const toggleTask = (id: number) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const starTask = (id: number) => {
    setState((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, star: !t.star, top: !t.star } : t)),
    }));
  };

  const deleteTask = (id: number) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  };

  const toggleHabit = (id: string) => {
    const todayIdx = 3; // Thu 24 Dec in seed week (Mon=0..Sun=6)
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) => {
        if (h.id !== id) return h;
        const nextWeek = [...h.week];
        const nextDone = !nextWeek[todayIdx];
        nextWeek[todayIdx] = nextDone;
        return {
          ...h,
          week: nextWeek,
          streak: nextDone ? h.streak + 1 : Math.max(0, h.streak - 1),
        };
      }),
    }));
  };

  const addHabit = (name: string, sub: string, color: string) => {
    if (!name.trim()) return;
    setState((s) => ({
      ...s,
      habits: [
        ...s.habits,
        {
          id: `h-${Date.now()}`,
          n: name.trim(),
          sub: sub.trim() || 'Daily',
          c: color,
          streak: 0,
          isNew: true,
          week: [false, false, false, false, false, false, false],
        },
      ],
    }));
    showToast(`Habit "${name.trim()}" added`);
  };

  const updateHabit = (id: string, patch: { n?: string; sub?: string; c?: string }) => {
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));
  };

  const deleteHabit = (id: string) => {
    setState((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) }));
    showToast('Habit removed');
  };

  const resolveAttention = (id: number) => {
    setState((s) => {
      const target = s.attention.find((a) => a.id === id);
      let nextExpenses = s.expenses;
      if (target && target.kind === 'pay' && !target.done) {
        const amt = target.n.includes('11') ? 11 : target.n.includes('64') ? 64 : 15;
        nextExpenses = [
          {
            id: Date.now(),
            t: target.n.split('·')[0].trim(),
            a: amt,
            cat: 'Home',
            time: 'Now',
          },
          ...s.expenses,
        ];
      }
      return {
        ...s,
        expenses: nextExpenses,
        attention: s.attention.map((a) => (a.id === id ? { ...a, done: true } : a)),
      };
    });
    showToast('Resolved');
  };

  const setMood = (val: number) => {
    setState((s) => {
      const next = [...s.moods30];
      next[next.length - 1] = val;
      return { ...s, moods30: next };
    });
    showToast('Mood updated for today');
  };

  const saveGratitude = (vals: [string, string, string], dateKey?: string) => {
    setState((s) => ({
      ...s,
      gratitude: vals,
      gratitudeByDate: {
        ...(s.gratitudeByDate || {}),
        [dateKey || DEMO_TODAY_KEY]: vals,
      },
    }));
    showToast('Three good things saved');
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id'>) => {
    setState((s) => ({
      ...s,
      entries: [{ ...entry, id: Date.now() }, ...s.entries],
    }));
    showToast('Journal entry saved');
  };

  const updateJournalEntry = (id: number, patch: Partial<JournalEntry>) => {
    setState((s) => ({
      ...s,
      entries: s.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
    showToast('Journal entry updated');
  };

  const deleteJournalEntry = (id: number) => {
    setState((s) => ({
      ...s,
      entries: s.entries.filter((e) => e.id !== id),
    }));
    showToast('Journal entry deleted');
  };

  const updateBlock = (id: number, patch: Partial<TimelineBlock>) => {
    setState((s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const addBlock = (block: Omit<TimelineBlock, 'id'>) => {
    const id = Date.now();
    setState((s) => ({
      ...s,
      blocks: [...s.blocks, { ...block, id }],
    }));
    setEditingBlockId(id);
  };

  const deleteBlock = (id: number) => {
    setState((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== id) }));
    showToast('Block removed');
  };

  const shiftLateBlocks = (minutes: number) => {
    const hrs = minutes / 60;
    setState((s) => ({
      ...s,
      blocks: s.blocks.map((b) => (b.fixed || b.done ? b : { ...b, s: Math.min(22, +(b.s + hrs).toFixed(2)) })),
    }));
    showToast(`Shifted movable blocks by ${minutes}m`);
  };

  const autoPlanDay = () => {
    const pending = state.tasks.filter((t) => !t.done);
    if (!pending.length) {
      showToast('All tasks are already done!');
      return 'All tasks done';
    }
    // Check for an open 30m gap between planFrom and planTo
    const occupied = [...state.blocks].sort((a, b) => a.s - b.s);
    let slotStart: number | null = null;
    for (let t = state.planFrom; t <= state.planTo - 0.5; t += 0.5) {
      const overlaps = occupied.some((b) => t < b.s + b.d && t + 0.5 > b.s);
      if (!overlaps) {
        slotStart = t;
        break;
      }
    }
    if (slotStart === null) {
      showToast(`Today is full. ${pending.length} tasks still to place.`);
      return `Today is full. ${pending.length} tasks still to place.`;
    }
    const nextTask = pending[0];
    setState((s) => ({
      ...s,
      blocks: [
        ...s.blocks,
        {
          id: Date.now(),
          s: slotStart!,
          d: Math.min(1, Math.max(0.5, nextTask.m / 60)),
          t: nextTask.t,
          c: nextTask.col,
          where: 'Planned automatically',
        },
      ],
    }));
    showToast(`Placed "${nextTask.t}" at ${pad2(Math.floor(slotStart))}:${slotStart % 1 ? '30' : '00'}`);
    return `Placed "${nextTask.t}"`;
  };

  const addNote = (text: string) => {
    if (!text.trim()) return;
    const now = new Date();
    const time = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    setState((s) => ({
      ...s,
      notes: [{ id: Date.now(), time, text: text.trim() }, ...s.notes],
    }));
    showToast('Note saved');
  };

  const deleteNote = (id: number) => {
    setState((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) }));
  };

  const addExpense = (t: string, a: number, cat: Expense['cat']) => {
    const now = new Date();
    const time = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    setState((s) => ({
      ...s,
      expenses: [{ id: Date.now(), t, a, cat, time }, ...s.expenses],
      monthlySpend: {
        ...s.monthlySpend,
        [cat]: (s.monthlySpend[cat] || 0) + a,
      },
    }));
    showToast(`Logged ${t} · $${a.toFixed(2)}`);
  };

  const deleteExpense = (id: number) => {
    setState((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) }));
  };

  const addSavings = (goalId: number, amount: number) => {
    setState((s) => ({
      ...s,
      savings: s.savings.map((g) =>
        g.id === goalId ? { ...g, saved: Math.min(g.target, g.saved + amount) } : g
      ),
    }));
    showToast(`Added +$${amount} to savings`);
  };

  const addSavingsGoal = (name: string, target: number, monthly: number, color: string) => {
    if (!name.trim() || target <= 0) return;
    setState((s) => ({
      ...s,
      savings: [
        ...s.savings,
        { id: Date.now(), name: name.trim(), saved: 0, target, monthly, color },
      ],
    }));
    showToast(`Savings goal "${name.trim()}" created`);
  };

  const deleteSavingsGoal = (goalId: number) => {
    setState((s) => ({ ...s, savings: s.savings.filter((g) => g.id !== goalId) }));
    showToast('Savings goal removed');
  };

  const updateBudgets = (daily: number, monthly: number) => {
    setState((s) => ({
      ...s,
      budget: Math.max(1, daily),
      monthlyBudget: Math.max(1, monthly),
    }));
    showToast('Budgets updated');
  };

  const submitQuickAdd = (text: string, cat: QuickCategory = 'Auto') => {
    if (!text.trim()) return;
    const parsed = parseQuickInput(text, cat);
    if (parsed.kind === 'expense') {
      addExpense(parsed.label, parsed.amount || 10, parsed.category || 'Food');
    } else if (parsed.kind === 'reading') {
      addPages(parsed.pages || 10);
    } else if (parsed.kind === 'water') {
      addWater();
    } else if (parsed.kind === 'note') {
      addNote(parsed.label);
    } else if (parsed.kind === 'event') {
      addEvent({ d: DEMO_TODAY_KEY, t: parsed.label, c: 'work', time: '17:00' });
    } else {
      addTask(parsed.label, parsed.taskCat || 'Work', 25);
    }
  };

  const sendAssistant = (text: string) => {
    if (!text.trim()) return;
    const userMsg: AssistantMsg = { id: Date.now(), role: 'user', text: text.trim() };
    const { reply, action } = buildAssistantReply(text, state);
    const botMsg: AssistantMsg = { id: Date.now() + 1, role: 'bot', text: reply };
    setMessages((m) => [...m, userMsg, botMsg]);

    if (action === 'plan') autoPlanDay();
    if (action === 'late30') shiftLateBlocks(30);
  };

  const clearAssistant = () => setMessages([]);

  const navCalMonth = (delta: number) => {
    setState((s) => {
      let m = s.calM + delta;
      let y = s.calY;
      if (m < 0) {
        m = 11;
        y -= 1;
      } else if (m > 11) {
        m = 0;
        y += 1;
      }
      return { ...s, calM: m, calY: y };
    });
  };

  const addEvent = (ev: Omit<CalendarEvent, 'id'>) => {
    setState((s) => ({ ...s, events: [...s.events, { ...ev, id: Date.now() }] }));
    showToast(`Event added: ${ev.t}`);
  };

  const updateEvent = (id: number, patch: Partial<CalendarEvent>) => {
    setState((s) => ({
      ...s,
      events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const deleteEvent = (id: number) => {
    setState((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) }));
    showToast('Event deleted');
  };

  const toggleEventDone = (id: number) => {
    setState((s) => ({
      ...s,
      events: s.events.map((e) => (e.id === id ? { ...e, done: !e.done } : e)),
    }));
  };

  const selectGoal = (idx: number) => setState((s) => ({ ...s, goalSel: idx }));

  const toggleGoalStep = (goalId: number, stepId: number) => {
    setState((s) => ({
      ...s,
      goals: s.goals.map((g) => {
        if (g.id !== goalId) return g;
        const nextSteps = g.steps.map((st) => (st.id === stepId ? { ...st, d: !st.d } : st));
        const pct = Math.round((nextSteps.filter((st) => st.d).length / nextSteps.length) * 100);
        return { ...g, steps: nextSteps, pct };
      }),
    }));
  };

  const addGoal = (name: string, sub: string) => {
    if (!name.trim()) return;
    const newGoal: Goal = {
      id: Date.now(),
      n: name.trim(),
      sub: sub.trim() || 'New milestone',
      pct: 0,
      color: '#5f78ff',
      steps: [{ id: 1, t: 'First step', d: false }],
    };
    setState((s) => ({ ...s, goals: [...s.goals, newGoal], goalSel: s.goals.length }));
    showToast(`Goal "${name.trim()}" created`);
  };

  const toggleTripItem = (tripId: number, itemId: number) => {
    setState((s) => ({
      ...s,
      trips: s.trips.map((tr) =>
        tr.id === tripId
          ? { ...tr, items: tr.items.map((it) => (it.id === itemId ? { ...it, d: !it.d } : it)) }
          : tr
      ),
    }));
  };

  const moveWeekChip = (chipId: number, dayIdx: number) => {
    setState((s) => ({
      ...s,
      weekChips: s.weekChips.map((c) => (c.id === chipId ? { ...c, dayIdx } : c)),
    }));
  };

  const addWeekChip = (title: string, dayIdx: number) => {
    if (!title.trim()) return;
    setState((s) => ({
      ...s,
      weekChips: [
        ...s.weekChips,
        { id: Date.now(), dayIdx, t: title.trim(), c: CATEGORY_COLORS.Work },
      ],
    }));
    showToast('Added to week plan');
  };

  const markWeekReviewed = () => {
    setState((s) => ({ ...s, weekReviewed: true }));
    showToast('Week 52 review saved!');
  };

  const toggleGymSet = (exId: number, setIdx: number) => {
    setState((s) => ({
      ...s,
      gym: s.gym.map((ex) =>
        ex.id === exId
          ? { ...ex, sets: ex.sets.map((done, i) => (i === setIdx ? !done : done)) }
          : ex
      ),
    }));
  };

  const passChore = (choreId: number) => {
    setState((s) => ({
      ...s,
      chores: s.chores.map((c) =>
        c.id === choreId ? { ...c, whoIdx: (c.whoIdx + 1) % s.family.length } : c
      ),
    }));
    showToast('Chore passed to next family member');
  };

  const toggleGiftIdea = (id: number) => {
    setState((s) => ({
      ...s,
      giftIdeas: s.giftIdeas.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
    }));
  };

  const nextSpanishCard = (gotIt: boolean) => {
    setState((s) => ({
      ...s,
      spanishXp: gotIt ? s.spanishXp + 10 : s.spanishXp,
      spanishIdx: (s.spanishIdx + 1) % s.spanishCards.length,
    }));
  };

  const waterGarden = () => {
    setState((s) => ({
      ...s,
      gardenPlots: s.gardenPlots.map((p) => ({ ...p, thirsty: false })),
    }));
    showToast('Watered all thirsty plants!');
  };

  const toggleGardenPlot = (id: number) => {
    setState((s) => ({
      ...s,
      gardenPlots: s.gardenPlots.map((p) =>
        p.id === id ? { ...p, thirsty: false, stage: Math.min(3, p.stage + 1) } : p
      ),
    }));
  };

  const setGardenGrow = (gardenGrow: number) => setState((s) => ({ ...s, gardenGrow }));
  const setYogaPoseIdx = (yogaPoseIdx: number) => setState((s) => ({ ...s, yogaPoseIdx }));
  const setAthleteGoalMin = (athleteGoalMin: number) => setState((s) => ({ ...s, athleteGoalMin }));
  const setStudentSubject = (studentSubject: string) => setState((s) => ({ ...s, studentSubject }));
  const nextStudentCard = () =>
    setState((s) => ({ ...s, studentCardIdx: (s.studentCardIdx + 1) % 4 }));
  const setTravelMode = (travelMode: 'Walk' | 'Tram or metro' | 'Taxi') =>
    setState((s) => ({ ...s, travelMode }));
  const setTravelDay = (travelDay: number) => setState((s) => ({ ...s, travelDay }));

  const reorderTravelStop = (id: number, dir: -1 | 1) => {
    setState((s) => {
      const idx = s.travelStops.findIndex((st) => st.id === id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= s.travelStops.length) return s;
      const copy = [...s.travelStops];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return { ...s, travelStops: copy };
    });
  };

  const addTravelStop = (name: string) => {
    if (!name.trim()) return;
    setState((s) => ({
      ...s,
      travelStops: [
        ...s.travelStops,
        { id: Date.now(), time: '15:00', name: name.trim(), durMin: 45 },
      ],
    }));
  };

  const updateProfile = (name: string, email: string, avatarUrl?: string) => {
    setState((s) => ({
      ...s,
      name: name.trim() || s.name,
      email: email.trim() || s.email,
      avatarUrl: avatarUrl !== undefined ? avatarUrl : s.avatarUrl,
    }));
    showToast('Profile saved');
  };

  const updatePlanHours = (planFrom: number, planTo: number) => {
    setState((s) => ({ ...s, planFrom, planTo }));
  };

  const value = useMemo<PlannerContextValue>(
    () => ({
      state,
      route,
      navigate,
      toast,
      showToast,
      asideOpen,
      setAsideOpen,
      asideTab,
      setAsideTab,
      quickAddOpen,
      setQuickAddOpen,
      commandBarOpen,
      setCommandBarOpen,
      closeDayOpen,
      setCloseDayOpen,
      editingBlockId,
      setEditingBlockId,
      messages,
      sendAssistant,
      clearAssistant,
      timerMode,
      timerLeft,
      timerRunning,
      workingOnId,
      setWorkingOnId,
      setTimerMode,
      toggleTimer,
      resetTimer,
      toggleTheme,
      setTheme,
      setSlotFiveMode,
      setSky,
      resetDemo,
      deleteAccount,
      exportBackup,
      importBackup,
      submitQuickAdd,
      addWater,
      undoWater,
      addPages,
      setBookPage,
      finishBook,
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
      saveGratitude,
      addJournalEntry,
      updateJournalEntry,
      deleteJournalEntry,
      updateBlock,
      addBlock,
      deleteBlock,
      shiftLateBlocks,
      autoPlanDay,
      addNote,
      deleteNote,
      navCalMonth,
      addEvent,
      updateEvent,
      deleteEvent,
      toggleEventDone,
      selectGoal,
      toggleGoalStep,
      addGoal,
      toggleTripItem,
      moveWeekChip,
      addWeekChip,
      markWeekReviewed,
      addExpense,
      deleteExpense,
      addSavings,
      addSavingsGoal,
      deleteSavingsGoal,
      updateBudgets,
      toggleGymSet,
      passChore,
      toggleGiftIdea,
      nextSpanishCard,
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
      updateProfile,
      updatePlanHours,
    }),
    [
      state,
      route,
      toast,
      asideOpen,
      asideTab,
      quickAddOpen,
      commandBarOpen,
      closeDayOpen,
      editingBlockId,
      messages,
      timerMode,
      timerLeft,
      timerRunning,
      workingOnId,
    ]
  );

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
};

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider');
  return ctx;
}
