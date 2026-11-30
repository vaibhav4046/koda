import { useEffect, useState } from "react";

export type AvatarState = "listening" | "thinking" | "speaking" | "idle";

const BLINK_MS = 140;
const reducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Random blink every 3-6s (sometimes a double blink); skipped under prefers-reduced-motion. */
export function useBlink(): boolean {
  const [isClosed, setClosed] = useState(false);
  useEffect(() => {
    if (reducedMotion()) return;
    let timer: number;
    const blink = (then: () => void) => {
      setClosed(true);
      timer = window.setTimeout(() => {
        setClosed(false);
        then();
      }, BLINK_MS);
    };
    const schedule = () => {
      timer = window.setTimeout(() => blink(() => (Math.random() < 0.2 ? (timer = window.setTimeout(() => blink(schedule), 180)) : schedule())), 3000 + Math.random() * 3000);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);
  return isClosed;
}

/** Small eye movements every 1.2-3.5s; while thinking the gaze drifts up and to the side. */
export function useSaccade(state: AvatarState): { x: number; y: number } {
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (reducedMotion()) return;
    let timer: number;
    const look = () => {
      setGaze(state === "thinking" ? { x: 3, y: -3 } : { x: (Math.random() * 2 - 1) * 3, y: (Math.random() * 2 - 1) * 1.8 });
      timer = window.setTimeout(look, 1200 + Math.random() * 2300);
    };
    look();
    return () => window.clearTimeout(timer);
  }, [state]);
  return gaze;
}
