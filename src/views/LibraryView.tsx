import React, { useState } from 'react';
import { BookOpen, Check, Languages, RotateCw } from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';

export const LibraryView: React.FC = () => {
  const { state, addPages, setBookPage, finishBook, nextSpanishCard } = usePlanner();
  const [flipped, setFlipped] = useState(false);

  const pct = Math.round((state.book.p / state.book.of) * 100);
  const pagesLeft = Math.max(0, state.book.of - state.book.p);
  const card = state.spanishCards[state.spanishIdx % state.spanishCards.length];
  const avgPages = Math.round(
    state.pages14d.reduce((s, v) => s + v, 0) / state.pages14d.length
  );
  const maxPages = Math.max(...state.pages14d, 1);

  return (
    <div>
      <HeroBanner scene="library">
        <h1>Library</h1>
        <p className="dl-hero-sub">
          {state.book.booksDone} of {state.book.booksGoal} books this year · 15 days of Spanish
        </p>
      </HeroBanner>

      <div className="dl-grid-2">
        {/* Reading Now */}
        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--p-lavender)', color: '#a78bfa' }}>
              <BookOpen size={18} />
            </div>
            <div>
              <h2>Reading now</h2>
              <div className="dl-sub">Chapter 11 · {pagesLeft} pages left</div>
            </div>
          </div>

          <div className="dl-row" style={{ gap: 16, alignItems: 'flex-start', marginBottom: 16 }}>
            <div
              style={{
                width: 78,
                height: 112,
                borderRadius: 12,
                background: 'linear-gradient(145deg, #3451e8, #9b6dff)',
                color: '#fff',
                padding: 10,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                flexShrink: 0,
                boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
              }}
            >
              <span style={{ fontSize: 10, opacity: 0.8 }}>{state.book.author}</span>
              <strong style={{ fontFamily: 'var(--font-dl-display)', fontSize: 16, lineHeight: 1.1 }}>
                {state.book.title}
              </strong>
            </div>

            <div style={{ flex: 1 }}>
              <h3 className="dl-display" style={{ fontSize: 26, margin: 0 }}>{state.book.title}</h3>
              <div className="dl-muted" style={{ fontSize: 13 }}>by {state.book.author}</div>
              <div className="dl-between" style={{ marginTop: 12, fontSize: 13 }}>
                <span>Page {state.book.p} of {state.book.of}</span>
                <strong>{pct}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={state.book.of}
                value={state.book.p}
                onChange={(e) => setBookPage(Number(e.target.value))}
                style={{ width: '100%', padding: 0, marginTop: 8 }}
              />
              <div className="dl-muted" style={{ fontSize: 12, marginTop: 6 }}>
                Done by Thu 31 Dec at 28 pages a day
              </div>
            </div>
          </div>

          <div className="dl-row">
            <button className="dl-btn primary" onClick={() => addPages(10)}>
              +10 pages
            </button>
            <button className="dl-btn" onClick={finishBook}>
              <Check size={14} /> I finished it
            </button>
          </div>
        </div>

        {/* Reading Goal + 14d chart */}
        <div className="dl-card">
          <h2>{state.book.booksGoal} books in 2026</h2>
          <div className="dl-sub">
            {state.book.booksDone} of {state.book.booksGoal} books · {state.book.booksGoal - state.book.booksDone} to go · 8 days left this year
          </div>

          <div className="dl-bar" style={{ margin: '14px 0 18px' }}>
            <i
              style={{
                width: `${Math.min(100, (state.book.booksDone / state.book.booksGoal) * 100)}%`,
                background: '#8b5cf6',
              }}
            />
          </div>

          <div className="dl-between" style={{ marginBottom: 10 }}>
            <span className="dl-muted" style={{ fontSize: 12 }}>Pages a day · last 14 days</span>
            <strong style={{ fontSize: 12.5 }}>avg {avgPages}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 110 }}>
            {state.pages14d.map((p, idx) => (
              <div
                key={idx}
                title={`${p} pages`}
                style={{
                  flex: 1,
                  height: `${(p / maxPages) * 100}%`,
                  background: idx === state.pages14d.length - 1 ? '#8b5cf6' : 'var(--dl-primary-soft)',
                  borderRadius: '6px 6px 3px 3px',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Spanish Flashcards */}
      <div className="dl-card dl-card-gap">
        <div className="dl-between" style={{ marginBottom: 14 }}>
          <div className="dl-row">
            <div className="dl-ico" style={{ background: 'var(--dl-amber-soft)', color: 'var(--dl-amber)' }}>
              <Languages size={18} />
            </div>
            <div>
              <h2>Spanish</h2>
              <div className="dl-sub">
                Lesson 34 · card {(state.spanishIdx % state.spanishCards.length) + 1} of{' '}
                {state.spanishCards.length} · {state.spanishXp} xp · 17d
              </div>
            </div>
          </div>

          <div className="dl-row" style={{ gap: 5 }}>
            {['F', 'S', 'S', 'M', 'T', 'W', 'T'].map((d, i) => (
              <span
                key={i}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  background: i < 5 ? 'var(--dl-amber)' : 'var(--dl-surface-2)',
                  color: i < 5 ? '#141a2e' : 'var(--dl-ink-3)',
                }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        <div
          onClick={() => setFlipped((f) => !f)}
          style={{
            background: 'var(--dl-surface-2)',
            border: '1px solid var(--dl-line)',
            borderRadius: 18,
            padding: 28,
            textAlign: 'center',
            cursor: 'pointer',
            marginBottom: 14,
          }}
        >
          <div className="dl-muted" style={{ fontSize: 11.5, letterSpacing: '0.08em', marginBottom: 8 }}>
            {flipped ? 'SPANISH' : 'ENGLISH · TAP TO FLIP'}
          </div>
          <div className="dl-display" style={{ fontSize: 30 }}>
            {flipped ? card.es : `“${card.en}”`}
          </div>
          <div className="dl-muted" style={{ fontSize: 12.5, marginTop: 10 }}>
            Hint: {card.hint}
          </div>
        </div>

        <div className="dl-row" style={{ justifyContent: 'center' }}>
          <button
            className="dl-btn"
            onClick={() => {
              setFlipped(false);
              nextSpanishCard(false);
            }}
          >
            <RotateCw size={14} /> Again
          </button>
          <button
            className="dl-btn mint"
            onClick={() => {
              setFlipped(false);
              nextSpanishCard(true);
            }}
          >
            <Check size={14} /> Got it (+10 xp)
          </button>
        </div>
      </div>
    </div>
  );
};
