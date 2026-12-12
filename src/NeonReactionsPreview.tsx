import React, { useState, useEffect } from 'react';

type ReactionId = 'banger' | 'goosebumps' | 'repeat' | 'deep' | 'melancholic';

interface ReactionConfig {
  id: ReactionId;
  label: string;
  dotColor: string;
  glowColor: string;
  haloBg: string;
  pillActiveBorder: string;
  pillActiveBg: string;
  defaultCount: number;
  labelClass: string;
  renderSvg: (isHero: boolean, isPaused: boolean) => React.ReactNode;
}

interface BurstParticle {
  id: string;
  tx: number;
  ty: number;
  color: string;
  size: number;
}

const REACTIONS: ReactionConfig[] = [
  {
    id: 'banger',
    label: 'BANGER!',
    dotColor: '#f59e0b',
    glowColor: 'rgba(251, 146, 60, 0.85)',
    haloBg: 'rgba(245, 158, 11, 0.16)',
    pillActiveBorder: 'rgba(245, 158, 11, 0.55)',
    pillActiveBg: 'rgba(245, 158, 11, 0.12)',
    defaultCount: 164,
    labelClass: 'font-black italic tracking-wider uppercase',
    renderSvg: (isHero, isPaused) => (
      <svg
        viewBox="0 0 120 120"
        className={isHero ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-9 h-9'}
        fill="none"
        style={{
          filter: isHero
            ? 'drop-shadow(0 0 18px rgba(251, 146, 60, 0.7))'
            : 'drop-shadow(0 0 6px rgba(251, 146, 60, 0.6))',
        }}
      >
        <defs>
          <radialGradient id="banger-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
            <stop offset="28%" stopColor="#fde047" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#f97316" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="banger-stroke-outer" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
          <linearGradient id="banger-stroke-inner" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#fb7185" />
          </linearGradient>
        </defs>

        {/* Warm Luminous Center */}
        <circle
          cx="60"
          cy="60"
          r="34"
          fill="url(#banger-core)"
          className={!isPaused ? 'animate-banger-core' : ''}
        />

        {/* Outer Jagged Starburst */}
        <g className={!isPaused ? 'animate-banger-outer' : ''} style={{ transformOrigin: '60px 60px' }}>
          <polygon
            points="60,12 69,34 91,20 83,44 108,45 88,61 106,79 81,77 86,102 65,86 55,109 48,84 25,97 36,74 13,71 34,56 17,36 42,41 39,16 56,34"
            fill="rgba(251, 146, 60, 0.14)"
            stroke="url(#banger-stroke-outer)"
            strokeWidth={isHero ? '2.2' : '3.4'}
            strokeLinejoin="round"
          />
        </g>

        {/* Inner Rotated Jagged Starburst */}
        <g className={!isPaused ? 'animate-banger-inner' : ''} style={{ transformOrigin: '60px 60px' }}>
          <polygon
            points="60,24 67,43 86,34 78,52 96,58 78,66 88,84 69,77 62,96 53,78 35,86 43,67 24,60 43,52 34,34 52,42"
            fill="rgba(253, 224, 71, 0.2)"
            stroke="url(#banger-stroke-inner)"
            strokeWidth={isHero ? '1.8' : '2.8'}
            strokeLinejoin="round"
          />
        </g>

        {/* Hot White-Yellow Center Spark */}
        <circle cx="60" cy="60" r={isHero ? '4.5' : '6'} fill="#ffffff" />

        {/* Tiny Floating Spark Triangles */}
        <polygon
          points="21,82 27,79 25,86"
          stroke="#fb7185"
          strokeWidth="1.6"
          fill="rgba(251, 113, 133, 0.25)"
          className={!isPaused ? 'animate-spark-twinkle' : ''}
        />
        <polygon
          points="96,26 101,24 99,30"
          stroke="#fde047"
          strokeWidth="1.5"
          fill="rgba(253, 224, 71, 0.3)"
          className={!isPaused ? 'animate-spark-twinkle-delayed' : ''}
        />
      </svg>
    ),
  },
  {
    id: 'goosebumps',
    label: 'Goosebumps!',
    dotColor: '#22d3ee',
    glowColor: 'rgba(34, 211, 238, 0.85)',
    haloBg: 'rgba(34, 211, 238, 0.16)',
    pillActiveBorder: 'rgba(34, 211, 238, 0.55)',
    pillActiveBg: 'rgba(34, 211, 238, 0.12)',
    defaultCount: 119,
    labelClass: 'font-bold tracking-wide',
    renderSvg: (isHero, isPaused) => (
      <svg
        viewBox="0 0 120 120"
        className={isHero ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-9 h-9'}
        fill="none"
        style={{
          filter: isHero
            ? 'drop-shadow(0 0 16px rgba(34, 211, 238, 0.75))'
            : 'drop-shadow(0 0 6px rgba(34, 211, 238, 0.6))',
        }}
      >
        <defs>
          <linearGradient id="goose-grad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="50%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#2dd4bf" />
          </linearGradient>
        </defs>

        {/* Soft Ambient Cyan Aura */}
        <ellipse cx="60" cy="60" rx="42" ry="22" fill="rgba(34, 211, 238, 0.12)" />

        {/* Secondary Ghost Shiver Wave */}
        <polyline
          points="14,60 24,60 29,48 34,74 39,34 44,86 49,24 54,94 60,20 66,94 71,26 76,84 81,36 86,72 91,50 96,60 106,60"
          stroke="#06b6d4"
          strokeOpacity="0.4"
          strokeWidth={isHero ? '2' : '3'}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(2, 2)"
        />

        {/* Primary High-Frequency Electric Shiver Waveform */}
        <polyline
          className={!isPaused ? 'animate-goose-shiver' : ''}
          points="14,60 24,60 29,48 34,74 39,34 44,86 49,24 54,94 60,20 66,94 71,26 76,84 81,36 86,72 91,50 96,60 106,60"
          stroke="url(#goose-grad)"
          strokeWidth={isHero ? '2.6' : '4'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 4-Point Electric Sparkles */}
        <path
          d="M28 33 L30 39 L36 41 L30 43 L28 49 L26 43 L20 41 L26 39 Z"
          fill="#a5f3fc"
          className={!isPaused ? 'animate-spark-twinkle' : ''}
        />
        <path
          d="M92 31 L93.5 35.5 L98 37 L93.5 38.5 L92 43 L90.5 38.5 L86 37 L90.5 35.5 Z"
          fill="#67e8f9"
          className={!isPaused ? 'animate-spark-twinkle-delayed' : ''}
        />
        <path
          d="M24 76 L25.2 79.8 L29 81 L25.2 82.2 L24 86 L22.8 82.2 L19 81 L22.8 79.8 Z"
          fill="#2dd4bf"
          className={!isPaused ? 'animate-spark-twinkle-delayed' : ''}
        />
        <circle cx="94" cy="79" r="2.2" fill="#a5f3fc" />
      </svg>
    ),
  },
  {
    id: 'repeat',
    label: 'On repeat!',
    dotColor: '#d946ef',
    glowColor: 'rgba(217, 70, 239, 0.85)',
    haloBg: 'rgba(217, 70, 239, 0.16)',
    pillActiveBorder: 'rgba(217, 70, 239, 0.55)',
    pillActiveBg: 'rgba(217, 70, 239, 0.12)',
    defaultCount: 143,
    labelClass: 'font-bold tracking-wide',
    renderSvg: (isHero, isPaused) => (
      <svg
        viewBox="0 0 120 120"
        className={isHero ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-9 h-9'}
        fill="none"
        style={{
          filter: isHero
            ? 'drop-shadow(0 0 18px rgba(217, 70, 239, 0.78))'
            : 'drop-shadow(0 0 6px rgba(217, 70, 239, 0.65))',
        }}
      >
        <defs>
          <linearGradient id="repeat-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5d0fe" />
            <stop offset="45%" stopColor="#e879f9" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
        </defs>

        {/* Outer Echo Halo */}
        <path
          d="M36 42 C22 42, 16 51, 16 60 C16 69, 22 78, 36 78 C49 78, 71 42, 84 42 C98 42, 104 51, 104 60 C104 69, 98 78, 84 78 C71 78, 49 42, 36 42 Z"
          stroke="#c026d3"
          strokeOpacity="0.32"
          strokeWidth={isHero ? '8' : '11'}
          strokeLinecap="round"
          className={!isPaused ? 'animate-repeat-echo' : ''}
        />

        {/* Main Glowing Infinity Loop */}
        <path
          d="M36 42 C22 42, 16 51, 16 60 C16 69, 22 78, 36 78 C49 78, 71 42, 84 42 C98 42, 104 51, 104 60 C104 69, 98 78, 84 78 C71 78, 49 42, 36 42 Z"
          stroke="url(#repeat-grad)"
          strokeWidth={isHero ? '4' : '5.5'}
          strokeLinecap="round"
        />

        {/* Inner Crisp Core Highlight */}
        <path
          d="M36 42 C22 42, 16 51, 16 60 C16 69, 22 78, 36 78 C49 78, 71 42, 84 42 C98 42, 104 51, 104 60 C104 69, 98 78, 84 78 C71 78, 49 42, 36 42 Z"
          stroke="#fae8ff"
          strokeOpacity="0.75"
          strokeWidth={isHero ? '1.3' : '1.8'}
          strokeLinecap="round"
        />

        {/* Nested Play Triangle Inside Right Loop */}
        <polygon
          points="81,53 81,67 93,60"
          fill="rgba(240, 171, 252, 0.35)"
          stroke="#f5d0fe"
          strokeWidth={isHero ? '2' : '2.6'}
          strokeLinejoin="round"
          className={!isPaused ? 'animate-play-beat' : ''}
          style={{ transformOrigin: '86px 60px' }}
        />
      </svg>
    ),
  },
  {
    id: 'deep',
    label: 'DEEP!',
    dotColor: '#4ade80',
    glowColor: 'rgba(74, 222, 128, 0.85)',
    haloBg: 'rgba(74, 222, 128, 0.16)',
    pillActiveBorder: 'rgba(74, 222, 128, 0.55)',
    pillActiveBg: 'rgba(74, 222, 128, 0.12)',
    defaultCount: 131,
    labelClass: 'font-extrabold tracking-wider uppercase',
    renderSvg: (isHero, isPaused) => (
      <svg
        viewBox="0 0 120 120"
        className={isHero ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-9 h-9'}
        fill="none"
        style={{
          filter: isHero
            ? 'drop-shadow(0 0 18px rgba(74, 222, 128, 0.78))'
            : 'drop-shadow(0 0 6px rgba(74, 222, 128, 0.65))',
        }}
      >
        <defs>
          <linearGradient id="deep-brain-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bef264" />
            <stop offset="50%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>

        {/* Crown Signal Wave */}
        <path
          d="M47 22 C54 15, 66 15, 73 22"
          stroke="#bef264"
          strokeWidth="2"
          strokeLinecap="round"
          className={!isPaused ? 'animate-crown-wave' : ''}
        />
        <line
          x1="60"
          y1="21"
          x2="60"
          y2="34"
          stroke="#bef264"
          strokeWidth={isHero ? '2.2' : '3'}
          strokeLinecap="round"
        />
        <circle cx="60" cy="21" r={isHero ? '3.5' : '4.5'} fill="#ecfccb" />

        {/* Left Hemisphere */}
        <path
          d="M60 35 C53 29, 42 30, 37 37 C29 38, 24 45, 25 53 C19 59, 19 69, 25 75 C23 83, 29 91, 37 92 C42 98, 53 98, 60 92 Z"
          fill="rgba(74, 222, 128, 0.14)"
          stroke="url(#deep-brain-grad)"
          strokeWidth={isHero ? '2.6' : '3.6'}
          strokeLinejoin="round"
        />

        {/* Right Hemisphere */}
        <path
          d="M60 35 C67 29, 78 30, 83 37 C91 38, 96 45, 95 53 C101 59, 101 69, 95 75 C97 83, 91 91, 83 92 C78 98, 67 98, 60 92 Z"
          fill="rgba(74, 222, 128, 0.14)"
          stroke="url(#deep-brain-grad)"
          strokeWidth={isHero ? '2.6' : '3.6'}
          strokeLinejoin="round"
        />

        {/* Neural Folds (Left & Right) */}
        <g className={!isPaused ? 'animate-neural-pulse' : ''}>
          <path
            d="M46 45 C39 45, 36 50, 39 55 M48 62 C39 62, 35 68, 39 74 M49 79 C42 79, 39 84, 42 88"
            stroke="#bef264"
            strokeWidth={isHero ? '2.2' : '3'}
            strokeLinecap="round"
          />
          <path
            d="M74 45 C81 45, 84 50, 81 55 M72 62 C81 62, 85 68, 81 74 M71 79 C78 79, 81 84, 78 88"
            stroke="#bef264"
            strokeWidth={isHero ? '2.2' : '3'}
            strokeLinecap="round"
          />
        </g>

        {/* Central Corpus Axis */}
        <line
          x1="60"
          y1="35"
          x2="60"
          y2="92"
          stroke="#86efac"
          strokeWidth={isHero ? '2' : '2.8'}
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'melancholic',
    label: 'Melancholic...',
    dotColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.85)',
    haloBg: 'rgba(56, 189, 248, 0.16)',
    pillActiveBorder: 'rgba(56, 189, 248, 0.55)',
    pillActiveBg: 'rgba(56, 189, 248, 0.12)',
    defaultCount: 99,
    labelClass: 'font-medium tracking-wide',
    renderSvg: (isHero, isPaused) => (
      <svg
        viewBox="0 0 120 120"
        className={isHero ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-9 h-9'}
        fill="none"
        style={{
          filter: isHero
            ? 'drop-shadow(0 0 18px rgba(56, 189, 248, 0.78))'
            : 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.65))',
        }}
      >
        <defs>
          <linearGradient id="moon-melt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        {/* Melting Crescent Moon */}
        <path
          d="M66 22 C43 24, 28 44, 30 67 C32 86, 48 99, 67 99 C74 99, 80 97, 85 94 C85 99, 87 103, 90 103 C93 103, 95 99, 95 94 C95 89, 91 84, 91 80 C93 78, 95 76, 97 73 C84 80, 66 76, 57 63 C48 50, 52 32, 66 22 Z"
          fill="rgba(56, 189, 248, 0.18)"
          stroke="url(#moon-melt-grad)"
          strokeWidth={isHero ? '2.6' : '3.6'}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Inner Crescent Shimmer Line */}
        <path
          d="M55 29 C39 36, 33 55, 39 72 C43 83, 53 91, 65 93"
          stroke="#e0f2fe"
          strokeOpacity="0.65"
          strokeWidth={isHero ? '1.5' : '2'}
          strokeLinecap="round"
        />

        {/* Dripping Liquid Teardrop */}
        <path
          d="M78 96 C78 96, 73 103, 73 107 C73 110, 75.2 112, 78 112 C80.8 112, 83 110, 83 107 C83 103, 78 96, 78 96 Z"
          fill="rgba(186, 230, 253, 0.35)"
          stroke="#7dd3fc"
          strokeWidth={isHero ? '2' : '2.6'}
          strokeLinejoin="round"
          className={!isPaused ? 'animate-teardrop-fall' : ''}
        />
      </svg>
    ),
  },
];

export default function NeonReactions() {
  const [dockMode, setDockMode] = useState<'pinned' | 'hover'>('pinned');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedId, setSelectedId] = useState<ReactionId | null>('banger');
  const [hoveredId, setHoveredId] = useState<ReactionId | null>(null);
  const [dockHovered, setDockHovered] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [counts, setCounts] = useState<Record<ReactionId, number>>({
    banger: 164,
    goosebumps: 119,
    repeat: 143,
    deep: 131,
    melancholic: 99,
  });

  const activeId: ReactionId = hoveredId || selectedId || 'banger';
  const activeReaction = REACTIONS.find((r) => r.id === activeId) || REACTIONS[0];
  const selectedReaction = selectedId ? REACTIONS.find((r) => r.id === selectedId) || null : null;
  const totalCount = Object.values(counts).reduce((sum, val) => sum + val, 0);

  const isDockVisible = dockMode === 'pinned' || dockHovered;

  useEffect(() => {
    const closeMenu = () => setDropdownOpen(false);
    if (dropdownOpen) {
      window.addEventListener('click', closeMenu);
    }
    return () => window.removeEventListener('click', closeMenu);
  }, [dropdownOpen]);

  const spawnBurst = (reaction: ReactionConfig) => {
    const newParticles: BurstParticle[] = Array.from({ length: 18 }).map((_, i) => {
      const angle = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const dist = 54 + Math.random() * 46;
      return {
        id: `${Date.now()}-${i}-${Math.random()}`,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist,
        color: i % 2 === 0 ? reaction.dotColor : '#ffffff',
        size: 2.5 + Math.random() * 3.5,
      };
    });
    setParticles(newParticles);
    setBurstKey((prev) => prev + 1);
  };

  const handleSelect = (reaction: ReactionConfig) => {
    const isDeselecting = selectedId === reaction.id;

    setCounts((prev) => {
      const next = { ...prev };
      if (selectedId) {
        next[selectedId] = Math.max(0, next[selectedId] - 1);
      }
      if (!isDeselecting) {
        next[reaction.id] = next[reaction.id] + 1;
      }
      return next;
    });

    if (isDeselecting) {
      setSelectedId(null);
    } else {
      setSelectedId(reaction.id);
      spawnBurst(reaction);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#131418] text-white flex items-center justify-center p-4 sm:p-6 font-sans select-none">
      <style>{`
        @keyframes heroPopIn {
          0% {
            opacity: 0;
            transform: scale(0.76) translateY(10px);
            filter: blur(6px);
          }
          65% {
            opacity: 1;
            transform: scale(1.06) translateY(-2px);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0px);
            filter: blur(0px);
          }
        }
        @keyframes shockwaveExpand {
          0% {
            opacity: 0.85;
            transform: translate(-50%, -50%) scale(0.35);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(1.95);
          }
        }
        @keyframes burstParticleOut {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0);
          }
        }
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spinReverseSlow {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes pulseCore {
          0%, 100% { transform: scale(0.95); opacity: 0.85; }
          50% { transform: scale(1.08); opacity: 1; }
        }
        @keyframes shiverJitter {
          0%, 100% { transform: translate(0, 0); }
          20% { transform: translate(-1.2px, 0.8px); }
          40% { transform: translate(1.2px, -0.8px); }
          60% { transform: translate(-0.8px, -1px); }
          80% { transform: translate(1px, 0.9px); }
        }
        @keyframes twinkleSpark {
          0%, 100% { opacity: 0.35; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes repeatEcho {
          0%, 100% { stroke-opacity: 0.22; }
          50% { stroke-opacity: 0.55; }
        }
        @keyframes playBeat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.16); }
        }
        @keyframes crownWave {
          0% { opacity: 0.2; transform: translateY(2px); }
          50% { opacity: 1; transform: translateY(-2px); }
          100% { opacity: 0.2; transform: translateY(2px); }
        }
        @keyframes neuralPulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
        @keyframes teardropFall {
          0% { opacity: 0; transform: translateY(-5px) scale(0.7); }
          35% { opacity: 1; transform: translateY(0px) scale(1); }
          85% { opacity: 0.9; transform: translateY(6px) scale(0.95); }
          100% { opacity: 0; transform: translateY(10px) scale(0.6); }
        }

        .animate-hero-pop {
          animation: heroPopIn 0.36s cubic-bezier(0.22, 1.35, 0.36, 1) forwards;
        }
        .animate-shockwave {
          animation: shockwaveExpand 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-burst-particle {
          animation: burstParticleOut 0.68s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-banger-outer {
          animation: spinSlow 18s linear infinite;
        }
        .animate-banger-inner {
          animation: spinReverseSlow 12s linear infinite;
        }
        .animate-banger-core {
          animation: pulseCore 2.2s ease-in-out infinite;
          transform-origin: 60px 60px;
        }
        .animate-goose-shiver {
          animation: shiverJitter 0.28s linear infinite;
        }
        .animate-spark-twinkle {
          animation: twinkleSpark 1.6s ease-in-out infinite;
          transform-box: fill-box;
          transform-origin: center;
        }
        .animate-spark-twinkle-delayed {
          animation: twinkleSpark 1.6s ease-in-out 0.8s infinite;
          transform-box: fill-box;
          transform-origin: center;
        }
        .animate-repeat-echo {
          animation: repeatEcho 2s ease-in-out infinite;
        }
        .animate-play-beat {
          animation: playBeat 1.4s ease-in-out infinite;
        }
        .animate-crown-wave {
          animation: crownWave 1.8s ease-in-out infinite;
        }
        .animate-neural-pulse {
          animation: neuralPulse 2s ease-in-out infinite;
        }
        .animate-teardrop-fall {
          animation: teardropFall 2.1s ease-in-out infinite;
        }
      `}</style>

      {/* Main Widget Card */}
      <div className="w-full max-w-[760px] rounded-[22px] overflow-hidden border border-white/[0.08] shadow-[0_28px_80px_rgba(0,0,0,0.85)] bg-[#1f2128]">
        {/* Top Dark Showcase Stage */}
        <div
          className="relative bg-[#070709] px-5 pt-5 pb-8 sm:px-7 sm:pt-6 sm:pb-9 flex flex-col items-center justify-between min-h-[370px] overflow-hidden"
          onMouseEnter={() => setDockHovered(true)}
          onMouseLeave={() => {
            setDockHovered(false);
            setHoveredId(null);
          }}
        >
          {/* Ambient Radial Glow Behind Hero */}
          <div
            className="pointer-events-none absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full blur-[95px] opacity-30 transition-colors duration-500"
            style={{ backgroundColor: activeReaction.dotColor }}
          />

          {/* Top Bar Controls */}
          <div className="w-full flex items-center justify-between z-20">
            {/* Top-Left Pinned / Hover Dropdown */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#18191f] hover:bg-[#20222a] border border-white/[0.08] text-sm font-medium text-zinc-200 transition-colors cursor-pointer"
              >
                <span className="capitalize">{dockMode}</span>
                <svg
                  viewBox="0 0 16 16"
                  className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                >
                  <path
                    d="M4 6l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 mt-1.5 w-32 rounded-xl bg-[#18191f] border border-white/10 shadow-2xl py-1 z-30">
                  {(['pinned', 'hover'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setDockMode(mode);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-1.5 text-sm capitalize flex items-center justify-between transition-colors cursor-pointer ${
                        dockMode === mode
                          ? 'text-white font-semibold bg-white/[0.07]'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                      }`}
                    >
                      <span>{mode}</span>
                      {dockMode === mode && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Top-Right Pause / Play Toggle Button */}
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume ambient animation' : 'Pause ambient animation'}
              title={isPaused ? 'Resume animations' : 'Pause animations'}
              className="w-10 h-10 rounded-full bg-[#18191f] hover:bg-[#22242d] border border-white/[0.08] flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
            >
              {isPaused ? (
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 ml-0.5" fill="currentColor">
                  <path d="M4.5 2.8l8.5 5.2-8.5 5.2V2.8z" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                  <rect x="4.5" y="3.2" width="2.4" height="9.6" rx="0.8" />
                  <rect x="9.1" y="3.2" width="2.4" height="9.6" rx="0.8" />
                </svg>
              )}
            </button>
          </div>

          {/* Center Hero Reaction Showcase */}
          <div className="relative flex flex-col items-center justify-center my-3 z-10">
            {/* Click Shockwave Ring & Radial Burst Particles */}
            {burstKey > 0 && (
              <div key={burstKey} className="pointer-events-none absolute top-1/2 left-1/2">
                <span
                  className="animate-shockwave absolute top-1/2 left-1/2 w-28 h-28 rounded-full border-2"
                  style={{
                    borderColor: activeReaction.dotColor,
                    boxShadow: `0 0 20px ${activeReaction.glowColor}`,
                  }}
                />
                {particles.map((p) => (
                  <span
                    key={p.id}
                    className="animate-burst-particle absolute top-1/2 left-1/2 rounded-full"
                    style={
                      {
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                        boxShadow: `0 0 8px ${p.color}`,
                        '--tx': `${p.tx}px`,
                        '--ty': `${p.ty}px`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            {/* Animated Hero SVG */}
            <div key={`${activeReaction.id}-${burstKey}`} className="animate-hero-pop flex flex-col items-center">
              <div className="flex items-center justify-center">
                {activeReaction.renderSvg(true, isPaused)}
              </div>

              {/* Glowing Colored Dot + Reaction Label Directly Below Hero */}
              <div className="flex items-center gap-2 mt-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: activeReaction.dotColor,
                    boxShadow: `0 0 10px ${activeReaction.glowColor}`,
                  }}
                />
                <span
                  className={`text-sm sm:text-[15px] text-white ${activeReaction.labelClass}`}
                  style={{
                    textShadow: `0 0 14px ${activeReaction.glowColor}`,
                  }}
                >
                  {activeReaction.label}
                </span>
              </div>
            </div>
          </div>

          {/* Floating Dark Pill Dock */}
          <div
            className={`mt-4 transition-all duration-300 z-20 ${
              isDockVisible
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-40 translate-y-1 scale-95'
            }`}
          >
            <div className="flex items-center gap-3 sm:gap-5 px-4 sm:px-6 py-2.5 rounded-full bg-[#13141a]/95 border border-white/[0.06] shadow-[0_14px_34px_rgba(0,0,0,0.8)] backdrop-blur-xl">
              {REACTIONS.map((reaction) => {
                const isSelected = selectedId === reaction.id;
                const isHovered = hoveredId === reaction.id;

                return (
                  <button
                    key={reaction.id}
                    type="button"
                    onClick={() => handleSelect(reaction)}
                    onMouseEnter={() => setHoveredId(reaction.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    aria-label={reaction.label}
                    className="relative w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-200 cursor-pointer focus:outline-none"
                    style={{
                      backgroundColor: isSelected
                        ? reaction.haloBg
                        : isHovered
                        ? 'rgba(255,255,255,0.05)'
                        : 'transparent',
                      boxShadow: isSelected
                        ? `0 0 22px ${reaction.haloBg}`
                        : 'none',
                      transform: isHovered
                        ? 'scale(1.16) translateY(-2px)'
                        : isSelected
                        ? 'scale(1.06)'
                        : 'scale(1)',
                    }}
                  >
                    {reaction.renderSvg(false, isPaused)}

                    {/* Active Colored Dot Indicator Below Selected Icon */}
                    {isSelected && (
                      <span
                        className="absolute -bottom-1.5 w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor: reaction.dotColor,
                          boxShadow: `0 0 8px ${reaction.glowColor}`,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Dark Slate Summary & Status Footer */}
        <div className="bg-[#23252d] border-t border-white/[0.07] px-4 py-4 sm:px-6 sm:py-5 flex flex-col gap-3.5">
          {/* Row 1: 5 Interactive Reaction Tally Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {REACTIONS.map((reaction) => {
              const isSelected = selectedId === reaction.id;
              return (
                <button
                  key={reaction.id}
                  type="button"
                  onClick={() => handleSelect(reaction)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-[13px] transition-all duration-200 cursor-pointer border"
                  style={{
                    backgroundColor: isSelected
                      ? reaction.pillActiveBg
                      : 'rgba(15, 16, 20, 0.55)',
                    borderColor: isSelected
                      ? reaction.pillActiveBorder
                      : 'rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: reaction.dotColor,
                      boxShadow: isSelected ? `0 0 8px ${reaction.glowColor}` : 'none',
                    }}
                  />
                  <span className="text-zinc-200 font-medium">{reaction.label}</span>
                  <span className="text-white font-bold tabular-nums ml-0.5">
                    {counts[reaction.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Total Count */}
          <div className="text-xs sm:text-[13px] text-zinc-400 font-medium px-0.5">
            {totalCount} total
          </div>

          {/* Row 3: Full-Width Status Pill */}
          <div className="w-full rounded-full bg-[#17181e] border border-white/[0.05] py-2.5 px-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-zinc-200">
            {selectedReaction ? (
              <>
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: selectedReaction.dotColor,
                    boxShadow: `0 0 10px ${selectedReaction.glowColor}`,
                  }}
                />
                <span>Reacted: {selectedReaction.label}</span>
              </>
            ) : (
              <span className="text-zinc-400">Select a reaction above</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
