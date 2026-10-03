# 💬 Nuvo Quotes!

Verzamel de mooiste, domste en beste uitspraken van de vereniging. Iedereen kan
quotes insturen, alles bekijken en upvoten. Elke maand is er een top 5, en de
stats laten zien wie de grootste kletskous is.

**Stack:** Next.js (App Router) op Vercel · Supabase (Postgres) als backend.

## Features

- **Quotes insturen** met spreker, optionele context en je eigen naam.
- **Upvoten**: iedereen één upvote per quote (anoniem, per browser). Nog een keer klikken = upvote intrekken.
- **Top 5 per maand** (`/top`): quotes die in die maand zijn ingestuurd, op aantal upvotes. Lopende maand = live tussenstand, eerdere maanden = eindstand.
- **Sprekers zijn echte personen**: "Jan de Vries", "jan de vriés" en bijnaam "Jantje" tellen allemaal voor dezelfde persoon.
  - Autocomplete bij het invullen, inclusief tikfouten ("jna de vries" → *Bedoel je Jan de Vries?*).
  - Bijnamen toevoegen op de persoonspagina; daarna komen inzendingen met die bijnaam automatisch goed terecht.
- **"Zei het wéér!"**: is een quote al eerder ingestuurd, dan herkent het formulier dat (fuzzy match) en kun je de herhaling meetellen in plaats van een dubbele quote te maken. Ook op elke quote-kaart te klikken.
- **Stats** (`/stats`): per persoon hoe vaak ze iets gezegd hebben (incl. herhalingen), aantal unieke quotes en upvotes, plus awards (Kletskous, Publiekslieveling, Quotemachine, Grammofoonplaat).

## Supabase opzetten

1. Maak een (nieuw) Supabase-project.
2. Voer `supabase/migrations/20261003000000_nuvo_quotes.sql` uit in de SQL editor
   (of `supabase db push` met de Supabase CLI).
3. Pak de **Project URL** en de **publishable/anon key** uit *Project Settings → API*.

Beveiliging: alle tabellen hebben RLS. Bezoekers kunnen alleen lezen; schrijven
gaat uitsluitend via de RPC-functies (`submit_quote`, `toggle_vote`,
`report_repeat`, `add_speaker_alias`), die de invoer valideren. Wie op wat
gestemd heeft is niet uitleesbaar.

### Beheer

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
cp .env.example .env.local   # vul URL en key in
npm install
npm run dev
```

## Deployen op Vercel

1. Importeer deze repo in Vercel (framework wordt automatisch herkend als Next.js).
2. Zet de environment variables `NEXT_PUBLIC_SUPABASE_URL` en `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Deploy. Klaar. 🎉

## Kanttekening

Upvotes zijn anoniem en gekoppeld aan een id in de browser. Wie echt wil
valsspelen kan in een privévenster nog eens stemmen — voor een clubsite prima,
maar wil je het strakker, dan kan er later een simpele login (bijv. Supabase
magic link) bij.
