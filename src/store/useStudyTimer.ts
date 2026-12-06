"use client";

import { useEffect, useRef, useState } from "react";
import { studyTimeForDay } from "@/lib/studyTime";
import { useDeckStore } from "@/store/deckStore";

const FLUSH_EVERY_MS = 10_000;

export function useStudyTimer(active: boolean): number {
  const addStudyTime = useDeckStore((s) => s.addStudyTime);
  const studyTime = useDeckStore((s) => s.studyTime);
  const [now, setNow] = useState(() => Date.now());
  const segmentStartRef = useRef<number | null>(null);
  const lastFlushRef = useRef(Date.now());

  useEffect(() => {
    if (!active) {
      return;
    }

    const started = Date.now();
    segmentStartRef.current = started;
    lastFlushRef.current = started;

    function commit() {
      const segmentStart = segmentStartRef.current;
      if (segmentStart == null) return;
      const current = Date.now();
      addStudyTime(current - segmentStart);
      segmentStartRef.current = null;
      lastFlushRef.current = current;
    }

    function onVisibility() {
      if (document.hidden) {
        commit();
        return;
      }
      const current = Date.now();
      segmentStartRef.current = current;
      lastFlushRef.current = current;
    }

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      commit();
    };
  }, [active, addStudyTime]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (
        !active ||
        segmentStartRef.current == null ||
        current - lastFlushRef.current < FLUSH_EVERY_MS
      ) {
        return;
      }

      addStudyTime(current - segmentStartRef.current);
      segmentStartRef.current = current;
      lastFlushRef.current = current;
    }, 1000);

    return () => window.clearInterval(interval);
  }, [active, addStudyTime]);

  const committed = studyTimeForDay(studyTime, now);
  const live =
    active && segmentStartRef.current != null
      ? Math.max(0, now - segmentStartRef.current)
      : 0;

  return committed + live;
}
