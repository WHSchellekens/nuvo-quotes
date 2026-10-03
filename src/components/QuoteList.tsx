"use client";

import type { Quote } from "@/lib/types";
import { useMyVotes } from "@/lib/votes";
import { QuoteCard } from "./QuoteCard";

export function QuoteList({ quotes, ranked, big }: { quotes: Quote[]; ranked?: boolean; big?: boolean }) {
  const { voted, toggle } = useMyVotes();
  return (
    <div className={`quote-grid ${ranked ? "ranked" : ""}`}>
      {quotes.map((q, i) => (
        <QuoteCard
          key={q.id}
          quote={q}
          voted={voted.has(q.id)}
          onToggleVote={toggle}
          rank={ranked ? i + 1 : undefined}
          big={big && i === 0}
        />
      ))}
    </div>
  );
}
