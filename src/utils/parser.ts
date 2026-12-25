import type { Expense, PlannerState, Task } from '../types/planner';
import { CATEGORY_COLORS } from '../data/seed';

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function fmtMin(m: number): string {
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem ? `${h}h ${rem}m` : `${h}h`;
  }
  return `${m}m`;
}

export function fmtHour(hr: number): string {
  const h = Math.floor(hr);
  const m = Math.round((hr - h) * 60);
  return `${pad2(h)}:${pad2(m)}`;
}

export function dkey(y: number, m: number, d: number): string {
  return `${y}-${pad2(m + 1)}-${pad2(d)}`;
}

export const DEMO_TODAY_KEY = '2026-12-24';

export type QuickCategory =
  | 'Auto'
  | 'Task'
  | 'Event'
  | 'Habit'
  | 'Expense'
  | 'Note'
  | 'Health'
  | 'Reading'
  | 'Goal'
  | 'Mood';

export interface ParsedInput {
  kind: 'expense' | 'reading' | 'water' | 'note' | 'event' | 'task';
  label: string;
  amount?: number;
  pages?: number;
  category?: Expense['cat'];
  taskCat?: string;
}

export function parseQuickInput(raw: string, forced: QuickCategory = 'Auto'): ParsedInput {
  const text = raw.trim();
  const lower = text.toLowerCase();

  // Price pattern e.g. "Coffee $4.50" or "Lunch 12$"
  const priceMatch = text.match(/\$\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*\$/);
  if (forced === 'Expense' || (forced === 'Auto' && priceMatch)) {
    const amt = priceMatch ? parseFloat(priceMatch[1] || priceMatch[2]) : 10;
    const label = text.replace(/\$\s*\d+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?\s*\$/g, '').trim() || 'Expense';
    let cat: Expense['cat'] = 'Food';
    if (/bus|train|metro|uber|taxi|fuel|flight/i.test(lower)) cat = 'Transport';
    else if (/movie|ticket|book|game|concert/i.test(lower)) cat = 'Fun';
    else if (/pharmacy|doctor|dentist|gym|med/i.test(lower)) cat = 'Health';
    else if (/bill|rent|electricity|ink|home/i.test(lower)) cat = 'Home';
    else if (/shirt|shoes|bag|shop/i.test(lower)) cat = 'Shopping';
    return { kind: 'expense', label, amount: amt, category: cat };
  }

  if (forced === 'Reading' || (forced === 'Auto' && /\b(\d+)\s*pages?\b/i.test(lower))) {
    const m = lower.match(/(\d+)\s*pages?/);
    return { kind: 'reading', label: text, pages: m ? parseInt(m[1], 10) : 10 };
  }

  if (forced === 'Health' || (forced === 'Auto' && /\bwater\b|\bglass(es)?\b/i.test(lower))) {
    return { kind: 'water', label: text };
  }

  if (forced === 'Note') {
    return { kind: 'note', label: text };
  }

  if (forced === 'Event') {
    return { kind: 'event', label: text };
  }

  let taskCat = 'Work';
  if (/mom|dad|kiki|ana|family|leo|goa|trip/i.test(lower)) taskCat = 'Life';
  else if (/pay|invoice|bank|bill|\$|spotify/i.test(lower)) taskCat = 'Money';
  else if (/dentist|run|gym|stretch|yoga|water/i.test(lower)) taskCat = 'Health';
  else if (/ink|clean|boiler|grocer|plant/i.test(lower)) taskCat = 'Home';

  return { kind: 'task', label: text, taskCat };
}

export function buildAssistantReply(prompt: string, state: PlannerState): { reply: string; action?: string } {
  const q = prompt.trim().toLowerCase();
  if (q.includes('plan my day') || q.includes('plan day')) {
    const unscheduled = state.tasks.filter((t) => !t.done).length;
    return {
      reply: `I checked your ${pad2(state.planFrom)}:00–${pad2(state.planTo)}:00 planning window. Your timeline is mostly packed, with ${unscheduled} open tasks in Today's list. I can slot your top priority into the next open gap.`,
      action: 'plan',
    };
  }
  if (q.includes('running') && q.includes('late')) {
    return {
      reply: `Got it — shifted your movable blocks forward by 30 minutes. Fixed items like Lunch with Ana and Read + wind down stay anchored.`,
      action: 'late30',
    };
  }
  if (q.includes('spotify')) {
    const left = state.budget - state.expenses.reduce((s, e) => s + e.a, 0);
    return {
      reply: `Spotify ($11) is due today. You have $${left.toFixed(0)} left in today's $${state.budget} budget — tapping "Mark as paid" in Needs attention will clear it.`,
    };
  }
  if (q.includes('first') || q.includes('start')) {
    const first = state.tasks.find((t) => !t.done && t.top) || state.tasks.find((t) => !t.done);
    return {
      reply: first
        ? `Start with **${first.t}** (${fmtMin(first.m)} · ${first.cat}). I've queued it in your Focus timer.`
        : `Everything on today's list is already ticked off! Time to wind down.`,
    };
  }
  if (q.includes('move lunch')) {
    return {
      reply: `Lunch with Ana is marked as fixed at 13:00–14:00 (and 14:00 has already passed in the afternoon block). You can unlock it in the block editor if you want to reschedule.`,
    };
  }
  return {
    reply: `Noted! I've kept that in mind for today's schedule (${state.tasks.filter((t) => !t.done).length} tasks remaining, $${(state.budget - state.expenses.reduce((s, e) => s + e.a, 0)).toFixed(0)} left today).`,
  };
}

export function createTaskObject(title: string, cat = 'Work', m = 25): Task {
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    t: title,
    cat,
    col: CATEGORY_COLORS[cat] || '#3b6cf6',
    m,
    top: false,
    star: false,
    done: false,
  };
}
