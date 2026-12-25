import React, { useState } from 'react';
import { ArrowUpRight, Pencil, PiggyBank, Plus, Trash2, Wallet } from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';
import type { Expense } from '../types/planner';

const EXPENSE_CATS: Expense['cat'][] = ['Food', 'Transport', 'Fun', 'Home', 'Health', 'Shopping'];

export const MoneyView: React.FC = () => {
  const {
    state,
    navigate,
    addExpense,
    deleteExpense,
    addSavings,
    addSavingsGoal,
    deleteSavingsGoal,
    updateBudgets,
  } = usePlanner();

  const [amt, setAmt] = useState('');
  const [what, setWhat] = useState('');
  const [cat, setCat] = useState<Expense['cat']>('Food');

  const [editBudgetOpen, setEditBudgetOpen] = useState(false);
  const [dailyInput, setDailyInput] = useState(String(state.budget));
  const [monthlyInput, setMonthlyInput] = useState(String(state.monthlyBudget));

  const [addGoalOpen, setAddGoalOpen] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalMonthly, setGoalMonthly] = useState('');

  const spentToday = state.expenses.reduce((s, e) => s + e.a, 0);
  const leftToday = Math.max(0, state.budget - spentToday);
  const todayPct = state.budget ? Math.min(100, Math.round((spentToday / state.budget) * 100)) : 0;

  const monthlyEntries = Object.entries(state.monthlySpend);
  const monthlyTotal = monthlyEntries.reduce((s, [, v]) => s + v, 0);
  const monthlyLeft = Math.max(0, state.monthlyBudget - monthlyTotal);
  const biggestEntry = [...monthlyEntries].sort((a, b) => b[1] - a[1])[0];

  return (
    <div>
      <HeroBanner scene="money">
        <div className="dl-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1>Money</h1>
            <p className="dl-hero-sub">
              ${leftToday.toFixed(0)} left today · ${monthlyLeft.toLocaleString()} left this month
            </p>
          </div>
          <button
            className="dl-chip"
            onClick={() => {
              setDailyInput(String(state.budget));
              setMonthlyInput(String(state.monthlyBudget));
              setEditBudgetOpen((v) => !v);
            }}
          >
            <Pencil size={14} /> Edit budgets
          </button>
        </div>
      </HeroBanner>

      {editBudgetOpen && (
        <form
          className="dl-card dl-card-gap"
          onSubmit={(e) => {
            e.preventDefault();
            updateBudgets(Number(dailyInput) || 60, Number(monthlyInput) || 2000);
            setEditBudgetOpen(false);
          }}
        >
          <div className="dl-between" style={{ marginBottom: 12 }}>
            <h2>Customize your budgets</h2>
            <button type="submit" className="dl-btn primary">Save budgets</button>
          </div>
          <div className="dl-grid-2" style={{ marginTop: 0 }}>
            <div>
              <label className="dl-muted" style={{ fontSize: 12, display: 'block', marginBottom: 5 }}>
                Daily budget ($)
              </label>
              <input
                type="number"
                min={1}
                value={dailyInput}
                onChange={(e) => setDailyInput(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label className="dl-muted" style={{ fontSize: 12, display: 'block', marginBottom: 5 }}>
                Monthly budget ($)
              </label>
              <input
                type="number"
                min={1}
                value={monthlyInput}
                onChange={(e) => setMonthlyInput(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </form>
      )}

      <div className="dl-grid-2">
        {/* Monthly Spend */}
        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-amber-soft)', color: 'var(--dl-amber)' }}>
              <Wallet size={18} />
            </div>
            <div>
              <h2>Where this month went</h2>
              <div className="dl-sub">
                ${monthlyTotal.toLocaleString()} of ${state.monthlyBudget.toLocaleString()} budget
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {monthlyEntries.map(([k, v]) => {
              const pct = monthlyTotal > 0 ? Math.round((v / monthlyTotal) * 100) : 0;
              return (
                <div key={k}>
                  <div className="dl-between" style={{ fontSize: 13, marginBottom: 4 }}>
                    <strong>{k}</strong>
                    <span className="dl-muted">${v} ({pct}%)</span>
                  </div>
                  <div className="dl-bar">
                    <i style={{ width: `${pct}%`, background: 'var(--dl-amber)' }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="dl-grid-3" style={{ marginTop: 16 }}>
            <div style={{ background: 'var(--dl-surface-2)', padding: 10, borderRadius: 12 }}>
              <div className="dl-muted" style={{ fontSize: 11 }}>Biggest</div>
              <strong style={{ fontSize: 14 }}>
                {biggestEntry && biggestEntry[1] > 0 ? biggestEntry[0] : '—'}
              </strong>
            </div>
            <div style={{ background: 'var(--dl-surface-2)', padding: 10, borderRadius: 12 }}>
              <div className="dl-muted" style={{ fontSize: 11 }}>Left</div>
              <strong style={{ fontSize: 14 }}>${monthlyLeft}</strong>
            </div>
            <div style={{ background: 'var(--dl-surface-2)', padding: 10, borderRadius: 12 }}>
              <div className="dl-muted" style={{ fontSize: 11 }}>Per day</div>
              <strong style={{ fontSize: 14 }}>${Math.round(monthlyTotal / 25)}</strong>
            </div>
          </div>
        </div>

        {/* Today's spend & Receipts */}
        <div className="dl-card">
          <div className="dl-between" style={{ marginBottom: 10 }}>
            <div>
              <h2>Today's spend</h2>
              <div className="dl-sub">
                ${spentToday.toFixed(0)} spent of ${state.budget} a day · Left ${leftToday.toFixed(0)} ({todayPct}% used)
              </div>
            </div>
          </div>
          <div className="dl-bar" style={{ marginBottom: 14 }}>
            <i style={{ width: `${todayPct}%`, background: 'var(--dl-amber)' }} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const num = parseFloat(amt);
              if (!what.trim() || isNaN(num) || num <= 0) return;
              addExpense(what.trim(), num, cat);
              setAmt('');
              setWhat('');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}
          >
            <div className="dl-row">
              <input
                type="number"
                step="0.01"
                value={amt}
                onChange={(e) => setAmt(e.target.value)}
                placeholder="Amount"
                style={{ width: 105 }}
              />
              <input
                value={what}
                onChange={(e) => setWhat(e.target.value)}
                placeholder="What was it"
                style={{ flex: 1 }}
              />
              <button type="submit" className="dl-btn primary">Log</button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {EXPENSE_CATS.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`dl-btn ${cat === c ? 'primary' : ''}`}
                  style={{ padding: '4px 10px', fontSize: 12, borderRadius: 999 }}
                  onClick={() => setCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </form>

          <div className="dl-muted" style={{ fontSize: 11, letterSpacing: '0.08em', marginBottom: 8 }}>
            RECEIPTS · {state.expenses.length} TODAY
          </div>
          {state.expenses.length === 0 ? (
            <div className="dl-muted" style={{ fontSize: 13 }}>No expenses logged today.</div>
          ) : (
            state.expenses.map((ex) => (
              <div
                key={ex.id}
                className="dl-between"
                style={{ padding: '9px 0', borderBottom: '1px solid var(--dl-line)' }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{ex.t}</div>
                  <div className="dl-muted" style={{ fontSize: 12 }}>{ex.cat} · {ex.time}</div>
                </div>
                <div className="dl-row">
                  <strong style={{ color: 'var(--dl-coral)' }}>-${ex.a.toFixed(2)}</strong>
                  <button
                    onClick={() => deleteExpense(ex.id)}
                    style={{ border: 0, background: 'transparent', color: 'var(--dl-ink-3)', cursor: 'pointer' }}
                    title="Delete receipt"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Savings Goals */}
      <div className="dl-card dl-card-gap">
        <div className="dl-between" style={{ marginBottom: addGoalOpen ? 14 : 0 }}>
          <div>
            <h2>Savings goals</h2>
            <div className="dl-sub">Track custom targets and add deposits anytime</div>
          </div>
          <button className="dl-btn primary" onClick={() => setAddGoalOpen((v) => !v)}>
            <Plus size={14} /> New savings goal
          </button>
        </div>

        {addGoalOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addSavingsGoal(goalName, Number(goalTarget) || 1000, Number(goalMonthly) || 100, '#5f78ff');
              setGoalName('');
              setGoalTarget('');
              setGoalMonthly('');
              setAddGoalOpen(false);
            }}
            className="dl-row"
            style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}
          >
            <input
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="Goal name (e.g., Emergency fund)"
              style={{ flex: 1, minWidth: 160 }}
            />
            <input
              type="number"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              placeholder="Target ($)"
              style={{ width: 120 }}
            />
            <input
              type="number"
              value={goalMonthly}
              onChange={(e) => setGoalMonthly(e.target.value)}
              placeholder="Monthly ($)"
              style={{ width: 120 }}
            />
            <button type="submit" className="dl-btn primary">Create</button>
          </form>
        )}
      </div>

      <div className="dl-grid-3">
        {state.savings.map((g) => {
          const pct = Math.round((g.saved / g.target) * 100);
          return (
            <div key={g.id} className="dl-card">
              <div className="dl-between" style={{ marginBottom: 8 }}>
                <div className="dl-row">
                  <div className="dl-ico" style={{ background: `${g.color}24`, color: g.color }}>
                    <PiggyBank size={18} />
                  </div>
                  <div>
                    <h3 className="dl-display" style={{ fontSize: 22, margin: 0 }}>{g.name}</h3>
                    <div className="dl-muted" style={{ fontSize: 12 }}>${g.monthly}/mo</div>
                  </div>
                </div>
                <div className="dl-row" style={{ gap: 4 }}>
                  {g.name.includes('Bali') && (
                    <button
                      className="dl-rail-btn"
                      style={{ width: 28, height: 28 }}
                      onClick={() => navigate('plans')}
                      title="Open in Plans"
                    >
                      <ArrowUpRight size={14} />
                    </button>
                  )}
                  <button
                    className="dl-rail-btn"
                    style={{ width: 28, height: 28, color: 'var(--dl-coral)' }}
                    onClick={() => deleteSavingsGoal(g.id)}
                    title="Delete savings goal"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="dl-between" style={{ margin: '10px 0 6px' }}>
                <strong>${g.saved.toLocaleString()}</strong>
                <span className="dl-muted">of ${g.target.toLocaleString()} ({pct}%)</span>
              </div>
              <div className="dl-bar" style={{ marginBottom: 14 }}>
                <i style={{ width: `${pct}%`, background: g.color }} />
              </div>

              <div className="dl-row" style={{ gap: 6 }}>
                <button className="dl-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => addSavings(g.id, 10)}>
                  <Plus size={13} /> $10
                </button>
                <button className="dl-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => addSavings(g.id, 25)}>
                  +$25
                </button>
                <button className="dl-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => addSavings(g.id, 100)}>
                  +$100
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
