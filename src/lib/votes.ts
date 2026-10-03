"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase, isConfigured } from "./supabase";

const KEY = "nuvo-quotes-voter-id";

/** Anoniem, per browser bewaard id zodat iedereen één upvote per quote heeft. */
export function getVoterId(): string {
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Privémodus zonder storage: dan maar per sessie.
    const w = window as unknown as { __nqVoter?: string };
    w.__nqVoter ??= crypto.randomUUID();
    return w.__nqVoter;
  }
}

export function useMyVotes() {
  const [voted, setVoted] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isConfigured) return;
    supabase()
      .rpc("my_votes", { p_voter_id: getVoterId() })
      .then(({ data }) => {
        if (Array.isArray(data)) setVoted(new Set(data as string[]));
      });
  }, []);

  const toggle = useCallback(async (quoteId: string) => {
    const { data, error } = await supabase().rpc("toggle_vote", {
      p_quote_id: quoteId,
      p_voter_id: getVoterId(),
    });
    if (error || !data?.[0]) throw error ?? new Error("Stemmen mislukt");
    const row = data[0] as { voted: boolean; vote_count: number };
    setVoted((prev) => {
      const next = new Set(prev);
      if (row.voted) next.add(quoteId);
      else next.delete(quoteId);
      return next;
    });
    return row;
  }, []);

  return { voted, toggle };
}
