"use client";

import { use, useCallback, useEffect, useState } from "react";
import type { Quote, SpeakerStats } from "@/lib/types";
import { isConfigured, supabase } from "@/lib/supabase";
import { Avatar } from "@/components/Avatar";
import { QuoteList } from "@/components/QuoteList";
import { NotConfigured } from "@/components/NotConfigured";

export default function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [person, setPerson] = useState<SpeakerStats | null | undefined>(undefined);
  const [quotes, setQuotes] = useState<Quote[] | null>(null);
  const [alias, setAlias] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const db = supabase();
    const [p, q] = await Promise.all([
      db.from("speaker_stats").select("*").eq("id", id).maybeSingle(),
      db.from("quotes_feed").select("*").eq("speaker_id", id).order("vote_count", { ascending: false }).order("created_at", { ascending: false }),
    ]);
    setPerson((p.data as SpeakerStats) ?? null);
    setQuotes((q.data as Quote[]) ?? []);
  }, [id]);

  useEffect(() => {
    if (isConfigured) load();
  }, [load]);

  async function addAlias(e: React.FormEvent) {
    e.preventDefault();
    if (!alias.trim()) return;
    const { error } = await supabase().rpc("add_speaker_alias", { p_speaker_id: id, p_alias: alias });
    if (error) setMsg(`😵 ${error.message}`);
    else {
      setMsg("✅ Bijnaam toegevoegd! Quotes met die naam komen nu automatisch hier terecht.");
      setAlias("");
      load();
    }
  }

  if (!isConfigured) return <NotConfigured />;
  if (person === undefined) return <p className="loading">Dossier wordt opgehaald… 🕵️</p>;
  if (person === null) return <div className="panel empty"><p>🤷 Deze persoon bestaat niet (meer).</p></div>;

  return (
    <>
      <section className="panel person">
        <Avatar name={person.name} size={110} />
        <div>
          <h2 className="section-title">{person.name}</h2>
          {person.aliases.length > 0 && <p className="aka">a.k.a. {person.aliases.map((a) => `“${a}”`).join(", ")}</p>}
          <div className="person-stats">
            <span><b>{person.times_said}</b> keer iets gezegd</span>
            <span><b>{person.quote_count}</b> unieke quotes</span>
            <span><b>{person.total_votes}</b> upvotes</span>
          </div>
          <form className="alias-form" onSubmit={addAlias}>
            <input className="input" maxLength={60} placeholder="Bijnaam toevoegen (bijv. 'De Generaal')" value={alias} onChange={(e) => setAlias(e.target.value)} />
            <button className="btn small" type="submit">➕ Bijnaam</button>
          </form>
          {msg && <p className="hint">{msg}</p>}
        </div>
      </section>
      {quotes && <QuoteList quotes={quotes} />}
    </>
  );
}
