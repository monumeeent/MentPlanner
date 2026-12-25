import React from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  Flower2,
  GraduationCap,
  HeartPulse,
  Home,
  Moon,
  Mountain,
  PenLine,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import type { RouteId, SlotFiveMode } from '../types/planner';

const SLOT_FIVE_ICON: Record<SlotFiveMode, React.ReactNode> = {
  garden: <Flower2 size={18} />,
  yoga: <Sparkles size={18} />,
  athlete: <Trophy size={18} />,
  student: <GraduationCap size={18} />,
  travel: <Compass size={18} />,
};

const SLOT_FIVE_TITLE: Record<SlotFiveMode, string> = {
  garden: 'Garden',
  yoga: 'Yoga',
  athlete: 'Athlete',
  student: 'Student',
  travel: 'Traveller',
};

export const SidebarRail: React.FC = () => {
  const {
    state,
    route,
    navigate,
    toggleTheme,
    setQuickAddOpen,
    setCommandBarOpen,
  } = usePlanner();

  const initials = state.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const navItems: { id: RouteId; title: string; icon: React.ReactNode }[] = [
    { id: 'today', title: 'Today', icon: <Home size={18} /> },
    { id: 'calendar', title: 'Calendar', icon: <Calendar size={18} /> },
    {
      id: state.slotFiveMode,
      title: SLOT_FIVE_TITLE[state.slotFiveMode],
      icon: SLOT_FIVE_ICON[state.slotFiveMode],
    },
    { id: 'plans', title: 'Plans', icon: <Mountain size={18} /> },
    { id: 'health', title: 'Health', icon: <HeartPulse size={18} /> },
    { id: 'money', title: 'Money', icon: <Wallet size={18} /> },
    { id: 'family', title: 'Family', icon: <Users size={18} /> },
    { id: 'library', title: 'Library', icon: <BookOpen size={18} /> },
    { id: 'journal', title: 'Journal', icon: <PenLine size={18} /> },
  ];

  const isSlotFiveActive = ['garden', 'yoga', 'athlete', 'student', 'travel'].includes(route);

  return (
    <nav className="dl-rail" aria-label="Main navigation">
      <button
        className="dl-rail-plus"
        onClick={() => setQuickAddOpen(true)}
        title="Quick add (N)"
        aria-label="Quick add"
      >
        <Plus size={19} strokeWidth={2.4} />
      </button>

      <button
        className="dl-rail-btn"
        onClick={() => setCommandBarOpen(true)}
        title="Search and commands (Ctrl+K)"
        aria-label="Search and commands"
      >
        <Search size={18} />
      </button>

      {navItems.map((item, idx) => {
        const active = idx === 2 ? isSlotFiveActive : route === item.id;
        return (
          <button
            key={item.id}
            className={`dl-rail-btn ${active ? 'active' : ''}`}
            onClick={() => navigate(item.id)}
            title={item.title}
            aria-label={item.title}
          >
            {item.icon}
          </button>
        );
      })}

      <div className="dl-rail-spacer" />

      <button
        className="dl-rail-btn"
        onClick={toggleTheme}
        title={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <button
        className={`dl-avatar-btn ${route === 'account' ? 'active' : ''}`}
        onClick={() => navigate('account')}
        title="Your account"
        aria-label="Your account"
      >
        <div className="dl-avatar">
          {state.avatarUrl ? <img src={state.avatarUrl} alt={state.name} /> : initials}
        </div>
      </button>
    </nav>
  );
};
