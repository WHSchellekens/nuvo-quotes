export function NotConfigured() {
  return (
    <div className="panel warn">
      <h2>🔌 Stekker zit er nog niet in!</h2>
      <p>
        Op Vercel: koppel het Supabase-project (Supabase → Integrations → Vercel) en deploy daarna opnieuw. Lokaal:{" "}
        <code>npx vercel link</code> en <code>npx vercel env pull</code>, en herstart.
      </p>
    </div>
  );
}
