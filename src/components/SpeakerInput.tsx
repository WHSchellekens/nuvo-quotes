"use client";

import { useEffect, useRef, useState } from "react";
import type { SpeakerMatch } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { Avatar } from "./Avatar";

export type SpeakerChoice = { id: string | null; name: string };

/**
 * Naamveld met autocomplete. Koppelt de quote aan een bestaande persoon
 * (ook via bijnaam of een tikfoutje), zodat de stats per persoon kloppen.
 */
export function SpeakerInput({ value, onChange }: { value: SpeakerChoice; onChange: (v: SpeakerChoice) => void }) {
  const [matches, setMatches] = useState<SpeakerMatch[]>([]);
  const [open, setOpen] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    if (value.id || value.name.trim().length < 2) {
      setMatches([]);
      return;
    }
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      const { data } = await supabase().rpc("search_speakers", { p_query: value.name });
      if (id !== reqId.current) return;
      const list = ((data as SpeakerMatch[]) ?? []).sort((a, b) => b.score - a.score).slice(0, 5);
      setMatches(list);
    }, 200);
    return () => clearTimeout(t);
  }, [value.id, value.name]);

  const exact = matches.find((m) => m.score >= 1);

  if (value.id) {
    return (
      <div className="speaker-chip">
        <Avatar name={value.name} size={36} />
        <strong>{value.name}</strong>
        <button type="button" className="chip-x" onClick={() => onChange({ id: null, name: "" })} aria-label="Andere persoon kiezen">
          ✖
        </button>
      </div>
    );
  }

  return (
    <div className="speaker-input">
      <input
        className="input"
        placeholder="Wie zei het? (bijv. Jan, of z'n bijnaam)"
        value={value.name}
        maxLength={60}
        onChange={(e) => {
          onChange({ id: null, name: e.target.value });
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        required
      />
      {open && matches.length > 0 && (
        <ul className="suggestions">
          <li className="suggestions-title">{exact ? "Deze bedoel je toch? 👇" : "Bedoel je misschien…? 🤔"}</li>
          {matches.map((m) => (
            <li key={m.id}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onChange({ id: m.id, name: m.name })}>
                <Avatar name={m.name} size={28} />
                <span>
                  {m.name}
                  {m.matched_alias && <small> (ook bekend als “{m.matched_alias}”)</small>}
                </span>
              </button>
            </li>
          ))}
          {!exact && <li className="suggestions-new">…of het is echt iemand nieuws: gewoon doortypen 🆕</li>}
        </ul>
      )}
    </div>
  );
}
