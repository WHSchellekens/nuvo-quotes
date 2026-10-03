"use client";

import { useEffect, useRef, useState } from "react";
import type { SimilarQuote } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { Megaphone } from "./Doodles";
import { SpeakerInput, type SpeakerChoice } from "./SpeakerInput";

const NAME_KEY = "nuvo-quotes-my-name";

export function SubmitForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [body, setBody] = useState("");
  const [speaker, setSpeaker] = useState<SpeakerChoice>({ id: null, name: "" });
  const [context, setContext] = useState("");
  const [me, setMe] = useState("");
  const [similar, setSimilar] = useState<SimilarQuote[]>([]);
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "repeat">("idle");
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  useEffect(() => {
    try {
      setMe(localStorage.getItem(NAME_KEY) ?? "");
    } catch {}
  }, []);

  // Bestaat deze quote al? Dan bieden we "zei het wéér!" aan.
  useEffect(() => {
    if (body.trim().length < 6) {
      setSimilar([]);
      return;
    }
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      const { data } = await supabase().rpc("similar_quotes", { p_body: body, p_speaker_id: speaker.id });
      if (id === reqId.current) setSimilar((data as SimilarQuote[]) ?? []);
    }, 350);
    return () => clearTimeout(t);
  }, [body, speaker.id]);

  function rememberMe() {
    try {
      localStorage.setItem(NAME_KEY, me.trim());
    } catch {}
  }

  function reset(next: "done" | "repeat") {
    setBody("");
    setContext("");
    setSpeaker({ id: null, name: "" });
    setSimilar([]);
    setStatus(next);
    onSubmitted();
    setTimeout(() => setStatus("idle"), 2500);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || !speaker.name.trim()) return;
    setStatus("busy");
    setError(null);
    rememberMe();
    const { error } = await supabase().rpc("submit_quote", {
      p_body: body,
      p_speaker_name: speaker.name,
      p_speaker_id: speaker.id,
      p_context: context || null,
      p_submitted_by: me || null,
    });
    if (error) {
      setStatus("idle");
      setError(error.message);
      return;
    }
    reset("done");
  }

  async function saidAgain(quoteId: string) {
    setStatus("busy");
    rememberMe();
    const { error } = await supabase().rpc("report_repeat", { p_quote_id: quoteId, p_reported_by: me || null });
    if (error) {
      setStatus("idle");
      setError(error.message);
      return;
    }
    reset("repeat");
  }

  return (
    <form className="panel submit" onSubmit={submit}>
      <Megaphone className="submit-megaphone wiggle" size={84} />
      <h2>Wie zei wat?! 📣</h2>

      <label className="field">
        <span>De quote</span>
        <textarea
          className="input"
          rows={3}
          maxLength={500}
          placeholder="“Ik doe vanavond rustig aan” — famous last words"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
      </label>

      {similar.length > 0 && (
        <div className="similar">
          <strong>🚨 Déjà vu! Deze lijkt al te bestaan:</strong>
          {similar.map((s) => (
            <div key={s.id} className="similar-row">
              <span>
                “{s.body}” — <em>{s.speaker_name}</em> ({s.times_said}× gezegd)
              </span>
              <button type="button" className="btn small" onClick={() => saidAgain(s.id)} disabled={status === "busy"}>
                🔁 Zei het wéér!
              </button>
            </div>
          ))}
          <small>Toch een andere quote? Gewoon insturen hieronder.</small>
        </div>
      )}

      <div className="field-row">
        {/* Geen <label>: die zou klikken doorsturen naar de ✖-knop van de gekozen spreker. */}
        <div className="field">
          <span>Uitgesproken door</span>
          <SpeakerInput value={speaker} onChange={setSpeaker} />
        </div>
        <label className="field">
          <span>Context (optioneel)</span>
          <input
            className="input"
            maxLength={200}
            placeholder="bijv. na de 3e ronde bier"
            value={context}
            onChange={(e) => setContext(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Jouw naam (optioneel)</span>
          <input className="input" maxLength={60} placeholder="De verklikker" value={me} onChange={(e) => setMe(e.target.value)} />
        </label>
      </div>

      {error && <p className="error">😵 {error}</p>}

      <button className="btn big" type="submit" disabled={status === "busy"}>
        {status === "busy" ? "Bezig…" : status === "done" ? "✅ Vastgelegd voor de eeuwigheid!" : status === "repeat" ? "🔁 Genoteerd: wéér gezegd!" : "🚀 Insturen!"}
      </button>
    </form>
  );
}
