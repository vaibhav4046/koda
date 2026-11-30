import type { AgentName } from "@/lib/types";

/** One small geometric mark per agent so the timeline is scannable at a glance. */
const GLYPHS: Record<AgentName, string> = {
  planner: "M4 6h16M4 12h10M4 18h6",
  scout: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4",
  sentry: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  curator: "M4 6h16l-6 7v6l-4 2v-8z",
  scribe: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3",
  briefer: "M6 3h12v18l-6-4-6 4z",
  librarian: "M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 3 15.5-3.5 1z",
  system: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3",
  operator: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0",
};

export function AgentGlyph({ agent, size = 14 }: { agent: AgentName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={GLYPHS[agent] ?? GLYPHS.system} />
    </svg>
  );
}
