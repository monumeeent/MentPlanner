export type RouteId =
  | 'today'
  | 'calendar'
  | 'garden'
  | 'yoga'
  | 'athlete'
  | 'student'
  | 'travel'
  | 'plans'
  | 'health'
  | 'money'
  | 'family'
  | 'library'
  | 'journal'
  | 'account';

export type SlotFiveMode = 'garden' | 'yoga' | 'athlete' | 'student' | 'travel';
export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
export type WeatherKind = 'clear' | 'cloudy' | 'rain' | 'snow';

export interface Task {
  id: number;
  t: string;
  cat: string;
  col: string;
  m: number;
  top: boolean;
  star: boolean;
  done: boolean;
  sub?: string;
  note?: string;
  due?: string;
}

export interface TimelineBlock {
  id: number;
  s: number; // start hour (e.g., 14.5 = 14:30)
  d: number; // duration in hours
  t: string;
  c: string;
  sub?: string;
  fixed?: boolean;
  where?: string;
  notes?: string;
  done?: boolean;
  checklist?: { id: number; text: string; done: boolean }[];
}

export interface CalendarEvent {
  id: number;
  d: string; // YYYY-MM-DD
  t: string;
  c: 'work' | 'me' | 'family' | 'health' | 'money' | 'trips';
  time?: string;
  allDay?: boolean;
  done?: boolean;
  amount?: number;
}

export interface Habit {
  id: string;
  n: string;
  sub: string;
  c: string;
  streak: number;
  isNew?: boolean;
  week: boolean[]; // 7 booleans Mon..Sun
}

export interface AttentionItem {
  id: number;
  n: string;
  s: string;
  kind: 'water' | 'pay' | 'chore';
  done: boolean;
}

export interface GoalStep {
  id: number;
  t: string;
  d: boolean;
}

export interface Goal {
  id: number;
  n: string;
  sub: string;
  pct: number;
  color: string;
  steps: GoalStep[];
}

export interface Trip {
  id: number;
  name: string;
  place: string;
  date: string;
  daysAway: number;
  items: { id: number; t: string; d: boolean }[];
}

export interface WeekPlanChip {
  id: number;
  dayIdx: number; // 0=Mon..6=Sun
  t: string;
  c: string;
}

export interface JournalEntry {
  id: number;
  title: string;
  body: string;
  date: string;
  mood: 'Rough' | 'Low' | 'Okay' | 'Good' | 'Great';
  tags: string[];
  c: string;
}

export interface Expense {
  id: number;
  t: string;
  a: number;
  cat: 'Food' | 'Transport' | 'Fun' | 'Home' | 'Health' | 'Shopping';
  time: string;
}

export interface SavingsGoal {
  id: number;
  name: string;
  saved: number;
  target: number;
  monthly: number;
  color: string;
}

export interface GymExercise {
  id: number;
  name: string;
  detail: string;
  muscle: string;
  sets: boolean[];
}

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  color: string;
  upCount: number;
  todoCount: number;
}

export interface ChoreTurn {
  id: number;
  name: string;
  whoIdx: number;
}

export interface BirthdayItem {
  id: number;
  name: string;
  dateLabel: string;
  turns: number;
  daysLeft: number;
  color: string;
}

export interface SpanishCard {
  id: number;
  en: string;
  es: string;
  hint: string;
}

export interface GardenPlot {
  id: number;
  name: string;
  emoji: string;
  thirsty: boolean;
  ready: boolean;
  stage: number; // 0..3
}

export interface TravelStop {
  id: number;
  time: string;
  name: string;
  durMin: number;
}

export interface NoteItem {
  id: number;
  time: string;
  text: string;
}

export interface AssistantMsg {
  id: number;
  role: 'user' | 'bot';
  text: string;
}

export interface PlannerState {
  name: string;
  email: string;
  avatarUrl: string;
  theme: 'dark' | 'light';
  planFrom: number;
  planTo: number;
  slotFiveMode: SlotFiveMode;
  skyTime: TimeOfDay;
  skyWeather: WeatherKind;

  water: number;
  waterGoal: number;
  steps: number;
  stepGoal: number;
  sleepHours: number;

  book: { title: string; author: string; p: number; of: number; booksDone: number; booksGoal: number };
  pages14d: number[];

  budget: number;
  monthlyBudget: number;
  monthlySpend: Record<string, number>;
  expenses: Expense[];
  savings: SavingsGoal[];

  sessions: number;
  sessionGoal: number;
  weekFocus: number[];

  moods30: (number | null)[];
  gratitude: [string, string, string];
  gratitudeByDate?: Record<string, [string, string, string]>;
  entries: JournalEntry[];

  tasks: Task[];
  blocks: TimelineBlock[];
  events: CalendarEvent[];
  habits: Habit[];
  attention: AttentionItem[];
  goals: Goal[];
  goalSel: number;
  trips: Trip[];
  weekChips: WeekPlanChip[];
  weekReviewed: boolean;

  gym: GymExercise[];
  family: FamilyMember[];
  chores: ChoreTurn[];
  birthdays: BirthdayItem[];
  giftIdeas: { id: number; text: string; done: boolean }[];

  spanishCards: SpanishCard[];
  spanishIdx: number;
  spanishXp: number;

  gardenPlots: GardenPlot[];
  gardenGrow: number;
  yogaPoseIdx: number;
  athleteGoalMin: number;
  studentSubject: string;
  studentCardIdx: number;
  travelMode: 'Walk' | 'Tram or metro' | 'Taxi';
  travelDay: number;
  travelStops: TravelStop[];

  notes: NoteItem[];
  calY: number;
  calM: number;
}
