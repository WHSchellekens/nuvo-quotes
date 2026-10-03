"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SpeakerStats } from "@/lib/types";
import { isConfigured, supabase } from "@/lib/supabase";
import { colorFor } from "@/lib/fun";
import { Avatar } from "@/components/Avatar";
import { NotConfigured } from "@/components/NotConfigured";
import { Burst } from "@/components/Doodles";

type Metric = "times_said" | "quote_count" | "total_votes";

const METRICS: { key: Metric; label: string; unit: string }[] = [
  { key: "times_said", label: "🗣️ Keer iets gezegd", unit: "× gezegd" },
  { key: "quote_count", label: "💬 Unieke quotes", unit: "quotes" },
  { key: "total_votes", label: "👍 Upvotes", unit: "upvotes" },
];

const AWARDS: { key: Metric; title: string; emoji: string; color: string }[] = [
  { key: "times_said", title: "Kletskous van de club", emoji: "🗣️", color: "#ff5fa2" },
  { key: "total_votes", title: "Publiekslieveling", emoji: "😍", color: "#36c5f0" },
  { key: "quote_count", title: "Quotemachine", emoji: "🏭", color: "#7bd389" },
];

export default function StatsPage() {
  const [stats, setStats] = useState<SpeakerStats[] | null>(null);
  const [metric, setMetric] = useState<Metric>("times_said");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConfigured) return;
    supabase()
      .from("speaker_stats")
      .select("*")
      .gt("quote_count", 0)
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setStats(data as SpeakerStats[]);
      });
  }, []);

  if (!isConfigured) return <NotConfigured />;

  const sorted = stats ? [...stats].sort((a, b) => b[metric] - a[metric] || a.name.localeCompare(b.name)) : null;
  const max = sorted?.[0]?.[metric] || 1;
  const unit = METRICS.find((m) => m.key === metric)!.unit;

  const repeatKing = stats ? [...stats].sort((a, b) => b.times_said - b.quote_count - (a.times_said - a.quote_count))[0] : null;

  return (
    <>
      <h2 className="section-title">De Harde Cijfers™ 📊</h2>

      {error && <p className="error">😵 {error}</p>}
      {!stats && !error && <p className="loading">Rekenmachine wordt opgewarmd… 🔥</p>}
      {stats && stats.length === 0 && (
        <div className="panel empty">
          <p>📉 Nog geen data. Ga eens wat stoms zeggen!</p>
        </div>
      )}

      {stats && stats.length > 0 && (
        <>
          <div className="awards">
            {AWARDS.map((a) => {
              const winner = [...stats].sort((x, y) => y[a.key] - x[a.key])[0];
              return (
                <Link key={a.key} href={`/persoon/${winner.id}`} className="award" style={{ ["--accent" as string]: a.color }}>
                  <Burst className="award-burst" size={84} color={a.color} />
                  <span className="award-emoji">{a.emoji}</span>
                  <small>{a.title}</small>
                  <Avatar name={winner.name} size={48} />
                  <strong>{winner.name}</strong>
                  <span className="award-num">{winner[a.key]}</span>
                </Link>
              );
            })}
            {repeatKing && repeatKing.times_said > repeatKing.quote_count && (
              <Link href={`/persoon/${repeatKing.id}`} className="award" style={{ ["--accent" as string]: "#ffd23f" }}>
                <Burst className="award-burst" size={84} color="#ffd23f" />
                <span className="award-emoji">📼</span>
                <small>Grammofoonplaat (blijft herhalen)</small>
                <Avatar name={repeatKing.name} size={48} />
                <strong>{repeatKing.name}</strong>
                <span className="award-num">{repeatKing.times_said - repeatKing.quote_count}× herhaald</span>
              </Link>
            )}
          </div>

          <div className="panel">
            <div className="tabs">
              {METRICS.map((m) => (
                <button key={m.key} className={`tab ${metric === m.key ? "active" : ""}`} onClick={() => setMetric(m.key)}>
                  {m.label}
                </button>
              ))}
            </div>
            <ol className="bars">
              {sorted!.map((s, i) => (
                <li key={s.id}>
                  <span className="bar-pos">{i === 0 ? "👑" : i + 1}</span>
                  <Link href={`/persoon/${s.id}`} className="bar-name">
                    <Avatar name={s.name} size={34} />
                    <span>
                      {s.name}
                      {s.aliases.length > 0 && <small> aka {s.aliases.join(", ")}</small>}
                    </span>
                  </Link>
                  <span className="bar-track">
                    <span className="bar-fill" style={{ width: `${Math.max(4, (s[metric] / max) * 100)}%`, background: colorFor(s.name) }} />
                  </span>
                  <span className="bar-num">
                    {s[metric]} <small>{unit}</small>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
    </>
  );
}
