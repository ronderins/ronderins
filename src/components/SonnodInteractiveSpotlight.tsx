import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { ExternalLink } from 'lucide-react';

interface SonnodInteractiveSpotlightProps {
  href: string;
}

const BAR_COUNT = 17;
const BASE_BAR_WEIGHTS = [
  0.34, 0.52, 0.72, 0.46, 0.86, 0.42, 0.68, 0.94, 0.62, 0.9, 0.5, 0.74, 0.44,
  0.66, 0.38, 0.54, 0.3,
];
const PREVIEW_CHORDS = [
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G7sus/G6
  [164.81, 196.0, 246.94, 293.66], // Em7
];

interface VenueBlip {
  id: string;
  name: string;
  distance: string;
  time: string;
  x: number;
  y: number;
  color: string;
}

const VENUE_BLIPS: VenueBlip[] = [
  {
    id: 'paradiso',
    name: 'Paradiso',
    distance: '1.8 km',
    time: 'Tonight 21:30',
    x: 31,
    y: -25,
    color: '#c084fc',
  },
  {
    id: 'melkweg',
    name: 'Melkweg',
    distance: '3.4 km',
    time: 'Fri 22:00',
    x: -38,
    y: 22,
    color: '#818cf8',
  },
  {
    id: 'bimhuis',
    name: 'Bimhuis',
    distance: '5.2 km',
    time: 'Sat 20:45',
    x: 16,
    y: 34,
    color: '#e879f9',
  },
];

interface TasteNode {
  id: string;
  label: string;
  x: number;
  y: number;
  r: number;
  color: string;
  match: string;
}

const TASTE_NODES: TasteNode[] = [
  {
    id: 'indie',
    label: 'Indie',
    x: -54,
    y: -14,
    r: 6.2,
    color: '#4f46e5',
    match: 'Indie ↔ Synth · 91%',
  },
  {
    id: 'ambient',
    label: 'Ambient',
    x: 0,
    y: -34,
    r: 8,
    color: '#8b5cf6',
    match: 'Ambient ↔ Synth · 96%',
  },
  {
    id: 'synth',
    label: 'Synth',
    x: 54,
    y: -9,
    r: 6.5,
    color: '#a855f7',
    match: 'Synth ↔ Live · 94%',
  },
  {
    id: 'soul',
    label: 'Soul',
    x: -17,
    y: 28,
    r: 7,
    color: '#6366f1',
    match: 'Soul ↔ Indie · 89%',
  },
  {
    id: 'live',
    label: 'Live',
    x: 31,
    y: 23,
    r: 5.5,
    color: '#c084fc',
    match: 'Live ↔ Ambient · 92%',
  },
];

const TASTE_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [3, 4],
  [2, 4],
  [1, 3],
  [1, 4],
];

function BayDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center md:flex-col md:py-4 ${className}`}
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300/75 to-slate-300/60 dark:via-slate-700/70 dark:to-slate-700/50 md:h-auto md:w-px md:bg-gradient-to-b" />
      <span className="mx-2 h-1.5 w-1.5 rotate-45 bg-violet-400/55 shadow-[0_0_10px_rgba(139,92,246,0.45)] transition-transform duration-300 dark:bg-violet-300/65 md:mx-0 md:my-2" />
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-slate-300/75 to-slate-300/60 dark:via-slate-700/70 dark:to-slate-700/50 md:h-auto md:w-px md:bg-gradient-to-t" />
    </div>
  );
}

function updateBayGlow(e: MouseEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--bx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--by', `${e.clientY - rect.top}px`);
}

export function SonnodInteractiveSpotlight({
  href,
}: SonnodInteractiveSpotlightProps) {
  // Bay 1: Unreleased Drops spectrum + acoustic preview
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoverBarNorm, setHoverBarNorm] = useState<number | null>(null);
  const [playhead, setPlayhead] = useState(0.28);
  const [phase, setPhase] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Bay 2: Live Concert Radar state
  const [selectedVenueId, setSelectedVenueId] = useState<string>('paradiso');
  const [radarAngle, setRadarAngle] = useState<number | null>(null);
  const [sweepDeg, setSweepDeg] = useState(32);

  // Bay 3: Taste Graph state
  const [activeNodeIdx, setActiveNodeIdx] = useState(1);
  const [graphPointer, setGraphPointer] = useState<{
    x: number;
    y: number;
  } | null>(null);

  // Continuous animation loop for spectrum / sweep when spotlight is open
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      setPhase((p) => (p + dt * (isPlaying ? 4.4 : 1.7)) % (Math.PI * 20));
      setSweepDeg((d) => (d + dt * 52) % 360);
      if (isPlaying) {
        setPlayhead((pos) => (pos + dt * 0.14) % 1);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  // Gentle soft Web Audio chord pulse only when user explicitly toggles preview
  useEffect(() => {
    if (!isPlaying) return;
    let step = 0;

    const triggerPad = () => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        const chord = PREVIEW_CHORDS[step % PREVIEW_CHORDS.length];
        step += 1;
        const now = ctx.currentTime;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, now);

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(0.028, now + 0.18);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

        filter.connect(master);
        master.connect(ctx.destination);

        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.035);
          osc.connect(filter);
          osc.start(now + idx * 0.035);
          osc.stop(now + 1.3);
        });
      } catch {
        // Ignore if audio playback is blocked
      }
    };

    triggerPad();
    const intervalId = window.setInterval(triggerPad, 1280);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const selectedVenue =
    VENUE_BLIPS.find((v) => v.id === selectedVenueId) ?? VENUE_BLIPS[0];
  const activeNode = TASTE_NODES[activeNodeIdx];

  const bayGlowStyle = {
    '--bay-glow': 'rgba(139, 92, 246, 0.09)',
  } as CSSProperties;

  const handleSpectrumMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const norm = Math.max(
      0,
      Math.min(1, (e.clientX - rect.left) / rect.width),
    );
    setHoverBarNorm(norm);
  };

  const handleBarSelect = (idx: number) => {
    setPlayhead(idx / (BAR_COUNT - 1));
    setIsPlaying(true);
  };

  const handleRadarMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    setRadarAngle(deg);
  };

  const handleGraphMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 150;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 108;
    setGraphPointer({ x, y });
  };

  const elapsedSec = Math.round(playhead * 34);
  const formattedTime = `0:${String(elapsedSec).padStart(2, '0')} / 0:34`;

  return (
    <div className="relative flex flex-col px-4 pt-3.5 pb-3 sm:px-6">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch md:gap-4">
        {/* Bay 1: Interactive 17-Bar Unreleased Drops Spectrum */}
        <div
          style={bayGlowStyle}
          onMouseMove={updateBayGlow}
          className="spotlight-bay spotlight-bay-enter-1 flex flex-col items-center justify-between rounded-none border-0 px-3 py-2.5 shadow-none outline-none"
        >
          <div className="flex h-[118px] w-full items-center justify-center">
            <svg
              viewBox="-84 -40 168 80"
              onMouseMove={handleSpectrumMouseMove}
              onMouseLeave={() => setHoverBarNorm(null)}
              className="h-[112px] w-[172px] cursor-pointer overflow-visible select-none"
              role="group"
              aria-label="Interactive unreleased track waveform preview"
            >
              <defs>
                <linearGradient
                  id="sonnodDropGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#e879f9" />
                </linearGradient>
              </defs>

              {/* Baseline */}
              <line
                x1={-78}
                y1={0}
                x2={78}
                y2={0}
                stroke="#8b5cf6"
                strokeOpacity={0.22}
                strokeWidth={0.9}
              />

              {/* Subtle vertical playhead hairline */}
              <line
                x1={-72 + playhead * 144}
                y1={-30}
                x2={-72 + playhead * 144}
                y2={30}
                stroke="#e879f9"
                strokeOpacity={isPlaying ? 0.72 : 0.35}
                strokeWidth={1}
                strokeDasharray="2 2"
              />

              {BASE_BAR_WEIGHTS.map((weight, idx) => {
                const x = -72 + idx * 9;
                const barNorm = idx / (BAR_COUNT - 1);
                const wave =
                  0.62 +
                  0.38 *
                    Math.sin(phase + idx * 0.58) *
                    (isPlaying ? 1.15 : 0.75);
                const proximity =
                  hoverBarNorm !== null
                    ? Math.exp(-Math.pow((barNorm - hoverBarNorm) * 6.5, 2))
                    : 0;
                const height = Math.max(
                  7,
                  weight * (isPlaying ? 44 : 34) * wave + proximity * 16,
                );
                const pastPlayhead = barNorm <= playhead;

                return (
                  <g
                    key={idx}
                    onClick={() => handleBarSelect(idx)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x - 3}
                      y={-32}
                      width={7.5}
                      height={64}
                      fill="transparent"
                    />
                    <rect
                      x={x - 1.9}
                      y={-height / 2}
                      width={3.8}
                      height={height}
                      rx={1.9}
                      fill="url(#sonnodDropGrad)"
                      opacity={
                        proximity > 0.25 ? 1 : pastPlayhead ? 0.94 : 0.42
                      }
                      style={{
                        transition: 'opacity 140ms ease',
                      }}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-1 flex flex-col items-center text-center">
            <span className="font-editorial text-[19px] font-semibold italic leading-tight text-violet-600 dark:text-violet-400">
              Unreleased Drops
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[13px] leading-snug text-[#57606a] dark:text-[#8b949e]">
              <span className="font-mono-num">{formattedTime}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="cursor-pointer font-medium text-violet-600 hover:underline focus-visible:outline-none focus-visible:underline dark:text-violet-400"
              >
                {isPlaying ? 'Pause' : 'Preview'}
              </button>
            </div>
          </div>
        </div>

        <BayDivider className="spotlight-div-enter-1" />

        {/* Bay 2: Interactive Live Concert Radar */}
        <div
          style={bayGlowStyle}
          onMouseMove={updateBayGlow}
          className="spotlight-bay spotlight-bay-enter-2 flex flex-col items-center justify-between rounded-none border-0 px-3 py-2.5 shadow-none outline-none"
        >
          <div className="flex h-[118px] w-full items-center justify-center">
            <svg
              viewBox="-66 -54 132 108"
              onMouseMove={handleRadarMouseMove}
              onMouseLeave={() => setRadarAngle(null)}
              className="h-[114px] w-[144px] overflow-visible select-none"
              role="group"
              aria-label="Interactive live concert radar"
            >
              <defs>
                <linearGradient
                  id="sonnodRadarArc"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#a855f7" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>

              <line
                x1={-54}
                y1={0}
                x2={54}
                y2={0}
                stroke="#6366f1"
                strokeOpacity={0.22}
                strokeWidth={0.85}
              />
              <line
                x1={0}
                y1={-54}
                x2={0}
                y2={54}
                stroke="#6366f1"
                strokeOpacity={0.22}
                strokeWidth={0.85}
              />

              <circle
                cx={0}
                cy={0}
                r={18}
                fill="none"
                stroke="#6366f1"
                strokeWidth={0.95}
                opacity={0.42}
              />
              <circle
                cx={0}
                cy={0}
                r={34}
                fill="none"
                stroke="#8b5cf6"
                strokeWidth={0.95}
                strokeDasharray="3 3"
                opacity={0.44}
              />
              <circle
                cx={0}
                cy={0}
                r={50}
                fill="none"
                stroke="#a855f7"
                strokeWidth={0.95}
                opacity={0.34}
              />

              {/* Active sweep sector */}
              <g
                style={{
                  transform: `rotate(${radarAngle ?? sweepDeg}deg)`,
                  transformOrigin: '0px 0px',
                }}
              >
                <path
                  d="M 0 0 L 0 -50 A 50 50 0 0 1 40 -30 Z"
                  fill="url(#sonnodRadarArc)"
                />
                <line
                  x1={0}
                  y1={0}
                  x2={0}
                  y2={-50}
                  stroke="#a855f7"
                  strokeWidth={1.3}
                  opacity={radarAngle !== null ? 0.95 : 0.72}
                />
              </g>

              {/* Clickable concert venue blips */}
              {VENUE_BLIPS.map((blip) => {
                const selected = blip.id === selectedVenueId;
                return (
                  <g
                    key={blip.id}
                    onClick={() => setSelectedVenueId(blip.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={blip.x}
                      cy={blip.y}
                      r={11}
                      fill="transparent"
                    />
                    {selected && (
                      <>
                        <circle
                          cx={blip.x}
                          cy={blip.y}
                          r={8.5}
                          fill="none"
                          stroke={blip.color}
                          strokeWidth={1.1}
                          strokeDasharray="2.5 2"
                          opacity={0.85}
                        />
                        <circle
                          cx={blip.x}
                          cy={blip.y}
                          r={7}
                          fill="none"
                          stroke={blip.color}
                          strokeWidth={1}
                          className="sonnod-radar-ping"
                        />
                      </>
                    )}
                    <circle
                      cx={blip.x}
                      cy={blip.y}
                      r={selected ? 4 : 3}
                      fill={blip.color}
                      opacity={selected ? 1 : 0.68}
                    />
                  </g>
                );
              })}

              <circle cx={0} cy={0} r={3.4} fill="#6366f1" />
            </svg>
          </div>

          <div className="mt-1 flex flex-col items-center text-center">
            <span className="font-editorial text-[19px] font-semibold italic leading-tight text-purple-600 dark:text-purple-400">
              Live Concert Radar
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[13px] leading-snug text-[#57606a] dark:text-[#8b949e]">
              <span className="font-medium text-[#1f2328] dark:text-[#e6edf3]">
                {selectedVenue.name}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{selectedVenue.distance}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedVenue.time}</span>
            </div>
          </div>
        </div>

        <BayDivider className="spotlight-div-enter-2" />

        {/* Bay 3: Interactive Taste Graph Constellation */}
        <div
          style={bayGlowStyle}
          onMouseMove={updateBayGlow}
          className="spotlight-bay spotlight-bay-enter-3 flex flex-col items-center justify-between rounded-none border-0 px-3 py-2.5 shadow-none outline-none"
        >
          <div className="flex h-[118px] w-full items-center justify-center">
            <svg
              viewBox="-75 -52 150 104"
              onMouseMove={handleGraphMouseMove}
              onMouseLeave={() => setGraphPointer(null)}
              className="h-[114px] w-[156px] overflow-visible select-none"
              role="group"
              aria-label="Interactive artist and fan taste graph"
            >
              {/* Compute gently attracted node coordinates */}
              {(() => {
                const coords = TASTE_NODES.map((node) => {
                  if (!graphPointer) return { x: node.x, y: node.y };
                  const dx = graphPointer.x - node.x;
                  const dy = graphPointer.y - node.y;
                  const dist = Math.hypot(dx, dy);
                  const pull = Math.max(0, 1 - dist / 95) * 4.5;
                  return {
                    x: node.x + (dist > 0.1 ? (dx / dist) * pull : 0),
                    y: node.y + (dist > 0.1 ? (dy / dist) * pull : 0),
                  };
                });

                return (
                  <>
                    {TASTE_EDGES.map(([a, b], idx) => {
                      const connected =
                        a === activeNodeIdx || b === activeNodeIdx;
                      const pa = coords[a];
                      const pb = coords[b];
                      return (
                        <line
                          key={idx}
                          x1={pa.x}
                          y1={pa.y}
                          x2={pb.x}
                          y2={pb.y}
                          stroke={connected ? activeNode.color : '#8b5cf6'}
                          strokeWidth={connected ? 1.55 : 0.9}
                          strokeDasharray={connected ? 'none' : '3 3'}
                          strokeOpacity={connected ? 0.78 : 0.25}
                          style={{
                            transition:
                              'stroke-opacity 220ms ease, stroke-width 220ms ease',
                          }}
                        />
                      );
                    })}

                    {TASTE_NODES.map((node, idx) => {
                      const p = coords[idx];
                      const selected = idx === activeNodeIdx;
                      const neighbor = TASTE_EDGES.some(
                        ([a, b]) =>
                          (a === activeNodeIdx && b === idx) ||
                          (b === activeNodeIdx && a === idx),
                      );
                      return (
                        <g
                          key={node.id}
                          onClick={() => setActiveNodeIdx(idx)}
                          className="cursor-pointer"
                        >
                          <circle cx={p.x} cy={p.y} r={13} fill="transparent" />
                          {selected && (
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={node.r + 4}
                              fill="none"
                              stroke={node.color}
                              strokeOpacity={0.55}
                              strokeWidth={1}
                            />
                          )}
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={selected ? node.r + 1.4 : node.r}
                            fill={node.color}
                            opacity={selected ? 1 : neighbor ? 0.86 : 0.52}
                          />
                          <text
                            x={p.x}
                            y={p.y + node.r + 11}
                            textAnchor="middle"
                            fontSize={9}
                            fill="currentColor"
                            className={
                              selected
                                ? 'font-semibold text-[#1f2328] dark:text-[#e6edf3]'
                                : 'text-[#57606a]/85 dark:text-[#8b949e]/85'
                            }
                          >
                            {node.label}
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="mt-1 flex flex-col items-center text-center">
            <span className="font-editorial text-[19px] font-semibold italic leading-tight text-indigo-600 dark:text-indigo-400">
              Taste Graph
            </span>
            <div className="mt-1 flex items-center gap-1.5 text-[13px] leading-snug text-[#57606a] dark:text-[#8b949e]">
              <span>{activeNode.match}</span>
              <span aria-hidden="true">·</span>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-0.5 hover:text-[#1f2328] hover:underline dark:hover:text-[#e6edf3]"
              >
                <span>sonnod.com</span>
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
