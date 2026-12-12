import { useState, type CSSProperties, type MouseEvent } from 'react';
import { ExternalLink } from 'lucide-react';

interface OmmivoInteractiveSpotlightProps {
  href: string;
}

type SignPoseId = 'open' | 'point' | 'peace' | 'wave';

interface SignPose {
  id: SignPoseId;
  label: string;
  meaning: string;
  wristTilt: number;
  thumb: number;
  index: number;
  middle: number;
  ring: number;
  pinky: number;
}

const SIGN_POSES: SignPose[] = [
  {
    id: 'open',
    label: 'Open',
    meaning: 'Hello',
    wristTilt: 0,
    thumb: -6,
    index: -4,
    middle: 0,
    ring: 4,
    pinky: 8,
  },
  {
    id: 'point',
    label: 'Focus',
    meaning: 'Look',
    wristTilt: -5,
    thumb: 16,
    index: -2,
    middle: 52,
    ring: 58,
    pinky: 62,
  },
  {
    id: 'peace',
    label: 'Dual',
    meaning: 'Bilingual',
    wristTilt: 3,
    thumb: 18,
    index: -11,
    middle: 11,
    ring: 56,
    pinky: 60,
  },
  {
    id: 'wave',
    label: 'Wave',
    meaning: 'Welcome',
    wristTilt: 8,
    thumb: -12,
    index: -10,
    middle: -3,
    ring: 7,
    pinky: 16,
  },
];

interface LanguageEntry {
  script: string;
  greeting: string;
  detail: string;
  recommendedLevel: number;
}

const LANGUAGES: LanguageEntry[] = [
  {
    script: 'Español',
    greeting: 'Hola',
    detail: 'Latin · 300+ Mesh',
    recommendedLevel: 3,
  },
  {
    script: '日本語',
    greeting: 'こんにちは',
    detail: 'Kana · Kanji',
    recommendedLevel: 4,
  },
  {
    script: 'Français',
    greeting: 'Bonjour',
    detail: 'Romance · Audio',
    recommendedLevel: 2,
  },
  {
    script: 'العربية',
    greeting: 'مرحباً',
    detail: 'RTL · Script',
    recommendedLevel: 3,
  },
  {
    script: '한국어',
    greeting: '안녕하세요',
    detail: 'Hangul · Pitch',
    recommendedLevel: 4,
  },
  {
    script: 'ASL',
    greeting: 'Spatial 3D',
    detail: 'Kinematic Sign',
    recommendedLevel: 5,
  },
];

const CEFR_LEVELS = [
  { code: 'A1', title: 'Breakthrough', height: 14, color: '#38bdf8' },
  { code: 'A2', title: 'Elementary', height: 20, color: '#38bdf8' },
  { code: 'B1', title: 'Threshold', height: 27, color: '#4f6ef7' },
  { code: 'B2', title: 'Vantage', height: 34, color: '#6d5dfc' },
  { code: 'C1', title: 'Effective', height: 41, color: '#7c3aed' },
  { code: 'C2', title: 'Mastery', height: 48, color: '#8b5cf6' },
];

type RoomModeId = 'audio' | 'captions' | 'sign';

const ROOM_MODES: { id: RoomModeId; label: string }[] = [
  { id: 'audio', label: 'Spatial Audio' },
  { id: 'captions', label: 'Live Captions' },
  { id: 'sign', label: 'Sign Overlay' },
];

function BayDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center md:flex-col md:py-4 ${className}`}
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300/75 to-slate-300/60 dark:via-slate-700/70 dark:to-slate-700/50 md:h-auto md:w-px md:bg-gradient-to-b" />
      <span className="mx-2 h-1.5 w-1.5 rotate-45 bg-sky-400/55 shadow-[0_0_10px_rgba(56,189,248,0.45)] transition-transform duration-300 dark:bg-sky-300/65 md:mx-0 md:my-2" />
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-slate-300/75 to-slate-300/60 dark:via-slate-700/70 dark:to-slate-700/50 md:h-auto md:w-px md:bg-gradient-to-t" />
    </div>
  );
}

function updateBayGlow(e: MouseEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--bx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--by', `${e.clientY - rect.top}px`);
}

export function OmmivoInteractiveSpotlight({
  href,
}: OmmivoInteractiveSpotlightProps) {
  // Bay 1: 3D Sign Hologram state
  const [poseIdx, setPoseIdx] = useState(0);
  const [handTilt, setHandTilt] = useState({ x: 0, y: 0 });
  const [hoveredFinger, setHoveredFinger] = useState<number | null>(null);

  // Bay 2: 300+ Languages & CEFR state
  const [langIdx, setLangIdx] = useState(0);
  const [cefrIdx, setCefrIdx] = useState(3); // B2 default
  const [hoveredCefr, setHoveredCefr] = useState<number | null>(null);

  // Bay 3: Spatial Video Rooms state
  const [frontSpeaker, setFrontSpeaker] = useState<'primary' | 'secondary'>(
    'primary',
  );
  const [roomModeIdx, setRoomModeIdx] = useState(0);
  const [roomParallax, setRoomParallax] = useState({ x: 0, y: 0 });

  const activePose = SIGN_POSES[poseIdx];
  const activeLang = LANGUAGES[langIdx];
  const displayCefrIdx = hoveredCefr ?? cefrIdx;
  const activeCefr = CEFR_LEVELS[displayCefrIdx];
  const activeRoomMode = ROOM_MODES[roomModeIdx];

  const handleSignMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    updateBayGlow(e);
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setHandTilt({ x: nx, y: ny });
  };

  const handleRoomMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    updateBayGlow(e);
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setRoomParallax({ x: nx, y: ny });
  };

  const bayGlowStyle = {
    '--bay-glow': 'rgba(56, 189, 248, 0.09)',
  } as CSSProperties;

  const fingerAngles = [
    activePose.thumb + (hoveredFinger === 0 ? -8 : 0),
    activePose.index + (hoveredFinger === 1 ? -6 : 0),
    activePose.middle + (hoveredFinger === 2 ? -5 : 0),
    activePose.ring + (hoveredFinger === 3 ? -6 : 0),
    activePose.pinky + (hoveredFinger === 4 ? -8 : 0),
  ];

  return (
    <div className="relative flex flex-col px-4 pt-3.5 pb-3 sm:px-6">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1.22fr_auto_1fr] md:items-stretch md:gap-4">
        {/* Bay 1: Interactive 3D Sign Hologram */}
        <div
          style={bayGlowStyle}
          onMouseMove={handleSignMouseMove}
          onMouseLeave={() => {
            setHandTilt({ x: 0, y: 0 });
            setHoveredFinger(null);
          }}
          className="spotlight-bay spotlight-bay-enter-1 flex flex-col items-center justify-between rounded-none border-0 px-3 py-2.5 shadow-none outline-none"
        >
          <button
            type="button"
            onClick={() => setPoseIdx((p) => (p + 1) % SIGN_POSES.length)}
            aria-label={`Cycle 3D sign hologram pose (current: ${activePose.label})`}
            className="group relative flex h-[118px] w-full cursor-pointer items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
          >
            <svg
              viewBox="-70 -62 140 120"
              className="h-[116px] w-[140px] overflow-visible select-none"
            >
              <defs>
                <linearGradient
                  id="ommivoHandGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="55%" stopColor="#4f6ef7" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>

              {/* Perspective rings responding to pointer */}
              <ellipse
                cx={handTilt.x * -3}
                cy={34 + handTilt.y * 2}
                rx={48}
                ry={10 + Math.abs(handTilt.y) * 2.5}
                fill="none"
                stroke="#4f6ef7"
                strokeOpacity={0.26}
                strokeWidth={1}
                className="transition-all duration-200 ease-out"
              />
              <ellipse
                cx={handTilt.x * 2}
                cy={-2 + handTilt.y * 2}
                rx={33 - Math.abs(handTilt.x) * 6}
                ry={33 - Math.abs(handTilt.y) * 3}
                fill="none"
                stroke="url(#ommivoHandGrad)"
                strokeOpacity={0.32}
                strokeWidth={1}
                className="transition-all duration-200 ease-out"
              />

              {/* Delicate gesture trajectory arc */}
              <path
                d="M -28 -25 Q 0 -46 28 -25"
                fill="none"
                stroke="#38bdf8"
                strokeWidth={1.1}
                strokeLinecap="round"
                strokeDasharray="34 40"
                className="ommivo-arc-breathe"
                style={{
                  strokeDashoffset: poseIdx * -18,
                  transition: 'stroke-dashoffset 420ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />

              {/* Articulated kinematic hand */}
              <g
                style={{
                  transform: `translate(${handTilt.x * 4.5}px, ${handTilt.y * 3}px) rotate(${
                    activePose.wristTilt + handTilt.x * 5
                  }deg)`,
                  transformOrigin: '0px 14px',
                  transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <g className="ommivo-hand-float">
                <path
                  d="M -13 22 C -17 9 -16 -3 -12 -9 L 11 -10 C 16 -2 15 10 11 22 Z"
                  fill="#4f6ef7"
                  fillOpacity={0.08}
                  stroke="url(#ommivoHandGrad)"
                  strokeWidth={1.4}
                  strokeLinejoin="round"
                />

                {/* Thumb */}
                <g
                  transform="translate(-13, 9)"
                  onMouseEnter={() => setHoveredFinger(0)}
                >
                  <g
                    style={{
                      transform: `rotate(${fingerAngles[0]}deg)`,
                      transformOrigin: '0px 0px',
                      transition: 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <path
                      d="M 0 0 Q -10 -7 -13 -16"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth={hoveredFinger === 0 ? 2 : 1.5}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={-13}
                      cy={-16}
                      r={hoveredFinger === 0 ? 2.4 : 1.8}
                      fill="#38bdf8"
                    />
                  </g>
                </g>

                {/* Index */}
                <g
                  transform="translate(-9, -9)"
                  onMouseEnter={() => setHoveredFinger(1)}
                >
                  <g
                    style={{
                      transform: `rotate(${fingerAngles[1]}deg)`,
                      transformOrigin: '0px 0px',
                      transition: 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <line
                      x1={0}
                      y1={0}
                      x2={-2}
                      y2={-21}
                      stroke="#38bdf8"
                      strokeWidth={hoveredFinger === 1 ? 2 : 1.5}
                      strokeLinecap="round"
                    />
                    <circle cx={-1} cy={-10.5} r={1.4} fill="#4f6ef7" />
                    <circle
                      cx={-2}
                      cy={-21}
                      r={hoveredFinger === 1 ? 2.4 : 1.8}
                      fill="#38bdf8"
                    />
                  </g>
                </g>

                {/* Middle */}
                <g
                  transform="translate(-2, -10)"
                  onMouseEnter={() => setHoveredFinger(2)}
                >
                  <g
                    style={{
                      transform: `rotate(${fingerAngles[2]}deg)`,
                      transformOrigin: '0px 0px',
                      transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <line
                      x1={0}
                      y1={0}
                      x2={0}
                      y2={-25}
                      stroke="#4f6ef7"
                      strokeWidth={hoveredFinger === 2 ? 2 : 1.5}
                      strokeLinecap="round"
                    />
                    <circle cx={0} cy={-12.5} r={1.4} fill="#6d5dfc" />
                    <circle
                      cx={0}
                      cy={-25}
                      r={hoveredFinger === 2 ? 2.4 : 1.8}
                      fill="#4f6ef7"
                    />
                  </g>
                </g>

                {/* Ring */}
                <g
                  transform="translate(5, -9)"
                  onMouseEnter={() => setHoveredFinger(3)}
                >
                  <g
                    style={{
                      transform: `rotate(${fingerAngles[3]}deg)`,
                      transformOrigin: '0px 0px',
                      transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <line
                      x1={0}
                      y1={0}
                      x2={2.5}
                      y2={-21}
                      stroke="#6d5dfc"
                      strokeWidth={hoveredFinger === 3 ? 2 : 1.5}
                      strokeLinecap="round"
                    />
                    <circle cx={1.2} cy={-10.5} r={1.4} fill="#8b5cf6" />
                    <circle
                      cx={2.5}
                      cy={-21}
                      r={hoveredFinger === 3 ? 2.4 : 1.8}
                      fill="#6d5dfc"
                    />
                  </g>
                </g>

                {/* Pinky */}
                <g
                  transform="translate(11, -6)"
                  onMouseEnter={() => setHoveredFinger(4)}
                >
                  <g
                    style={{
                      transform: `rotate(${fingerAngles[4]}deg)`,
                      transformOrigin: '0px 0px',
                      transition: 'transform 400ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <line
                      x1={0}
                      y1={0}
                      x2={5}
                      y2={-15}
                      stroke="#8b5cf6"
                      strokeWidth={hoveredFinger === 4 ? 1.9 : 1.45}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={5}
                      cy={-15}
                      r={hoveredFinger === 4 ? 2.2 : 1.7}
                      fill="#8b5cf6"
                    />
                  </g>
                </g>
                </g>
              </g>
            </svg>
          </button>

          <div className="mt-1 flex flex-col items-center text-center">
            <span className="font-editorial text-[19px] font-semibold italic leading-tight text-sky-600 dark:text-sky-400">
              3D Sign Hologram
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[13px] leading-snug text-[#57606a] dark:text-[#8b949e]">
              <span>
                {activePose.label} ({activePose.meaning})
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setPoseIdx((p) => (p + 1) % SIGN_POSES.length)}
                className="cursor-pointer font-medium text-sky-600 hover:underline focus-visible:outline-none focus-visible:underline dark:text-sky-400"
              >
                Next pose
              </button>
            </div>
          </div>
        </div>

        <BayDivider className="spotlight-div-enter-1" />

        {/* Bay 2: Interactive 300+ Language Mesh & CEFR Step Ladder */}
        <div
          style={bayGlowStyle}
          onMouseMove={updateBayGlow}
          className="spotlight-bay spotlight-bay-enter-2 flex flex-col items-center justify-between rounded-none border-0 px-3 py-2.5 shadow-none outline-none"
        >
          <div className="flex w-full flex-col items-center">
            <span className="font-editorial text-[19px] font-semibold italic leading-tight text-[#4f6ef7] dark:text-indigo-300">
              300+ Language Mesh
            </span>

            {/* Interactive unboxed language selector */}
            <div
              role="tablist"
              aria-label="Language mesh selector"
              className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15px]"
            >
              {LANGUAGES.map((item, idx) => {
                const selected = idx === langIdx;
                return (
                  <span key={item.script} className="inline-flex items-center">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onMouseEnter={() => {
                        setLangIdx(idx);
                        setCefrIdx(item.recommendedLevel);
                      }}
                      onClick={() => {
                        setLangIdx(idx);
                        setCefrIdx(item.recommendedLevel);
                      }}
                      className={`font-editorial cursor-pointer italic transition-all duration-200 focus-visible:outline-none focus-visible:underline ${
                        selected
                          ? 'font-semibold text-sky-600 underline decoration-sky-400/60 underline-offset-4 dark:text-sky-300'
                          : 'text-[#57606a] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]'
                      }`}
                    >
                      {item.script}
                    </button>
                    {idx < LANGUAGES.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="ml-1.5 text-[10px] text-[#8c959f]/60"
                      >
                        ·
                      </span>
                    )}
                  </span>
                );
              })}
            </div>

            {/* Live contextual greeting line */}
            <div className="mt-2 flex items-center gap-1.5 text-[13px] leading-snug text-[#57606a] dark:text-[#8b949e]">
              <span className="font-medium text-[#1f2328] dark:text-[#e6edf3]">
                {activeLang.greeting}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeLang.detail}</span>
            </div>

            {/* Interactive CEFR Mastery Ladder (A1 -> C2) */}
            <div className="mt-2 w-full max-w-[248px]">
              <div className="relative flex h-[54px] items-end justify-between px-2 pb-1">
                {/* Dynamic proficiency reference rule */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 left-1 h-px bg-gradient-to-r from-transparent via-indigo-400/45 to-transparent transition-all duration-300 ease-out"
                  style={{ bottom: `${activeCefr.height + 4}px` }}
                />

                {CEFR_LEVELS.map((lvl, idx) => {
                  const active = idx <= displayCefrIdx;
                  const exact = idx === displayCefrIdx;
                  return (
                    <button
                      key={lvl.code}
                      type="button"
                      onMouseEnter={() => setHoveredCefr(idx)}
                      onMouseLeave={() => setHoveredCefr(null)}
                      onClick={() => setCefrIdx(idx)}
                      aria-label={`Select CEFR ${lvl.code} (${lvl.title})`}
                      className="group flex h-full w-7 cursor-pointer flex-col items-center justify-end focus-visible:outline-none"
                    >
                      <span
                        className="cefr-bar-rise flex items-end"
                        style={{ animationDelay: `${180 + idx * 55}ms` }}
                      >
                        <span
                          className="w-2 rounded-full transition-all duration-250 ease-out group-hover:scale-x-125"
                          style={{
                            height: `${lvl.height}px`,
                            backgroundColor: lvl.color,
                            opacity: exact ? 1 : active ? 0.78 : 0.22,
                            transform: exact ? 'scaleY(1.06)' : 'scaleY(1)',
                            transformOrigin: 'bottom',
                          }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-1 flex items-center justify-between px-2">
                {CEFR_LEVELS.map((lvl, idx) => {
                  const exact = idx === displayCefrIdx;
                  return (
                    <button
                      key={lvl.code}
                      type="button"
                      onMouseEnter={() => setHoveredCefr(idx)}
                      onMouseLeave={() => setHoveredCefr(null)}
                      onClick={() => setCefrIdx(idx)}
                      className={`font-mono-num w-7 cursor-pointer text-center text-[10.5px] font-semibold transition-colors ${
                        exact
                          ? 'text-indigo-600 dark:text-indigo-300'
                          : 'text-[#57606a]/80 hover:text-[#1f2328] dark:text-[#8b949e]/80 dark:hover:text-[#e6edf3]'
                      }`}
                    >
                      {lvl.code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-1 flex flex-col items-center text-center">
            <span className="font-editorial text-[18px] font-semibold italic leading-tight text-indigo-600 dark:text-indigo-400">
              CEFR {activeCefr.code} · {activeCefr.title}
            </span>
          </div>
        </div>

        <BayDivider className="spotlight-div-enter-2" />

        {/* Bay 3: Interactive Spatial Video Rooms */}
        <div
          style={bayGlowStyle}
          onMouseMove={handleRoomMouseMove}
          onMouseLeave={() => setRoomParallax({ x: 0, y: 0 })}
          className="spotlight-bay spotlight-bay-enter-3 flex flex-col items-center justify-between rounded-none border-0 px-3 py-2.5 shadow-none outline-none"
        >
          <button
            type="button"
            onClick={() =>
              setFrontSpeaker((prev) =>
                prev === 'primary' ? 'secondary' : 'primary',
              )
            }
            aria-label="Swap active speaker in spatial video room"
            className="group relative flex h-[118px] w-full cursor-pointer items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
          >
            <svg
              viewBox="-76 -54 152 108"
              className="h-[116px] w-[152px] overflow-visible select-none"
            >
              <defs>
                <linearGradient
                  id="ommivoRoomGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>

              {/* Participant A */}
              <g
                style={{
                  transform:
                    frontSpeaker === 'secondary'
                      ? `translate(${16 + roomParallax.x * 4}px, ${10 + roomParallax.y * 3}px) scale(1.04)`
                      : `translate(${-24 - roomParallax.x * 3}px, ${-14 - roomParallax.y * 2.5}px) scale(0.94)`,
                  transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                  opacity: frontSpeaker === 'secondary' ? 1 : 0.72,
                }}
              >
                <g className="ommivo-room-float-a">
                  <rect
                    x={-34}
                    y={-24}
                    width={68}
                    height={48}
                    rx={8}
                    fill="#8b5cf6"
                    fillOpacity={frontSpeaker === 'secondary' ? 0.1 : 0.05}
                    stroke={
                      frontSpeaker === 'secondary'
                        ? 'url(#ommivoRoomGrad)'
                        : '#8b5cf6'
                    }
                    strokeOpacity={frontSpeaker === 'secondary' ? 0.95 : 0.45}
                    strokeWidth={1.3}
                  />
                  <circle
                    cx={-6}
                    cy={-5}
                    r={6.5}
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth={1.25}
                  />
                  <path
                    d="M -18 13 C -18 6.5 -12.5 3 -6 3 C 0.5 3 6 6.5 6 13"
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth={1.25}
                    strokeLinecap="round"
                  />
                  {frontSpeaker === 'secondary' && (
                    <RoomPresenceGlyph mode={activeRoomMode.id} color="#8b5cf6" />
                  )}
                </g>
              </g>

              {/* Participant B */}
              <g
                style={{
                  transform:
                    frontSpeaker === 'primary'
                      ? `translate(${16 + roomParallax.x * 4}px, ${10 + roomParallax.y * 3}px) scale(1.04)`
                      : `translate(${-24 - roomParallax.x * 3}px, ${-14 - roomParallax.y * 2.5}px) scale(0.94)`,
                  transition: 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                  opacity: frontSpeaker === 'primary' ? 1 : 0.72,
                }}
              >
                <g className="ommivo-room-float-b">
                  <rect
                    x={-34}
                    y={-24}
                    width={68}
                    height={48}
                    rx={8}
                    fill="#38bdf8"
                    fillOpacity={frontSpeaker === 'primary' ? 0.1 : 0.05}
                    stroke={
                      frontSpeaker === 'primary'
                        ? 'url(#ommivoRoomGrad)'
                        : '#38bdf8'
                    }
                    strokeOpacity={frontSpeaker === 'primary' ? 0.95 : 0.45}
                    strokeWidth={1.35}
                  />
                  <circle
                    cx={-6}
                    cy={-5}
                    r={6.5}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={1.3}
                  />
                  <path
                    d="M -18 13 C -18 6.5 -12.5 3 -6 3 C 0.5 3 6 6.5 6 13"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={1.3}
                    strokeLinecap="round"
                  />
                  {frontSpeaker === 'primary' && (
                    <RoomPresenceGlyph mode={activeRoomMode.id} color="#38bdf8" />
                  )}
                </g>
              </g>
            </svg>
          </button>

          <div className="mt-1 flex flex-col items-center text-center">
            <span className="font-editorial text-[19px] font-semibold italic leading-tight text-violet-600 dark:text-violet-400">
              Spatial Video Rooms
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[13px] leading-snug text-[#57606a] dark:text-[#8b949e]">
              <button
                type="button"
                onClick={() =>
                  setRoomModeIdx((m) => (m + 1) % ROOM_MODES.length)
                }
                className="cursor-pointer font-medium text-violet-600 hover:underline focus-visible:outline-none focus-visible:underline dark:text-violet-400"
              >
                {activeRoomMode.label}
              </button>
              <span aria-hidden="true">·</span>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 hover:text-[#1f2328] hover:underline dark:hover:text-[#e6edf3]"
              >
                <span>ommivo.com</span>
                <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle architectural bottom hairline */}
    </div>
  );
}

function RoomPresenceGlyph({
  mode,
  color,
}: {
  mode: RoomModeId;
  color: string;
}) {
  if (mode === 'captions') {
    return (
      <g>
        <line
          x1={11}
          y1={-7}
          x2={24}
          y2={-7}
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          className="ommivo-wave-1"
        />
        <line
          x1={11}
          y1={-2}
          x2={27}
          y2={-2}
          stroke="#4f6ef7"
          strokeWidth={1.3}
          strokeLinecap="round"
          className="ommivo-wave-2"
        />
        <line
          x1={11}
          y1={3}
          x2={21}
          y2={3}
          stroke="#8b5cf6"
          strokeWidth={1.3}
          strokeLinecap="round"
          className="ommivo-wave-3"
        />
      </g>
    );
  }

  if (mode === 'sign') {
    return (
      <g transform="translate(19, -2)" className="ommivo-wave-2">
        <circle
          cx={0}
          cy={0}
          r={7.5}
          fill="none"
          stroke="#8b5cf6"
          strokeOpacity={0.55}
          strokeWidth={1}
        />
        <path
          d="M -3 3 L -3 -3 M 0 3.5 L 0 -4.5 M 3 3 L 3 -2.5"
          stroke={color}
          strokeWidth={1.2}
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <g>
      <path
        d="M 14 -7 Q 18 -2 14 3"
        fill="none"
        stroke="#4f6ef7"
        strokeWidth={1.25}
        strokeLinecap="round"
        className="ommivo-wave-1"
      />
      <path
        d="M 19 -10 Q 25 -2 19 6"
        fill="none"
        stroke={color}
        strokeWidth={1.25}
        strokeLinecap="round"
        className="ommivo-wave-2"
      />
      <path
        d="M 24 -13 Q 31 -2 24 9"
        fill="none"
        stroke="#8b5cf6"
        strokeWidth={1.15}
        strokeLinecap="round"
        className="ommivo-wave-3"
      />
    </g>
  );
}
