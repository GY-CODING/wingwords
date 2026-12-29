import { useCallback, useEffect, useState } from 'react';

const KEY = 'ww.readingGoal';
export const DEFAULT_GOAL = 24;

/** The yearly goal lives on this device until the API stores it. */
export function useReadingGoal(): [number, (goal: number) => void] {
  const [goal, setGoalState] = useState(DEFAULT_GOAL);

  useEffect(() => {
    const saved = Number(window.localStorage.getItem(KEY));
    if (Number.isInteger(saved) && saved > 0) setGoalState(saved);
  }, []);

  const setGoal = useCallback((next: number) => {
    const clean = Math.max(1, Math.min(500, Math.round(next) || DEFAULT_GOAL));
    setGoalState(clean);
    window.localStorage.setItem(KEY, String(clean));
  }, []);

  return [goal, setGoal];
}
