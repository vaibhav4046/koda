"use client";

import { useCallback, useState } from "react";
import type { ChatAnswer } from "@/lib/types";
import { errorMessage, postJson } from "./api";

export type FileAnswerStatus = "idle" | "saving" | "saved" | "error";

export interface FileAnswerState {
  status: FileAnswerStatus;
  /** Slug of the filed page (vault/wiki/answers/<slug>.md) once saved. */
  slug: string | null;
  error: string | null;
  save: (question: string, answer: ChatAnswer) => Promise<string | null>;
}

/** "Save to wiki": POST /api/wiki/answer, which files the answer as a page with [[source]] links. */
export function useFileAnswer(): FileAnswerState {
  const [status, setStatus] = useState<FileAnswerStatus>("idle");
  const [slug, setSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = useCallback(async (question: string, answer: ChatAnswer): Promise<string | null> => {
    setStatus("saving");
    setError(null);
    try {
      const body = {
        question,
        answer: {
          answer: answer.answer,
          citations: answer.citations.map(({ id, slug: s, title }) => ({ id, slug: s, title })),
          faithfulness: answer.faithfulness,
          provider: answer.provider,
        },
      };
      const res = await postJson<{ slug: string }>("/api/wiki/answer", body);
      setSlug(res.slug);
      setStatus("saved");
      return res.slug;
    } catch (e: unknown) {
      setError(errorMessage(e));
      setStatus("error");
      return null;
    }
  }, []);

  return { status, slug, error, save };
}
