# 💬 Nuvo Quotes!

Verzamel de mooiste, domste en beste uitspraken van de vereniging. Iedereen kan
quotes insturen, alles bekijken en upvoten. Elke maand is er een top 5, en de
stats laten zien wie de grootste kletskous is.

**Stack:** Next.js (App Router) op Vercel · Supabase (Postgres) als backend.

## Features

- **Quotes insturen** met spreker en je eigen naam. Bewust zonder context: zonder context zijn ze juist het grappigst.
- **Upvoten**: iedereen één upvote per quote (anoniem, per browser). Nog een keer klikken = upvote intrekken.
- **Top 5 per maand** (`/top`): quotes die in die maand zijn ingestuurd, op aantal upvotes. Lopende maand = live tussenstand, eerdere maanden = eindstand.
- **Sprekers zijn echte personen**: "Jan de Vries", "jan de vriés" en bijnaam "Jantje" tellen allemaal voor dezelfde persoon.
  - Autocomplete bij het invullen, inclusief tikfouten ("jna de vries" → *Bedoel je Jan de Vries?*).
  - Bijnamen toevoegen op de persoonspagina; daarna komen inzendingen met die bijnaam automatisch goed terecht.
- **"Zei het wéér!"**: is een quote al eerder ingestuurd, dan herkent het formulier dat (fuzzy match) en kun je de herhaling meetellen in plaats van een dubbele quote te maken. Ook op elke quote-kaart te klikken.
- **Stats** (`/stats`): per persoon hoe vaak ze iets gezegd hebben (incl. herhalingen), aantal unieke quotes en upvotes, plus awards (Kletskous, Publiekslieveling, Quotemachine, Grammofoonplaat).

## Online zetten (eenmalig)

Je hoeft geen enkele key of wachtwoord te kopiëren. Koppel eerst alles, push daarna.

1. **Supabase ↔ GitHub** — Supabase-project → *Project Settings → Integrations → GitHub*.
   Kies deze repo, working directory `.`, de default branch als productiebranch, en
   zet **Deploy to production** aan.
2. **Vercel ↔ GitHub** — [vercel.com/new](https://vercel.com/new) → importeer deze
   repo → *Deploy*. Niets invullen; Next.js wordt herkend. De site meldt nu nog
   "Stekker zit er nog niet in", dat klopt.
3. **Supabase ↔ Vercel** — Supabase-organisatie → *Integrations → Vercel* →
   *Install*, dan **Add new project connection** en kies beide projecten. Laat de
   prefix op `NEXT_PUBLIC_` staan. De variabelen verschijnen vanzelf in Vercel.
4. **Push** naar de productiebranch. Supabase maakt de tabellen aan, Vercel bouwt de
   site mét de variabelen. Klaar. 🎉

Maak het Supabase-project niet aan via *Storage* of de Marketplace in Vercel: dan
krijg je een tweede, leeg project in plaats van een koppeling met het bestaande.

## Daarna

| Wat | Hoe |
| --- | --- |
| App aanpassen | Push → Vercel zet het live. Andere branches krijgen een preview-URL. |
| Database aanpassen | `npx supabase migration new <naam>`, SQL invullen, push → Supabase voert het uit. |

- Wijzig tabellen niet in de SQL editor en pas een al gepushte migratie niet meer
  aan; dan lopen de repo en de database uit elkaar.
- Geeft de Vercel-koppeling ook variabelen aan *Preview*, dan gebruiken previews de
  **echte** database, tenzij je Supabase Branching aanzet.

Beveiliging: alle tabellen hebben RLS. Bezoekers kunnen alleen lezen; schrijven
gaat uitsluitend via de RPC-functies (`submit_quote`, `toggle_vote`,
`report_repeat`, `add_speaker_alias`), die de invoer valideren. Wie op wat
gestemd heeft is niet uitleesbaar.

## Beheer

Twee sprekers die toch dezelfde persoon blijken? In de SQL editor:

```sql
select merge_speakers(
  (select id from speakers where name = 'Jantje de V'),  -- weg
  (select id from speakers where name = 'Jan de Vries')  -- blijft
);
```

De oude naam wordt automatisch een bijnaam. Een quote weghalen:
`delete from quotes where id = '...';`

## Lokaal draaien

```bash
npm install
npx vercel link       # eenmalig: kies het Vercel-project
npx vercel env pull   # haalt de variabelen op in .env.local
npm run dev
```

Let op: je werkt dan op de echte database.

## Kanttekening

Upvotes zijn anoniem en gekoppeld aan een id in de browser. Wie echt wil
valsspelen kan in een privévenster nog eens stemmen — voor een clubsite prima,
maar wil je het strakker, dan kan er later een simpele login (bijv. Supabase
magic link) bij.
