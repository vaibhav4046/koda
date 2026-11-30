const intFmt = new Intl.NumberFormat("en-US");

export function formatInt(n: number | undefined): string {
  return intFmt.format(Math.round(n ?? 0));
}

export function formatCost(usd: number | undefined): string {
  const v = usd ?? 0;
  return `$${v < 0.01 && v > 0 ? v.toFixed(4) : v.toFixed(2)}`;
}

/** Accepts either a 0-1 fraction or a 0-100 percentage. */
export function formatPct(v: number | undefined, digits = 0): string {
  const n = v ?? 0;
  return `${(n <= 1 ? n * 100 : n).toFixed(digits)}%`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** "3d 4h", "5h 12m", "overdue 2h". */
export function formatCountdown(dueIso: string, now: number): { text: string; isOverdue: boolean; isSoon: boolean } {
  const due = new Date(dueIso).getTime();
  if (Number.isNaN(due)) return { text: "—", isOverdue: false, isSoon: false };
  const diff = due - now;
  const abs = Math.abs(diff);
  const d = Math.floor(abs / 86_400_000);
  const h = Math.floor((abs % 86_400_000) / 3_600_000);
  const m = Math.floor((abs % 3_600_000) / 60_000);
  const body = d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
  return { text: diff < 0 ? `overdue ${body}` : body, isOverdue: diff < 0, isSoon: diff >= 0 && diff < 86_400_000 * 2 };
}
