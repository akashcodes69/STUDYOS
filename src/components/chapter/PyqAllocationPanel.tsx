"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { RefObject } from "react";
import Stepper from "@/components/common/Stepper";
import { popoverPlacement } from "@/lib/popoverPosition";
import type { PyqSectionStats } from "@/lib/types";

interface PyqAllocationPanelProps {
  /** Human label for the chosen day, e.g. "Today" or "16 Feb". */
  dayLabel: string;
  date: string;
  sections: PyqSectionStats[];
  anchorRef: RefObject<HTMLDivElement | null>;
  onConfirm: (counts: Record<string, number>) => void;
  onClose: () => void;
}

const emptyCounts = (sections: PyqSectionStats[]): Record<string, number> =>
  Object.fromEntries(sections.map((section) => [section.id, 0]));

/**
 * "Ask how many questions from each section for this day" step of the question
 * flow. Every stepper is capped by the section's remaining headroom, so a
 * section can never be over-allocated. Styled with the shared popover language
 * (surface tokens, hairline border, popover shadow).
 */
export default function PyqAllocationPanel({
  dayLabel,
  date,
  sections,
  anchorRef,
  onConfirm,
  onClose,
}: PyqAllocationPanelProps) {
  const [counts, setCounts] = useState<Record<string, number>>(() => emptyCounts(sections));
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const updatePosition = () => {
      const rect = anchor.getBoundingClientRect();
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      const viewportWidth = window.visualViewport?.width ?? window.innerWidth;
      setPosition(popoverPlacement(
        { top: rect.top, left: rect.left },
        { width: viewportWidth, height: viewportHeight },
      ));
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    window.visualViewport?.addEventListener("resize", updatePosition);
    window.visualViewport?.addEventListener("scroll", updatePosition);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      window.visualViewport?.removeEventListener("resize", updatePosition);
      window.visualViewport?.removeEventListener("scroll", updatePosition);
    };
  }, [anchorRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const total = sections.reduce((sum, section) => sum + (counts[section.id] ?? 0), 0);
  const nothingLeft = sections.every((section) => section.remaining <= 0);

  if (!position || typeof document === "undefined") return null;

  return createPortal((
    <>
      <button
        type="button"
        aria-label="Close assignment panel"
        onClick={onClose}
        className="fixed inset-0 z-40 cursor-default"
      />
      <div
        role="dialog"
        aria-label={`Add questions to ${dayLabel}`}
        className="animate-pop-in fixed z-50 flex flex-col overflow-hidden rounded-card border border-border-medium bg-drawer p-4 shadow-popover"
        style={{ top: position.top, left: position.left, width: position.width, maxHeight: position.maxHeight }}
      >
        <div className="shrink-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
            {dayLabel} · set questions
          </p>
          <p className="mt-[6px] text-[10px] text-muted">
            How many questions from each section? {date}
          </p>
        </div>

        <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-1">
          {sections.map((section) => {
            const used = counts[section.id] ?? 0;
            return (
              <div
                key={section.id}
                className="grid min-h-[40px] shrink-0 grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-x-2 gap-y-1 rounded-control bg-surface-subtle px-3 py-1"
              >
                <span className="min-w-0 truncate text-[11px] font-medium text-primary">
                  {section.label}
                </span>
                <span className="text-[9px] text-muted">{section.remaining} left</span>
                <Stepper
                  value={used}
                  max={section.remaining}
                  editable
                  label={`${section.label} for ${dayLabel}`}
                  disabled={section.remaining <= 0}
                  onChange={(next) =>
                    setCounts((current) => ({ ...current, [section.id]: next }))
                  }
                />
                <button
                  type="button"
                  disabled={section.remaining <= 0}
                  onClick={() =>
                    setCounts((current) => ({ ...current, [section.id]: section.remaining }))
                  }
                  className="rounded-stepper border border-border-medium px-2 py-1 text-[9px] font-semibold text-accent transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Select all ${section.remaining} remaining ${section.label}`}
                >
                  All
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex shrink-0 items-center justify-between gap-3 border-t border-hairline pt-3">
          <span className="min-w-0 text-[10px] text-muted">
            {nothingLeft
              ? "Every question is already assigned or done."
              : `${total} question${total === 1 ? "" : "s"} selected`}
          </span>
          <button
            type="button"
            disabled={total === 0}
            onClick={() => {
              onConfirm(counts);
              onClose();
            }}
            className="h-[32px] shrink-0 rounded-soft bg-accent px-4 text-[11px] font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Add {total} question{total === 1 ? "" : "s"}
          </button>
        </div>
      </div>
    </>
  ), document.body);
}
