import type { MouseEvent } from 'react';
import { Moon, Sparkles, Sun } from 'lucide-react';

export type ThemeTransitionStyle = 'radial' | 'crossfade';

interface ThemeToggleProps {
  isDark: boolean;
  transitionStyle: ThemeTransitionStyle;
  onToggle: (event: MouseEvent<HTMLButtonElement>) => void;
  onCycleStyle: () => void;
}

const STYLE_LABELS: Record<ThemeTransitionStyle, string> = {
  radial: 'Radial',
  crossfade: 'Fade',
};

export function ThemeToggle({
  isDark,
  transitionStyle,
  onToggle,
  onCycleStyle,
}: ThemeToggleProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-[#d0d7de] bg-white/90 p-1 shadow-xs backdrop-blur-sm dark:border-[#30363d] dark:bg-[#161b22]/90 theme-surface">
      <button
        type="button"
        onClick={onCycleStyle}
        title={`Theme transition style: ${STYLE_LABELS[transitionStyle]}. Click to switch.`}
        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#57606a] transition-colors hover:bg-[#f3f4f6] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
      >
        <Sparkles className="h-3 w-3 text-sky-500 dark:text-sky-400" />
        <span>{STYLE_LABELS[transitionStyle]}</span>
      </button>

      <div className="h-3.5 w-px bg-[#d0d7de] dark:bg-[#30363d]" />

      <button
        type="button"
        onClick={onToggle}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="group relative inline-flex h-7 items-center gap-1.5 rounded-full bg-[#f6f8fa] px-2.5 text-xs font-medium text-[#1f2328] transition-all duration-300 hover:bg-[#eaeef2] dark:bg-[#21262d] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
      >
        <span className="relative flex h-4 w-4 items-center justify-center">
          <Sun
            className={`h-3.5 w-3.5 text-amber-500 transition-all duration-500 ${
              isDark
                ? 'scale-0 rotate-90 opacity-0'
                : 'scale-100 rotate-0 opacity-100'
            }`}
          />
          <Moon
            className={`absolute h-3.5 w-3.5 text-sky-400 transition-all duration-500 ${
              isDark
                ? 'scale-100 rotate-0 opacity-100'
                : 'scale-0 -rotate-90 opacity-0'
            }`}
          />
        </span>
        <span className="w-[34px] text-left">
          {isDark ? 'Dark' : 'Light'}
        </span>
      </button>
    </div>
  );
}
