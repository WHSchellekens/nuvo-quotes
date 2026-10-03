"use client";

import Link from "next/link";
import { useState } from "react";
import type { Quote } from "@/lib/types";
import { colorFor, formatDate, randomExclaim, tiltFor } from "@/lib/fun";
import { supabase } from "@/lib/supabase";
import { Avatar } from "./Avatar";
import { Burst } from "./Doodles";

type Props = {
  quote: Quote;
  voted: boolean;
  onToggleVote: (id: string) => Promise<{ voted: boolean; vote_count: number }>;
  rank?: number;
  big?: boolean;
};

export function QuoteCard({ quote, voted, onToggleVote, rank, big }: Props) {
  const [votes, setVotes] = useState(quote.vote_count);
  const [timesSaid, setTimesSaid] = useState(quote.times_said);
  const [pow, setPow] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [repeatDone, setRepeatDone] = useState(false);

  async function vote() {
    if (busy) return;
    setBusy(true);
    // Optimistisch bijwerken, daarna de echte stand van de server overnemen.
    setVotes((v) => v + (voted ? -1 : 1));
    if (!voted) {
      setPow(randomExclaim());
      setTimeout(() => setPow(null), 900);
    }
    try {
      const res = await onToggleVote(quote.id);
      setVotes(res.vote_count);
    } catch {
      setVotes(quote.vote_count);
      alert("Oeps, stemmen mislukte. Probeer het nog eens!");
    } finally {
      setBusy(false);
    }
  }

  async function repeat() {
    if (repeatDone) return;
    setRepeatDone(true);
    const { data, error } = await supabase().rpc("report_repeat", { p_quote_id: quote.id });
    if (error) {
      setRepeatDone(false);
      alert("Kon de herhaling niet opslaan 😵");
      return;
    }
    setTimesSaid(data as number);
  }

  const color = colorFor(quote.speaker_name);

  return (
    <article className={`quote ${big ? "quote-big" : ""}`} style={{ ["--tilt" as string]: `${tiltFor(quote.id)}deg` }}>
      {rank !== undefined && <div className={`rank rank-${rank}`}>#{rank}</div>}
      <div className="bubble" style={{ ["--accent" as string]: color }}>
        <p className="bubble-text">“{quote.body}”</p>
        {quote.context && <p className="bubble-context">— {quote.context}</p>}
      </div>
      <div className="quote-footer">
        <Link href={`/persoon/${quote.speaker_id}`} className="speaker">
          <Avatar name={quote.speaker_name} size={big ? 64 : 52} />
          <span>
            <strong>{quote.speaker_name}</strong>
            <small>
              {formatDate(quote.created_at)}
              {quote.submitted_by ? ` · gespot door ${quote.submitted_by}` : ""}
            </small>
          </span>
        </Link>
        <div className="actions">
          <button
            className={`btn-repeat ${repeatDone ? "done" : ""}`}
            onClick={repeat}
            disabled={repeatDone}
            title="Iemand zei dit (alweer)!"
          >
            🔁 {timesSaid}× gezegd
          </button>
          <button className={`btn-vote ${voted ? "voted" : ""}`} onClick={vote} disabled={busy} aria-pressed={voted}>
            <span className="thumb">{voted ? "💖" : "👍"}</span>
            <span className="count">{votes}</span>
            {pow && (
              <span className="pow" aria-hidden>
                <Burst size={92} color="#ffd23f">
                  <text x="50" y="57" textAnchor="middle" className="pow-text">{pow}</text>
                </Burst>
              </span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
