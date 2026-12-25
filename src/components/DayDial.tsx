import React from 'react';
import type { TimelineBlock } from '../types/planner';

interface DayDialProps {
  hourDecimal: number; // e.g., 20.3 = 20:18
  blocks: TimelineBlock[];
}

export const DayDial: React.FC<DayDialProps> = ({ hourDecimal, blocks }) => {
  const r = 90;
  const cx = 115;
  const cy = 115;
  const circ = 2 * Math.PI * r;

  // Next upcoming block or wind-down
  const sorted = [...blocks].sort((a, b) => a.s - b.s);
  const nextBlock = sorted.find((b) => b.s > hourDecimal) || sorted[sorted.length - 1];
  const minsUntilNext = nextBlock
    ? Math.max(0, Math.round((nextBlock.s - hourDecimal) * 60))
    : 42;

  const angleRad = ((hourDecimal / 24) * 360 - 90) * (Math.PI / 180);
  const dotX = cx + r * Math.cos(angleRad);
  const dotY = cy + r * Math.sin(angleRad);

  const nextStartH = nextBlock ? Math.floor(nextBlock.s) : 21;
  const nextStartM = nextBlock ? Math.round((nextBlock.s - nextStartH) * 60) : 0;
  const nextStartStr = `${String(nextStartH).padStart(2, '0')}:${String(nextStartM).padStart(2, '0')}`;

  return (
    <svg
      width="230"
      height="230"
      viewBox="0 0 230 230"
      style={{
        position: 'absolute',
        right: 28,
        top: 16,
        pointerEvents: 'none',
      }}
    >
      {/* Outer translucent ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="18"
      />

      {/* Scheduled block arcs */}
      {sorted.map((b) => {
        const startFrac = b.s / 24;
        const lenFrac = Math.max(0.02, b.d / 24);
        const dashLen = lenFrac * circ;
        const offset = -(startFrac * circ);
        return (
          <circle
            key={b.id}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${dashLen} ${circ}`}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        );
      })}

      {/* Highlighted upcoming amber arc */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#f5b52e"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${0.05 * circ} ${circ}`}
        strokeDashoffset={-((hourDecimal / 24) * circ)}
        transform={`rotate(-90 ${cx} ${cy})`}
      />

      {/* 12 / 18 / 00 / 06 labels */}
      <text x={cx} y="14" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.85)" fontWeight="600">
        12
      </text>
      <text x="220" y={cy + 3} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.85)" fontWeight="600">
        18
      </text>
      <text x={cx} y="224" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.85)" fontWeight="600">
        00
      </text>
      <text x="10" y={cy + 3} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.85)" fontWeight="600">
        06
      </text>

      {/* Current time dot */}
      <circle cx={dotX} cy={dotY} r="7" fill="#ffffff" />
      <circle cx={dotX} cy={dotY} r="3.5" fill="#e5486a" />

      {/* Center white disk */}
      <circle cx={cx} cy={cy} r="58" fill="rgba(255,255,255,0.96)" />
      <text x={cx} y="92" textAnchor="middle" fontSize="11" fill="#3451e8" fontWeight="600">
        Free time
      </text>
      <text x={cx} y="109" textAnchor="middle" fontSize="11.5" fill="#141a2e" fontWeight="700">
        {nextBlock ? nextBlock.t.slice(0, 18) : 'Read + wind down'}
      </text>
      <text x={cx} y="121" textAnchor="middle" fontSize="10.5" fill="#6b7590">
        next
      </text>
      <text
        x={cx}
        y="148"
        textAnchor="middle"
        fontSize="30"
        fill="#141a2e"
        fontFamily="Instrument Serif, Georgia, serif"
      >
        {minsUntilNext}m
      </text>
      <text x={cx} y="164" textAnchor="middle" fontSize="10" fill="#6b7590">
        starts {nextStartStr}
      </text>
    </svg>
  );
};
