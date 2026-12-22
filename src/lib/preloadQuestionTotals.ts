import type { SubjectName } from "./types";

/** Explicit question totals supplied for Physics chapters 3–9. */
const PRELOADED_QUESTION_TOTALS: Partial<
  Record<SubjectName, Record<number, Record<string, number>>>
> = {
  Physics: {
    3: { m1: 53, m2: 46, m3: 30, m5: 7, cb: 3 },
    4: { m1: 67, m2: 35, m3: 29, m5: 12, cb: 4 },
    5: { m1: 21, m2: 13, m3: 6, m5: 0, cb: 1 },
    6: { m1: 39, m2: 17, m3: 23, m5: 9, cb: 2 },
    7: { m1: 52, m2: 17, m3: 22, m5: 13, cb: 3 },
    8: { m1: 32, m2: 27, m3: 27, m5: 0, cb: 1 },
    9: { m1: 34, m2: 41, m3: 38, m5: 20, cb: 3 },
  },
};

export function getPreloadedQuestionTotal(
  subject: SubjectName,
  chapterNumber: number,
  setId: string,
): number | null {
  return PRELOADED_QUESTION_TOTALS[subject]?.[chapterNumber]?.[setId] ?? null;
}
