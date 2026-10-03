export function NotConfigured() {
  return (
    <div className="panel warn">
      <h2>🔌 Stekker zit er nog niet in!</h2>
      <p>
        Zet <code>NEXT_PUBLIC_SUPABASE_URL</code> en <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in je omgeving
        (lokaal in <code>.env.local</code>, op Vercel bij Environment Variables) en herstart.
      </p>
    </div>
  );
}
