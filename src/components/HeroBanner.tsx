import React from 'react';
import type { TimeOfDay, WeatherKind } from '../types/planner';

export type HeroSceneKind =
  | 'today'
  | 'calendar'
  | 'plans'
  | 'journal'
  | 'account'
  | 'garden'
  | 'yoga'
  | 'athlete'
  | 'student'
  | 'travel'
  | 'health'
  | 'money'
  | 'family'
  | 'library';

interface HeroBannerProps {
  scene: HeroSceneKind;
  tall?: boolean;
  skyTime?: TimeOfDay;
  weather?: WeatherKind;
  children: React.ReactNode;
}

interface Palette {
  sky: [string, string, string];
  sun: string;
  hills: [string, string, string];
  trees: string;
  stars?: boolean;
  mountains?: boolean;
  tent?: boolean;
  windmill?: boolean;
  balloon?: boolean;
}

const PALETTES: Record<HeroSceneKind, Palette> = {
  today: {
    sky: ['#3e36ad', '#7e5cd1', '#f39c6b'],
    sun: '#ffd08a',
    hills: ['#eab06d', '#e46c98', '#6846a8'],
    trees: '#2d7a64',
    stars: true,
    windmill: true,
  },
  calendar: {
    sky: ['#2f5fd0', '#5a94eb', '#a6cffc'],
    sun: '#ffe388',
    hills: ['#dce8f7', '#eef5ff', '#9ec0e8'],
    trees: '#1f7a54',
    stars: true,
    windmill: true,
  },
  plans: {
    sky: ['#2e5fd1', '#5c97ec', '#a9d3fa'],
    sun: '#ffe27a',
    hills: ['#84d189', '#49a86d', '#246f4f'],
    trees: '#1d6644',
    mountains: true,
    balloon: true,
  },
  journal: {
    sky: ['#4333a8', '#8d5cc9', '#ef986d'],
    sun: '#ffd48a',
    hills: ['#f0ae74', '#d86ea4', '#794cb8'],
    trees: '#2f4570',
    tent: true,
    balloon: true,
  },
  account: {
    sky: ['#2d64d4', '#65a2f0', '#b7dcfa'],
    sun: '#ffe47a',
    hills: ['#f3ca6b', '#52c48c', '#2b95c4'],
    trees: '#227a5c',
    windmill: true,
    balloon: true,
  },
  garden: {
    sky: ['#1f7a68', '#48b89f', '#b5f0d8'],
    sun: '#fff1a6',
    hills: ['#8ee0a4', '#4cb87b', '#278458'],
    trees: '#1d6140',
    windmill: true,
  },
  yoga: {
    sky: ['#4c3ca8', '#8d74d8', '#f2b8a2'],
    sun: '#ffe0a8',
    hills: ['#d9a7c7', '#9b7ec4', '#5c4b99'],
    trees: '#3c316e',
    stars: true,
  },
  athlete: {
    sky: ['#1e50b5', '#4c8ee6', '#a4d4ff'],
    sun: '#ffe066',
    hills: ['#68c48c', '#369b6c', '#1e6e50'],
    trees: '#18543c',
    mountains: true,
  },
  student: {
    sky: ['#2f499c', '#5e7ed6', '#b8caf8'],
    sun: '#ffe599',
    hills: ['#9eb5e8', '#6882c7', '#42589c'],
    trees: '#2d3f75',
  },
  travel: {
    sky: ['#2c60c8', '#62a4ed', '#c2e4ff'],
    sun: '#ffe074',
    hills: ['#f0be7a', '#6eb8a6', '#2e7d8a'],
    trees: '#22665e',
    balloon: true,
  },
  health: {
    sky: ['#16756b', '#38b59c', '#a9edd9'],
    sun: '#fff0a8',
    hills: ['#7ed9a8', '#3da67a', '#1f7054'],
    trees: '#16523d',
  },
  money: {
    sky: ['#283b82', '#4c6ec2', '#b3b0f5'],
    sun: '#ffd882',
    hills: ['#98a6de', '#6575b8', '#42508a'],
    trees: '#2c396b',
  },
  family: {
    sky: ['#823978', '#c8649b', '#f7b28b'],
    sun: '#ffe194',
    hills: ['#f2a799', '#cf6e9a', '#864785'],
    trees: '#572f66',
    balloon: true,
  },
  library: {
    sky: ['#372f8c', '#6c5ac4', '#c59ce8'],
    sun: '#ffe0a3',
    hills: ['#b48fd9', '#7d5db5', '#4c3882'],
    trees: '#352661',
    stars: true,
  },
};

