"use client";

import { useState } from "react";
import ArcGauge from "@/components/dashboard/ArcGauge";
import { gaugePct } from "@/lib/planLogic";
import { useStudy } from "@/lib/store";

/**
 * Universal daily goal across assigned lectures and questions, with a
 * per-chapter work breakdown on hover/focus.
 */
export default function DailyGoalGauge() {
  const { selectedDate, today, statsFor } = useStudy();
  const [open, setOpen] = useState(false);

  const date = selectedDate || today;
  const stats = statsFor(date);
  const pct = gaugePct(stats.workCompleted, stats.workTarget);
  const complete = stats.workTarget > 0 && stats.workCompleted >= stats.workTarget;

  return (
    <div
      className="relative mx-auto w-[188px]"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby="daily-goal-breakdown"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="block cursor-pointer rounded-full transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        <ArcGauge
          value={pct}
          size={188}
          strokeWidth={12}
          color={complete ? "var(--success)" : "var(--accent)"}
        >
          <span className="font-display text-[40px] font-bold leading-none text-primary">
            {pct}%
          </span>
          <span className="mt-2 text-[10px] font-medium uppercase tracking-wider text-muted">
            Daily goal
          </span>
          <span className="mt-[2px] text-[10px] text-muted">
            Work today {stats.workCompleted}/{stats.workTarget}
          </span>
        </ArcGauge>
      </button>

      {open ? (
        <div
          id="daily-goal-breakdown"
          role="tooltip"
          className="animate-fade-in absolute left-[calc(100%+12px)] top-[-6px] z-30 w-[268px] rounded-card border border-border-medium bg-drawer p-4 shadow-tooltip"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
            Daily goal · all subjects
          </p>
          <p className="mt-2 text-[12px] font-medium text-primary">
            Work completed today {stats.workCompleted}/{stats.workTarget}
          </p>
          <p className="mt-[2px] text-[10px] text-muted">
            {stats.workTarget === 0
              ? "No lectures or questions assigned to this day yet."
              : complete
                ? "Daily goal cleared — well done."
                : `${stats.workTarget - stats.workCompleted} assigned item${
                    stats.workTarget - stats.workCompleted === 1 ? "" : "s"
                  } left today.`}
          </p>

          <div className="mt-3 border-t border-hairline pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Question practice
              </span>
              <span className="font-semibold text-[12px] text-primary">
                {stats.questionsPracticed}/{stats.questionsTarget}
              </span>
            </div>

            {stats.breakdown.length === 0 ? (
              <p className="mt-2 text-[10px] text-muted">
                No practice logged yet for this day.
              </p>
            ) : (
              <ul className="mt-2 flex max-h-64 flex-col gap-2 overflow-y-auto">
                {stats.breakdown.map((item) => (
                  <li key={item.key} className="rounded-control bg-surface-subtle px-2 py-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 flex-1 truncate text-[10px] text-primary">{item.chapterTitle}</span>
                      <span className="shrink-0 text-[9px] font-semibold text-muted">{item.workCompleted}/{item.workTarget}</span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-muted">
                      <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${gaugePct(item.workCompleted, item.workTarget)}%` }} />
                    </div>
                    <p className="mt-1 text-[8px] text-muted">
                      {item.lecturesCompleted}/{item.lecturesTarget} lectures · {item.questionsCompleted}/{item.questionsTarget} questions
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
