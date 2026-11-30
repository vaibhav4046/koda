"use client";

import { useResource } from "./api";
import type { HarnessResponse } from "./api";
import { useKoda } from "./KodaContext";
import styles from "./Today.module.css";

/** One-line summary of the learned harness; silent when the endpoint is missing. */
export default function HarnessLine() {
  const data = useResource<HarnessResponse>("/api/harness").data?.harness;
  const { setTab } = useKoda();
  if (!data) return null;
  const { likes, skips, dislikes } = data.evidence;
  const deep = data.route.deepTopics.slice(0, 2).join(", ");
  return (
    <button type="button" className={styles.harnessLine} onClick={() => setTab("agent")}>
      <span className="mono">harness v{data.version}</span>
      <span>
        {likes} likes · {skips} skips · {dislikes} dislikes
        {deep ? ` · deep on ${deep}` : ""}
      </span>
    </button>
  );
}
