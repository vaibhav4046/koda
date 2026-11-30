"use client";

import { useEffect, useState } from "react";
import { getJson } from "../api";

interface Summary { total: number; strong: number; due: number }

/** One line on Home: how many quizzed concepts are strong and how many are due today. */
export default function MasteryLine() {
  const [s, setS] = useState<Summary | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    getJson<Summary>("/api/quiz/mastery", ctl.signal).then(setS, () => setS(null));
    return () => ctl.abort();
  }, []);
  if (!s || s.total === 0) return null;
  return <p className="mono muted" data-testid="mastery-line">Mastery: {s.strong} concept{s.strong === 1 ? "" : "s"} strong, {s.due} due today</p>;
}
