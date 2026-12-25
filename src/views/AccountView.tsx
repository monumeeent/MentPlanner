import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Clock,
  Download,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  LogOut,
  Moon,
  Sun,
  Upload,
  User,
} from 'lucide-react';
import { usePlanner } from '../store/PlannerContext';
import { HeroBanner } from '../components/HeroBanner';
import { pad2 } from '../utils/parser';

export const AccountView: React.FC = () => {
  const {
    state,
    setTheme,
    updateProfile,
    updatePlanHours,
    exportBackup,
    importBackup,
    deleteAccount,
    showToast,
  } = usePlanner();

  const [name, setName] = useState(state.name);
  const [email, setEmail] = useState(state.email);
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const initials = state.name
    .split(' ')
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const leftPct = (state.planFrom / 24) * 100;
  const rightPct = (state.planTo / 24) * 100;
  const spanHours = state.planTo - state.planFrom;

  return (
    <div>
      <HeroBanner scene="account">
        <div className="dl-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1>Account</h1>
            <p className="dl-hero-sub">{state.email}</p>
          </div>
          <button
            className="dl-chip"
            onClick={() => showToast('Demo session stays signed in')}
          >
            <LogOut size={14} /> Log out
          </button>
        </div>
      </HeroBanner>

      {/* You & Planning */}
      <div className="dl-grid-2">
        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-primary-soft)', color: 'var(--dl-primary-2)' }}>
              <User size={18} />
            </div>
            <div>
              <h2>You</h2>
              <div className="dl-sub">Your name is used in the greeting</div>
            </div>
          </div>

          <div className="dl-row" style={{ gap: 14, marginBottom: 16 }}>
            <div className="dl-avatar" style={{ width: 64, height: 64, fontSize: 20 }}>
              {state.avatarUrl ? <img src={state.avatarUrl} alt={state.name} /> : initials}
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => updateProfile(name, email, String(reader.result));
                reader.readAsDataURL(f);
              }}
            />
            <button
              className="dl-btn"
              onClick={() => avatarInputRef.current?.click()}
            >
              <Camera size={14} /> Change photo
            </button>
            <button
              className="dl-btn ghost"
              style={{ border: 0 }}
              onClick={() => updateProfile(name, email, '')}
            >
              Remove
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                Email
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <button
                className="dl-btn primary"
                onClick={() => updateProfile(name, email)}
              >
                Save changes
              </button>
            </div>
          </div>
        </div>

        {/* Planning + Appearance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="dl-card">
            <div className="dl-card-hd">
              <div className="dl-ico" style={{ background: 'var(--p-lavender)', color: '#a78bfa' }}>
                <Clock size={18} />
              </div>
              <div>
                <h2>Planning</h2>
                <div className="dl-sub">“Plan my day” only uses these hours</div>
              </div>
            </div>

            <div className="dl-between" style={{ marginBottom: 14 }}>
              <div>
                <div className="dl-muted" style={{ fontSize: 12 }}>Start planning at</div>
                <div className="dl-display" style={{ fontSize: 34 }}>{pad2(state.planFrom)}:00</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="dl-muted" style={{ fontSize: 12 }}>Stop planning at</div>
                <div className="dl-display" style={{ fontSize: 34 }}>{pad2(state.planTo)}:00</div>
              </div>
            </div>

            {/* Dual-range visual bar + accessible sliders */}
            <div
              style={{
                position: 'relative',
                height: 44,
                background: 'var(--dl-surface-2)',
                border: '1px solid var(--dl-line)',
                borderRadius: 14,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${leftPct}%`,
                  width: `${Math.max(4, rightPct - leftPct)}%`,
                  background: 'linear-gradient(90deg, #5f78ff, #9b6dff)',
                  borderRadius: 12,
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {spanHours} hours
              </div>
            </div>

            <div className="dl-grid-2" style={{ marginTop: 12 }}>
              <div>
                <label className="dl-muted" style={{ fontSize: 11.5 }}>Start ({pad2(state.planFrom)}:00)</label>
                <input
                  type="range"
                  min={5}
                  max={state.planTo - 2}
                  value={state.planFrom}
                  onChange={(e) => updatePlanHours(Number(e.target.value), state.planTo)}
                  style={{ padding: 0, width: '100%' }}
                />
              </div>
              <div>
                <label className="dl-muted" style={{ fontSize: 11.5 }}>Stop ({pad2(state.planTo)}:00)</label>
                <input
                  type="range"
                  min={state.planFrom + 2}
                  max={23}
                  value={state.planTo}
                  onChange={(e) => updatePlanHours(state.planFrom, Number(e.target.value))}
                  style={{ padding: 0, width: '100%' }}
                />
              </div>
            </div>
          </div>

          <div className="dl-card">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                className="dl-btn"
                style={{
                  justifyContent: 'center',
                  padding: '14px',
                  borderColor: state.theme === 'light' ? 'var(--dl-primary)' : 'var(--dl-line)',
                  background: state.theme === 'light' ? 'var(--dl-primary-soft)' : 'var(--dl-surface-2)',
                }}
                onClick={() => setTheme('light')}
              >
                <Sun size={16} /> Light
              </button>
              <button
                className="dl-btn"
                style={{
                  justifyContent: 'center',
                  padding: '14px',
                  borderColor: state.theme === 'dark' ? 'var(--dl-primary)' : 'var(--dl-line)',
                  background: state.theme === 'dark' ? 'var(--dl-primary-soft)' : 'var(--dl-surface-2)',
                }}
                onClick={() => setTheme('dark')}
              >
                <Moon size={16} /> Dark
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Password & Your Data */}
      <div className="dl-grid-2">
        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-mint-soft)', color: 'var(--dl-mint)' }}>
              <KeyRound size={18} />
            </div>
            <div>
              <h2>Password</h2>
              <div className="dl-sub">At least 8 characters</div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPw.length < 8) {
                showToast('New password must be at least 8 characters');
                return;
              }
              setCurPw('');
              setNewPw('');
              showToast('Password updated');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                Current password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showCur ? 'text' : 'password'}
                  value={curPw}
                  onChange={(e) => setCurPw(e.target.value)}
                  style={{ width: '100%', paddingRight: 38 }}
                />
                <button
                  type="button"
                  onClick={() => setShowCur((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: 10,
                    border: 0,
                    background: 'transparent',
                    color: 'var(--dl-ink-3)',
                    cursor: 'pointer',
                  }}
                >
                  {showCur ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                New password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  style={{ width: '100%', paddingRight: 38 }}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: 10,
                    border: 0,
                    background: 'transparent',
                    color: 'var(--dl-ink-3)',
                    cursor: 'pointer',
                  }}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <button type="submit" className="dl-btn primary">
                Change password
              </button>
            </div>
          </form>
        </div>

        <div className="dl-card">
          <div className="dl-card-hd">
            <div className="dl-ico" style={{ background: 'var(--dl-amber-soft)', color: 'var(--dl-amber)' }}>
              <HardDrive size={18} />
            </div>
            <div>
              <h2>Your data</h2>
              <div className="dl-sub">One file with everything in your planner</div>
            </div>
          </div>

          <div
            className="dl-between"
            style={{
              background: 'var(--dl-surface-2)',
              border: '1px solid var(--dl-line)',
              borderRadius: 16,
              padding: 14,
              marginBottom: 12,
            }}
          >
            <div>
              <strong>Download a backup</strong>
              <div className="dl-muted" style={{ fontSize: 12.5 }}>
                Keep a copy, or move to another computer.
              </div>
            </div>
            <button className="dl-btn" onClick={exportBackup}>
              <Download size={14} /> Download
            </button>
          </div>

          <div
            className="dl-between"
            style={{
              background: 'var(--dl-surface-2)',
              border: '1px solid var(--dl-line)',
              borderRadius: 16,
              padding: 14,
            }}
          >
            <div>
              <strong>Restore a backup</strong>
              <div className="dl-muted" style={{ fontSize: 12.5 }}>
                Pick a file you downloaded before.
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importBackup(f);
              }}
            />
            <button className="dl-btn" onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} /> Choose file
            </button>
          </div>
        </div>
      </div>

      {/* Delete account */}
      <div className="dl-card dl-card-gap">
        <div className="dl-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="dl-row">
            <div className="dl-ico" style={{ background: 'var(--dl-coral-soft)', color: 'var(--dl-coral)' }}>
              <AlertTriangle size={18} />
            </div>
            <div>
              <strong>Delete account</strong>
              <div className="dl-muted" style={{ fontSize: 12.5 }}>
                Removes your account and everything in your planner.
              </div>
            </div>
          </div>
          <button
            className="dl-btn danger"
            onClick={() => {
              deleteAccount();
              setName('You');
              setEmail('');
            }}
          >
            Delete account
          </button>
        </div>
      </div>
    </div>
  );
};
