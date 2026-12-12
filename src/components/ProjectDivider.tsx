interface ProjectDividerProps {
  isOmmivoOpen: boolean;
  isSonnodOpen: boolean;
}

export function ProjectDivider({
  isOmmivoOpen,
  isSonnodOpen,
}: ProjectDividerProps) {
  const anyOpen = isOmmivoOpen || isSonnodOpen;

  return (
    <div
      aria-hidden="true"
      className="relative my-14 flex h-28 w-full max-w-[860px] items-center select-none sm:my-16"
    >
      <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-violet-400/60 via-45% to-sky-400/60 dark:via-indigo-400/50" />
      <div
        className={`h-1 flex-1 rounded-full bg-gradient-to-r transition-all duration-500 ${
          isSonnodOpen
            ? 'from-transparent via-violet-400/80 to-indigo-400/80'
            : 'from-transparent via-violet-300/45 to-indigo-300/45 dark:via-violet-500/40 dark:to-indigo-500/40'
        }`}
      />

      <div className="relative mx-2 flex h-24 w-[238px] items-center justify-center sm:mx-5 sm:w-[300px]">
        <span
          className={`absolute inset-x-2 h-16 rounded-full blur-xl transition-all duration-500 ${
            anyOpen
              ? 'bg-gradient-to-r from-violet-500/30 via-indigo-500/40 to-sky-500/30'
              : 'bg-gradient-to-r from-violet-500/15 via-indigo-500/20 to-sky-500/15'
          }`}
        />
        <div className="relative flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500/[0.16] via-indigo-500/[0.22] to-sky-500/[0.16] px-4 py-3 shadow-[0_12px_36px_-16px_rgba(99,102,241,0.85)] ring-1 ring-indigo-400/20 dark:ring-indigo-300/20">
          <span className="text-[11px] font-bold tracking-[0.18em] text-violet-700 dark:text-violet-200">
            SONNOD
          </span>
          <span
            className={`h-2.5 w-2.5 rotate-45 transition-all duration-500 ${
              anyOpen
                ? 'bg-indigo-400 shadow-[0_0_18px_rgba(129,140,248,1)]'
                : 'bg-indigo-300/70 dark:bg-indigo-500/70'
            }`}
          />
          <span className="text-[11px] font-bold tracking-[0.18em] text-sky-700 dark:text-sky-200">
            OMMIVO
          </span>
        </div>
      </div>

      <div
        className={`h-1 flex-1 rounded-full bg-gradient-to-l transition-all duration-500 ${
          isOmmivoOpen
            ? 'from-transparent via-sky-400/80 to-indigo-400/80'
            : 'from-transparent via-sky-300/45 to-indigo-300/45 dark:via-sky-500/40 dark:to-indigo-500/40'
        }`}
      />
    </div>
  );
}

