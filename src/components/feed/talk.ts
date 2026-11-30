import { useCallback } from "react";
import { useKoda } from "../KodaContext";

export type CallOrigin = "stack" | "paper";
type OpenCall = (opts: { focusSlugs: string[]; origin: CallOrigin }) => void;

/**
 * Opens the voice call focused on the given vault slugs. Uses KodaContext.openCall when the call agent has
 * shipped it; until then falls back to opening the call without a focus.
 */
export function useTalkThrough(): (slugs: string[], origin: CallOrigin) => void {
  const ctx = useKoda();
  return useCallback(
    (slugs, origin) => {
      const openCall = (ctx as unknown as { openCall?: OpenCall }).openCall;
      if (typeof openCall === "function") openCall({ focusSlugs: slugs, origin });
      else ctx.setCallOpen(true);
    },
    [ctx],
  );
}
