"use client";

import type { CompareColumn, StudioResult } from "@/lib/types";
import { COMPARE_COLUMNS } from "@/lib/types";
import CitationChip from "../CitationChip";
import styles from "./Workspace.module.css";

const LABELS: Record<CompareColumn, string> = { problem: "Problem", method: "Method", data: "Data", result: "Key result", limitation: "Limitation" };

/** One row per source; an empty cell means the source does not say, never a guess. */
export default function CompareTable({ result }: { result: StudioResult }) {
  const rows = result.table ?? [];
  const chip = (id?: string) => {
    const idx = id ? result.citations.findIndex((c) => c.id === id) : -1;
    return idx >= 0 ? <CitationChip citation={result.citations[idx]} index={idx + 1} /> : null;
  };
  return (
    <div className={styles.compareWrap}>
      <table className={styles.compare}>
        <caption className={styles.hint}>
          {rows.length} sources · empty cells are not stated in the source · {result.provider === "sandbox" ? "extractive" : result.provider}
        </caption>
        <thead>
          <tr>
            <th scope="col">Paper</th>
            {COMPARE_COLUMNS.map((c) => <th key={c} scope="col">{LABELS[c]}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.slug}>
              <th scope="row">{r.title}</th>
              {COMPARE_COLUMNS.map((c) => (
                <td key={c} data-empty={r.cells[c].text ? undefined : "true"}>
                  {r.cells[c].text || "—"} {chip(r.cells[c].cite)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
