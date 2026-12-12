import { useMemo, useState } from 'react';

interface ContributionsGraphProps {
  isDark: boolean;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const DARK_PALETTE = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'] as const;
const LIGHT_PALETTE = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function generateYearContributions(year: number): {
  weeks: ContributionDay[][];
  total: number;
  monthOffsets: { label: string; weekIndex: number }[];
} {
  const weeks: ContributionDay[][] = [];
  const monthOffsets: { label: string; weekIndex: number }[] = [];
  let total = 0;
  let lastMonth = -1;

  const start = new Date(Date.UTC(year, 0, 1));
  const startDayOfWeek = start.getUTCDay();
  const cursor = new Date(start);
  cursor.setUTCDate(cursor.getUTCDate() - startDayOfWeek);

  for (let w = 0; w < 53; w++) {
    const column: ContributionDay[] = [];
    for (let d = 0; d < 7; d++) {
      const currentMonth = cursor.getUTCMonth();
      const currentYear = cursor.getUTCFullYear();
      if (d === 0 && currentYear === year && currentMonth !== lastMonth) {
        monthOffsets.push({ label: MONTHS[currentMonth], weekIndex: w });
        lastMonth = currentMonth;
      }

      const seed = (year * 37 + w * 131 + d * 19 + ((w * d) % 7) * 29) % 97;
      const inYear = currentYear === year;
      let count = 0;
      let level: 0 | 1 | 2 | 3 | 4 = 0;

      if (inYear) {
        const weekdayBoost = d >= 1 && d <= 5 ? 14 : 0;
        const burst = w >= 12 && w <= 46 ? 12 : 0;
        const score = seed + weekdayBoost + burst;

        if (score > 106) {
          count = 9 + (seed % 7);
          level = 4;
        } else if (score > 86) {
          count = 5 + (seed % 4);
          level = 3;
        } else if (score > 64) {
          count = 3 + (seed % 3);
          level = 2;
        } else if (score > 40) {
          count = 1 + (seed % 2);
          level = 1;
        }
        total += count;
      }

      const formatted = cursor.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });

      column.push({ date: formatted, count, level });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push(column);
  }

  return { weeks, total, monthOffsets };
}

export function ContributionsGraph({ isDark }: ContributionsGraphProps) {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [hovered, setHovered] = useState<ContributionDay | null>(null);

  const { weeks, total, monthOffsets } = useMemo(
    () => generateYearContributions(selectedYear),
    [selectedYear],
  );

  const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;

  return (
    <section
      aria-label="Contribution activity"
      className="theme-surface rounded-xl border border-[#d0d7de] bg-white px-4 py-3 dark:border-[#30363d] dark:bg-[#0d1117]"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-[13px] font-medium text-[#1f2328] dark:text-[#e6edf3]">
            <span className="font-mono-num font-semibold">
              {total.toLocaleString()}
            </span>{' '}
            contributions in {selectedYear}
          </h2>
          {hovered && (
            <span className="font-mono-num text-[11px] text-[#57606a] dark:text-[#8b949e]">
              {hovered.count === 0
                ? `No contributions on ${hovered.date}`
                : `${hovered.count} contribution${hovered.count === 1 ? '' : 's'} on ${hovered.date}`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {[2026, 2025].map((year) => {
            const active = selectedYear === year;
            return (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={`font-mono-num rounded-md px-2 py-0.5 text-[11px] transition-colors ${
                  active
                    ? 'bg-[#0969da] font-medium text-white dark:bg-[#1f6feb]'
                    : 'text-[#57606a] hover:bg-[#f3f4f6] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]'
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[660px]">
          <svg
            viewBox="0 0 742 106"
            className="h-auto w-full select-none"
            role="img"
            aria-label={`${total} contributions across 53 weeks in ${selectedYear}`}
          >
            {monthOffsets.map((m) => (
              <text
                key={`${m.label}-${m.weekIndex}`}
                x={28 + m.weekIndex * 13.4}
                y={10}
                fontSize="9.5"
                fill={isDark ? '#8b949e' : '#57606a'}
                fontFamily="var(--font-sans)"
              >
                {m.label}
              </text>
            ))}

            {[
              { label: 'Mon', row: 1 },
              { label: 'Wed', row: 3 },
              { label: 'Fri', row: 5 },
            ].map((day) => (
              <text
                key={day.label}
                x={0}
                y={24 + day.row * 13.2}
                fontSize="9"
                fill={isDark ? '#8b949e' : '#57606a'}
                fontFamily="var(--font-sans)"
              >
                {day.label}
              </text>
            ))}

            {weeks.map((week, wIdx) =>
              week.map((day, dIdx) => (
                <rect
                  key={`${wIdx}-${dIdx}`}
                  x={28 + wIdx * 13.4}
                  y={16 + dIdx * 13.2}
                  width={10.4}
                  height={10.4}
                  rx={2}
                  fill={palette[day.level]}
                  stroke={
                    isDark ? 'rgba(255,255,255,0.04)' : 'rgba(27,31,36,0.06)'
                  }
                  strokeWidth={0.8}
                  className="cursor-pointer transition-opacity duration-150 hover:opacity-80"
                  onMouseEnter={() => setHovered(day)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <title>{`${day.count} contributions on ${day.date}`}</title>
                </rect>
              )),
            )}
          </svg>
        </div>
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#57606a] dark:text-[#8b949e]">
        <span>Ommivo · Sonnod · Open Source</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <div className="flex items-center gap-1">
            {palette.map((color, idx) => (
              <span
                key={idx}
                className="inline-block h-2.5 w-2.5 rounded-[2px] border border-black/5 dark:border-white/5"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
