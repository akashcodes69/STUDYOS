export interface PopoverPlacement {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

/** Keep an anchored popover inside the viewport and flip it above when needed. */
export function popoverPlacement(
  anchor: { top: number; left: number },
  viewport: { width: number; height: number },
): PopoverPlacement {
  const margin = 12;
  const width = Math.min(360, Math.max(0, viewport.width - margin * 2));
  const left = Math.max(margin, Math.min(anchor.left, viewport.width - width - margin));
  const belowTop = anchor.top + 44;
  const spaceBelow = Math.max(0, viewport.height - belowTop - margin);
  const spaceAbove = Math.max(0, anchor.top - margin - 8);
  const preferAbove = spaceBelow < 280 && spaceAbove > spaceBelow;
  const availableSpace = preferAbove ? spaceAbove : spaceBelow;
  const maxHeight = Math.min(
    Math.max(0, viewport.height - margin * 2),
    Math.max(140, availableSpace),
  );
  const top = preferAbove
    ? Math.max(margin, anchor.top - maxHeight - 8)
    : belowTop;

  return { top, left, width, maxHeight };
}
