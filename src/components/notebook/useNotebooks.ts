"use client";

import { useCallback } from "react";
import type { Notebook, NotebookInput, NotebookPatch } from "@/lib/notebooks";
import type { PendingApproval } from "@/lib/types";
import { request, useResource } from "../api";

export type { Notebook };

export interface DeleteResponse {
  verdict: string;
  approval: PendingApproval;
}

const json = async <T>(path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown): Promise<T> =>
  (await (await request(path, { method, body })).json()) as T;

/** The notebook list plus typed writes; every write reloads the list. */
export function useNotebooks() {
  const res = useResource<{ notebooks: Notebook[] }>("/api/notebooks");
  const { reload } = res;

  const create = useCallback(
    async (input: NotebookInput) => {
      const nb = await json<Notebook>("/api/notebooks", "POST", input);
      reload();
      return nb;
    },
    [reload],
  );

  const patch = useCallback(
    async (id: string, body: NotebookPatch) => {
      const nb = await json<Notebook>(`/api/notebooks/${id}`, "PATCH", body);
      reload();
      return nb;
    },
    [reload],
  );

  /** Deleting is held for human approval; the notebook stays until approved in the Agent view. */
  const requestDelete = useCallback((id: string) => json<DeleteResponse>(`/api/notebooks/${id}`, "DELETE"), []);

  return { notebooks: res.data?.notebooks ?? [], isLoading: res.isLoading, error: res.error, reload, create, patch, requestDelete };
}

const DAY_MS = 86_400_000;

/** Papers the morning sweep filed into this notebook in the last 24 hours. */
export const newToday = (nb: Notebook, now = Date.now()): number =>
  (nb.watchAdded ?? []).filter((w) => now - Date.parse(w.at) < DAY_MS).length;