export const HeroBanner: React.FC<HeroBannerProps> = ({
  scene,
  tall = false,
  skyTime,
  weather = 'clear',
  children,
}) => {
  let pal = PALETTES[scene] || PALETTES.today;

  if (scene === 'today' && skyTime) {
    if (skyTime === 'dawn') {
      pal = { ...pal, sky: ['#2e3a8c', '#c96f9c', '#ffd18c'], sun: '#ffe89e' };
    } else if (skyTime === 'day') {
      pal = { ...pal, sky: ['#2b63d6', '#67a5f2', '#c2e4ff'], sun: '#ffe678', stars: false };
    } else if (skyTime === 'night') {
      pal = { ...pal, sky: ['#0a1026', '#19264f', '#2f3f75'], sun: '#e8efff', stars: true };
    }
  }

  const gradId = `sky-${scene}-${skyTime || 'default'}`;

  return (
    <section className={`dl-hero ${tall ? 'tall' : ''}`}>
      <svg className="dl-hero-svg" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.sky[0]} />
            <stop offset="58%" stopColor={pal.sky[1]} />
            <stop offset="100%" stopColor={pal.sky[2]} />
          </linearGradient>
        </defs>
        <rect width="1000" height="300" fill={`url(#${gradId})`} />

        {/* Stars */}
        {pal.stars && (
          <g fill="#ffffff" opacity="0.65">
            <circle cx="95" cy="48" r="1.4" />
            <circle cx="180" cy="72" r="1.1" />
            <circle cx="290" cy="34" r="1.6" />
            <circle cx="420" cy="58" r="1.2" />
            <circle cx="540" cy="28" r="1.5" />
            <circle cx="720" cy="44" r="1.3" />
            <circle cx="840" cy="64" r="1.7" />
            <circle cx="910" cy="36" r="1.2" />
          </g>
        )}

        {/* Sun / Moon */}
        <circle cx="495" cy="175" r="74" fill={pal.sun} opacity="0.18" />
        <circle cx="495" cy="175" r="46" fill={pal.sun} opacity="0.32" />
        <circle cx="495" cy="175" r="28" fill={pal.sun} />

        {/* Birds */}
        <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" fill="none" strokeLinecap="round">
          <path d="M405 148 q6 -5 12 0 q6 -5 12 0" />
          <path d="M432 158 q4 -4 8 0 q4 -4 8 0" />
        </g>

        {/* Hot air balloon */}
        {pal.balloon && (
          <g transform="translate(365, 136)">
            <ellipse cx="0" cy="0" rx="9" ry="11" fill="#ff6f61" />
            <path d="M-4 10 L4 10 L2 16 L-2 16 Z" fill="#ffd166" />
          </g>
        )}

        {/* Mountains for Plans / Athlete */}
        {pal.mountains && (
          <g>
            <polygon points="620,210 710,95 800,210" fill="#4f6d9e" opacity="0.8" />
            <polygon points="710,95 685,128 710,120 735,130" fill="#ffffff" opacity="0.92" />
            <polygon points="730,215 840,75 950,215" fill="#3a5687" />
            <polygon points="840,75 805,122 835,112 872,126" fill="#ffffff" opacity="0.95" />
          </g>
        )}

        {/* Rolling hills */}
        <path d="M0 198 Q240 165 500 196 T1000 185 V300 H0 Z" fill={pal.hills[0]} />
        <path d="M0 225 Q310 196 620 228 T1000 218 V300 H0 Z" fill={pal.hills[1]} />
        <path d="M0 258 Q380 238 720 260 T1000 250 V300 H0 Z" fill={pal.hills[2]} />

        {/* Tent & Campfire for Journal */}
        {pal.tent && (
          <g transform="translate(765, 180)">
            <polygon points="0,48 48,-16 96,48" fill="#f7c85c" />
            <polygon points="48,-16 96,48 64,48" fill="#e09a3e" />
            <polygon points="36,48 48,14 60,48" fill="#4b3556" />
            <circle cx="122" cy="36" r="14" fill="#ff944d" opacity="0.3" />
            <path d="M115 46 Q122 28 129 46 Z" fill="#ff7338" />
          </g>
        )}

        {/* Windmill */}
        {pal.windmill && (
          <g transform="translate(925, 188)" opacity="0.88">
            <rect x="-4" y="0" width="8" height="32" fill="#e8eefc" />
            <g stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round">
              <line x1="-14" y1="-10" x2="14" y2="10" />
              <line x1="-14" y1="10" x2="14" y2="-10" />
            </g>
          </g>
        )}

        {/* Trees */}
        {[85, 195, 290, 415, 580, 695, 815].map((tx, idx) => {
          const ty = 224 + (idx % 3) * 14;
          const h = 24 + (idx % 2) * 8;
          return (
            <g key={tx}>
              <rect x={tx - 2} y={ty} width="4" height="8" fill="#4e3422" />
              <polygon
                points={`${tx},${ty - h} ${tx - 10},${ty} ${tx + 10},${ty}`}
                fill={pal.trees}
                opacity="0.92"
              />
            </g>
          );
        })}

        {/* Weather overlays */}
        {weather === 'cloudy' && (
          <g fill="rgba(255,255,255,0.22)">
            <ellipse cx="220" cy="70" rx="68" ry="20" />
            <ellipse cx="740" cy="85" rx="80" ry="22" />
          </g>
        )}
        {weather === 'rain' && (
          <g stroke="rgba(210,232,255,0.42)" strokeWidth="1.5" strokeLinecap="round">
            {Array.from({ length: 18 }).map((_, i) => (
              <line key={i} x1={50 + i * 52} y1={25 + (i % 3) * 20} x2={42 + i * 52} y2={48 + (i % 3) * 20} />
            ))}
          </g>
        )}
        {weather === 'snow' && (
          <g fill="rgba(255,255,255,0.75)">
            {Array.from({ length: 22 }).map((_, i) => (
              <circle key={i} cx={40 + i * 44} cy={22 + ((i * 37) % 130)} r="2.2" />
            ))}
          </g>
        )}
      </svg>
      <div className="dl-hero-content">{children}</div>
    </section>
  );
};
