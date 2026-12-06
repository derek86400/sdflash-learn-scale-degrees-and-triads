import { describe, expect, it } from "vitest";
import {
  accumulateStudyTime,
  formatStudyDuration,
  localDateKey,
  studyTimeForDay,
} from "./studyTime";

describe("studyTime", () => {
  const morning = new Date(2026, 8, 20, 9, 0, 0).getTime();
  const nextDay = new Date(2026, 8, 21, 9, 0, 0).getTime();

  it("formats minutes and hours", () => {
    expect(formatStudyDuration(0)).toBe("0:00");
    expect(formatStudyDuration(65_000)).toBe("1:05");
    expect(formatStudyDuration(3_661_000)).toBe("1:01:01");
  });

  it("adds time on the same day", () => {
    const first = accumulateStudyTime(
      { dateKey: localDateKey(morning), elapsedMs: 30_000 },
      15_000,
      morning
    );
    expect(first.elapsedMs).toBe(45_000);
    expect(studyTimeForDay(first, morning)).toBe(45_000);
  });

  it("resets when the local day changes", () => {
    const rolled = accumulateStudyTime(
      { dateKey: localDateKey(morning), elapsedMs: 120_000 },
      10_000,
      nextDay
    );
    expect(rolled.dateKey).toBe(localDateKey(nextDay));
    expect(rolled.elapsedMs).toBe(10_000);
    expect(studyTimeForDay(rolled, morning)).toBe(0);
  });
});
