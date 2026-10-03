"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Quote } from "@/lib/types";
import { isConfigured, supabase } from "@/lib/supabase";
import { SubmitForm } from "@/components/SubmitForm";
import { QuoteList } from "@/components/QuoteList";
import { NotConfigured } from "@/components/NotConfigured";
import { Squiggle } from "@/components/Doodles";

type Sort = "new" | "votes" | "said";

const SORTS: { key: Sort; label: string }[] = [
  { key: "new", label: "🆕 Nieuwst" },
  { key: "votes", label: "🔥 Populairst" },
  { key: "said", label: "🔁 Vaakst gezegd" },
];

export default function Home() {
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [sort, setSort] = useState<Sort>("new");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const order = sort === "new" ? "created_at" : sort === "votes" ? "vote_count" : "times_said";
    const { data, error } = await supabase()
      .from("quotes_feed")
      .select("*")
      .order(order, { ascending: false })
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) setError(error.message);
    else setQuotes(data as Quote[]);
  }, [sort]);

  useEffect(() => {
    if (isConfigured) load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!quotes || !q) return quotes;
    return quotes.filter(
      (x) => x.body.toLowerCase().includes(q) || x.speaker_name.toLowerCase().includes(q) || x.context?.toLowerCase().includes(q),
    );
  }, [quotes, search]);

  if (!isConfigured) return <NotConfigured />;

  return (
    <>
      <SubmitForm onSubmitted={load} />

      <section className="feed-head">
        <h2 className="section-title">
          Alle quotes <Squiggle />
        </h2>
        <div className="toolbar">
          <div className="tabs">
            {SORTS.map((s) => (
              <button key={s.key} className={`tab ${sort === s.key ? "active" : ""}`} onClick={() => setSort(s.key)}>
                {s.label}
              </button>
            ))}
          </div>
          <input className="input search" placeholder="🔍 Zoek op quote of naam…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </section>

      {error && <p className="error">😵 {error}</p>}
      {!filtered && !error && <p className="loading">Quotes worden opgegraven… ⛏️</p>}
      {filtered && filtered.length === 0 && (
        <div className="panel empty">
          <p>🦗 *krekelgeluiden* — nog niks hier. Wees de eerste verklikker!</p>
        </div>
      )}
      {filtered && <QuoteList key={sort} quotes={filtered} />}
    </>
  );
}
