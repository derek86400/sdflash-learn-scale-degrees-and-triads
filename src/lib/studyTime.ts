export interface DailyStudyTime {
  dateKey: string;
  elapsedMs: number;
}

export function localDateKey(now = Date.now()): string {
  const date = new Date(now);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDailyStudyTime(now = Date.now()): DailyStudyTime {
  return { dateKey: localDateKey(now), elapsedMs: 0 };
}

export function accumulateStudyTime(
  current: DailyStudyTime,
  ms: number,
  now = Date.now()
): DailyStudyTime {
  const dateKey = localDateKey(now);
  const elapsedMs =
    (current.dateKey === dateKey ? current.elapsedMs : 0) +
    Math.max(0, Math.round(ms));

  return { dateKey, elapsedMs };
}

export function studyTimeForDay(
  current: DailyStudyTime,
  now = Date.now()
): number {
  return current.dateKey === localDateKey(now) ? current.elapsedMs : 0;
}

export function formatStudyDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
