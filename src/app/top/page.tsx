"use client";

import { useEffect, useState } from "react";
import type { Quote } from "@/lib/types";
import { isConfigured, supabase } from "@/lib/supabase";
import { monthKey, monthLabel, shiftMonth } from "@/lib/fun";
import { QuoteList } from "@/components/QuoteList";
import { NotConfigured } from "@/components/NotConfigured";
import { Confetti, Trophy } from "@/components/Doodles";

export default function TopPage() {
  const current = monthKey(new Date());
  const [month, setMonth] = useState(current);
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConfigured) return;
    setQuotes(null);
    supabase()
      .rpc("monthly_top", { p_month: `${month}-01` })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setQuotes(data as Quote[]);
      });
  }, [month]);

  if (!isConfigured) return <NotConfigured />;

  const isLive = month === current;

  return (
    <>
      <section className="panel top-hero">
        <Confetti className="confetti" />
        <Trophy className="trophy bounce" size={110} />
        <div>
          <h2 className="section-title">Top 5 van {monthLabel(month)}</h2>
          <p>
            {isLive
              ? "📡 LIVE tussenstand! Aan het einde van de maand ligt de top 5 vast. Stemmen kan nog!"
              : "🏁 Eindstand: de beste quotes die deze maand zijn ingestuurd."}
          </p>
          <div className="month-nav">
            <button className="btn small" onClick={() => setMonth(shiftMonth(month, -1))}>
              ◀ Vorige maand
            </button>
            <button className="btn small" onClick={() => setMonth(shiftMonth(month, 1))} disabled={isLive}>
              Volgende maand ▶
            </button>
          </div>
        </div>
      </section>

      {error && <p className="error">😵 {error}</p>}
      {!quotes && !error && <p className="loading">Jury is aan het tellen… 🧮</p>}
      {quotes && quotes.length === 0 && (
        <div className="panel empty">
          <p>🌵 Geen quotes ingestuurd in {monthLabel(month)}. Wat een saaie maand.</p>
        </div>
      )}
      {quotes && quotes.length > 0 && <QuoteList key={month} quotes={quotes} ranked big />}
    </>
  );
}
