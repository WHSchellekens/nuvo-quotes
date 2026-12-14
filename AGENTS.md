<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Database and deployment

Pushing to the production branch (the GitHub default branch) deploys everything: Vercel builds the app and Supabase's GitHub integration runs new files in `supabase/migrations/`. No CI secrets are involved; keep it that way.

- Change the schema only by adding a migration (`npx supabase migration new <name>`). Don't use the Supabase MCP `apply_migration` tool or run DDL through `execute_sql` on the hosted project: that records a different version (or none), so the next push fails on objects that already exist.
- Never edit a migration that has already been pushed.
- The project's default privileges give `anon` full access to new tables and functions in `public`. Every migration must enable RLS, revoke, and then grant only what is needed, as the first migration does.
- Vercel and Supabase deploy in parallel, so a migration must not break the app version that is still live.
- The app may only use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The Vercel integration sets these names.
