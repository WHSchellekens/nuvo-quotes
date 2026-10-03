-- Nuvo Quotes: schema, views en RPC-functies.
--
-- Uitgangspunten
-- * Iedereen mag alles lezen (anon role).
-- * Schrijven gaat uitsluitend via SECURITY DEFINER functies, zodat de
--   validatie op één plek zit en niemand rechtstreeks tabellen kan slopen.
-- * "Sprekers" zijn echte entiteiten met aliassen (bijnamen, typo's), zodat
--   "Jan", "jan " en "Jantje" allemaal bij dezelfde persoon tellen.

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- Normaliseert een naam of quote: lowercase, zonder accenten, zonder
-- leestekens en met enkele spaties. Immutable zodat we er op kunnen indexeren.
create or replace function public.nq_normalize(input text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select trim(regexp_replace(
           regexp_replace(
             lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(input, ''))),
             '[^a-z0-9 ]', ' ', 'g'),
           '\s+', ' ', 'g'));
$$;

-- ---------------------------------------------------------------------------
-- Tabellen
-- ---------------------------------------------------------------------------

create table public.speakers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(trim(name)) between 1 and 60),
  normalized  text generated always as (public.nq_normalize(name)) stored,
  created_at  timestamptz not null default now()
);
create unique index speakers_normalized_key on public.speakers (normalized);
create index speakers_normalized_trgm on public.speakers using gin (normalized extensions.gin_trgm_ops);

create table public.speaker_aliases (
  id          uuid primary key default gen_random_uuid(),
  speaker_id  uuid not null references public.speakers (id) on delete cascade,
  alias       text not null check (char_length(trim(alias)) between 1 and 60),
  normalized  text generated always as (public.nq_normalize(alias)) stored,
  created_at  timestamptz not null default now()
);
create unique index speaker_aliases_normalized_key on public.speaker_aliases (normalized);
create index speaker_aliases_speaker_id_idx on public.speaker_aliases (speaker_id);
create index speaker_aliases_normalized_trgm on public.speaker_aliases using gin (normalized extensions.gin_trgm_ops);

create table public.quotes (
  id            uuid primary key default gen_random_uuid(),
  speaker_id    uuid not null references public.speakers (id) on delete cascade,
  body          text not null check (char_length(trim(body)) between 2 and 500),
  normalized    text generated always as (public.nq_normalize(body)) stored,
  context       text check (context is null or char_length(context) <= 200),
  submitted_by  text check (submitted_by is null or char_length(submitted_by) <= 60),
  vote_count    int not null default 0,   -- bijgehouden door trigger
  repeat_count  int not null default 0,   -- bijgehouden door trigger
  created_at    timestamptz not null default now()
);
create index quotes_speaker_id_idx on public.quotes (speaker_id);
create index quotes_created_at_idx on public.quotes (created_at desc);
create index quotes_normalized_trgm on public.quotes using gin (normalized extensions.gin_trgm_ops);

-- Eén upvote per kijker per quote. voter_id is een anoniem id uit de browser.
create table public.quote_votes (
  quote_id    uuid not null references public.quotes (id) on delete cascade,
  voter_id    uuid not null,
  created_at  timestamptz not null default now(),
  primary key (quote_id, voter_id)
);
create index quote_votes_voter_id_idx on public.quote_votes (voter_id);

-- "Zei het wéér!": elke keer dat iemand meldt dat een bestaande quote
-- opnieuw is uitgesproken.
create table public.quote_repeats (
  id           uuid primary key default gen_random_uuid(),
  quote_id     uuid not null references public.quotes (id) on delete cascade,
  reported_by  text check (reported_by is null or char_length(reported_by) <= 60),
  created_at   timestamptz not null default now()
);
create index quote_repeats_quote_id_idx on public.quote_repeats (quote_id);

-- ---------------------------------------------------------------------------
-- Row level security: lezen mag iedereen, schrijven alleen via functies.
-- quote_votes is niet leesbaar (voter ids blijven privé); tellingen komen via views.
-- ---------------------------------------------------------------------------

alter table public.speakers        enable row level security;
alter table public.speaker_aliases enable row level security;
alter table public.quotes          enable row level security;
alter table public.quote_votes     enable row level security;
alter table public.quote_repeats   enable row level security;

create policy "speakers zijn publiek"        on public.speakers        for select to anon, authenticated using (true);
create policy "aliassen zijn publiek"        on public.speaker_aliases for select to anon, authenticated using (true);
create policy "quotes zijn publiek"          on public.quotes          for select to anon, authenticated using (true);
create policy "herhalingen zijn publiek"     on public.quote_repeats   for select to anon, authenticated using (true);

revoke all on public.speakers, public.speaker_aliases, public.quotes, public.quote_votes, public.quote_repeats from anon, authenticated;
grant select on public.speakers, public.speaker_aliases, public.quotes, public.quote_repeats to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Tellers op quotes bijhouden (zodat views geen toegang tot quote_votes nodig hebben)
-- ---------------------------------------------------------------------------

create or replace function public.nq_count_votes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.quotes set vote_count = vote_count + 1 where id = new.quote_id;
  elsif tg_op = 'DELETE' then
    update public.quotes set vote_count = greatest(vote_count - 1, 0) where id = old.quote_id;
  end if;
  return null;
end;
$$;

create or replace function public.nq_count_repeats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.quotes set repeat_count = repeat_count + 1 where id = new.quote_id;
  elsif tg_op = 'DELETE' then
    update public.quotes set repeat_count = greatest(repeat_count - 1, 0) where id = old.quote_id;
  end if;
  return null;
end;
$$;

create trigger quote_votes_count after insert or delete on public.quote_votes
  for each row execute function public.nq_count_votes();
create trigger quote_repeats_count after insert or delete on public.quote_repeats
  for each row execute function public.nq_count_repeats();

revoke execute on function public.nq_count_votes(), public.nq_count_repeats() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Views
-- ---------------------------------------------------------------------------

create or replace view public.quotes_feed
with (security_invoker = true)
as
select
  q.id,
  q.body,
  q.context,
  q.submitted_by,
  q.created_at,
  q.speaker_id,
  s.name                    as speaker_name,
  q.vote_count,
  1 + q.repeat_count        as times_said
from public.quotes q
join public.speakers s on s.id = q.speaker_id;

create or replace view public.speaker_stats
with (security_invoker = true)
as
select
  s.id,
  s.name,
  count(f.id)::int                                         as quote_count,
  coalesce(sum(f.times_said), 0)::int                      as times_said,
  coalesce(sum(f.vote_count), 0)::int                      as total_votes,
  max(f.created_at)                                        as last_quote_at,
  coalesce(
    (select array_agg(a.alias order by a.alias) from public.speaker_aliases a where a.speaker_id = s.id),
    '{}'::text[])                                          as aliases
from public.speakers s
left join public.quotes_feed f on f.speaker_id = s.id
group by s.id, s.name;

revoke all on public.quotes_feed, public.speaker_stats from anon, authenticated;
grant select on public.quotes_feed, public.speaker_stats to anon, authenticated;

-- ---------------------------------------------------------------------------
-- RPC-functies
-- ---------------------------------------------------------------------------

-- Zoekt sprekers op naam of alias, inclusief fuzzy match ("Pietr" -> "Pieter").
create or replace function public.search_speakers(p_query text)
returns table (id uuid, name text, matched_alias text, score real)
language sql
stable
security definer
set search_path = ''
as $$
  with q as (select public.nq_normalize(p_query) as n),
  candidates as (
    select s.id, s.name, null::text as matched_alias,
           greatest(extensions.similarity(s.normalized, q.n),
                    case when s.normalized like q.n || '%' then 0.9 else 0 end,
                    case when s.normalized = q.n then 1 else 0 end)::real as score
    from public.speakers s, q
    where q.n <> ''
    union all
    select s.id, s.name, a.alias,
           greatest(extensions.similarity(a.normalized, q.n),
                    case when a.normalized like q.n || '%' then 0.9 else 0 end,
                    case when a.normalized = q.n then 1 else 0 end)::real
    from public.speaker_aliases a
    join public.speakers s on s.id = a.speaker_id, q
    where q.n <> ''
  )
  select distinct on (c.id) c.id, c.name, c.matched_alias, c.score
  from candidates c
  where c.score >= 0.3
  order by c.id, c.score desc
$$;

-- Vindt bestaande quotes die erg lijken op een nieuwe inzending.
create or replace function public.similar_quotes(p_body text, p_speaker_id uuid default null)
returns table (id uuid, body text, speaker_name text, times_said int, score real)
language sql
stable
security definer
set search_path = ''
as $$
  select f.id, f.body, f.speaker_name, f.times_said,
         extensions.similarity(q.normalized, public.nq_normalize(p_body))::real as score
  from public.quotes q
  join public.quotes_feed f on f.id = q.id
  where char_length(public.nq_normalize(p_body)) >= 4
    and (p_speaker_id is null or q.speaker_id = p_speaker_id)
    and extensions.similarity(q.normalized, public.nq_normalize(p_body)) >= 0.4
  order by score desc
  limit 3
$$;

-- Zoekt een spreker op exacte (genormaliseerde) naam of alias, of maakt hem aan.
create or replace function public.resolve_speaker(p_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_norm text := public.nq_normalize(p_name);
  v_id   uuid;
begin
  if v_norm = '' then
    raise exception 'Naam van de spreker is verplicht';
  end if;

  select id into v_id from public.speakers where normalized = v_norm;
  if v_id is null then
    select speaker_id into v_id from public.speaker_aliases where normalized = v_norm;
  end if;
  if v_id is null then
    insert into public.speakers (name) values (trim(regexp_replace(p_name, '\s+', ' ', 'g')))
    on conflict (normalized) do nothing
    returning id into v_id;
    if v_id is null then
      select id into v_id from public.speakers where normalized = v_norm;
    end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.submit_quote(
  p_body          text,
  p_speaker_name  text,
  p_speaker_id    uuid default null,
  p_context       text default null,
  p_submitted_by  text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_speaker uuid := p_speaker_id;
  v_id      uuid;
begin
  if v_speaker is not null and not exists (select 1 from public.speakers where id = v_speaker) then
    v_speaker := null;
  end if;
  if v_speaker is null then
    v_speaker := public.resolve_speaker(p_speaker_name);
  end if;

  insert into public.quotes (speaker_id, body, context, submitted_by)
  values (
    v_speaker,
    trim(p_body),
    nullif(trim(coalesce(p_context, '')), ''),
    nullif(trim(coalesce(p_submitted_by, '')), '')
  )
  returning id into v_id;
  return v_id;
end;
$$;

-- Zet een upvote aan/uit. Geeft de nieuwe status en het nieuwe totaal terug.
create or replace function public.toggle_vote(p_quote_id uuid, p_voter_id uuid)
returns table (voted boolean, vote_count int)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_voted boolean;
begin
  if p_voter_id is null then
    raise exception 'voter_id ontbreekt';
  end if;

  delete from public.quote_votes where quote_id = p_quote_id and voter_id = p_voter_id;
  if found then
    v_voted := false;
  else
    insert into public.quote_votes (quote_id, voter_id) values (p_quote_id, p_voter_id);
    v_voted := true;
  end if;

  return query
    select v_voted, q.vote_count from public.quotes q where q.id = p_quote_id;
end;
$$;

-- Welke quotes heeft deze kijker al geupvote?
create or replace function public.my_votes(p_voter_id uuid)
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select quote_id from public.quote_votes where voter_id = p_voter_id
$$;

-- "Zei het wéér!" — telt een herhaling op en geeft het nieuwe totaal terug.
create or replace function public.report_repeat(p_quote_id uuid, p_reported_by text default null)
returns int
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.quote_repeats (quote_id, reported_by)
  values (p_quote_id, nullif(trim(coalesce(p_reported_by, '')), ''));
  return (select times_said from public.quotes_feed where id = p_quote_id);
end;
$$;

-- Voegt een bijnaam toe aan een spreker zodat toekomstige inzendingen
-- automatisch bij de juiste persoon terechtkomen.
create or replace function public.add_speaker_alias(p_speaker_id uuid, p_alias text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_norm text := public.nq_normalize(p_alias);
begin
  if v_norm = '' then
    raise exception 'Bijnaam mag niet leeg zijn';
  end if;
  if exists (select 1 from public.speakers where normalized = v_norm and id <> p_speaker_id) then
    raise exception 'Die naam hoort al bij iemand anders';
  end if;
  if exists (select 1 from public.speakers where normalized = v_norm) then
    return; -- is gewoon de eigen naam
  end if;
  insert into public.speaker_aliases (speaker_id, alias)
  values (p_speaker_id, trim(p_alias))
  on conflict (normalized) do nothing;
  if not found and exists (
    select 1 from public.speaker_aliases where normalized = v_norm and speaker_id <> p_speaker_id
  ) then
    raise exception 'Die bijnaam hoort al bij iemand anders';
  end if;
end;
$$;

-- Top 5 van een maand (Europe/Amsterdam): quotes die in die maand zijn
-- ingestuurd, gerangschikt op upvotes.
create or replace function public.monthly_top(p_month date)
returns setof public.quotes_feed
language sql
stable
security definer
set search_path = ''
as $$
  select f.*
  from public.quotes_feed f
  where f.created_at >= (date_trunc('month', p_month)::timestamp at time zone 'Europe/Amsterdam')
    and f.created_at <  ((date_trunc('month', p_month) + interval '1 month')::timestamp at time zone 'Europe/Amsterdam')
  order by f.vote_count desc, f.times_said desc, f.created_at asc
  limit 5
$$;

-- Alleen voor beheerders (via SQL editor / service role): twee sprekers die
-- dezelfde persoon blijken te zijn samenvoegen. De oude naam wordt een alias.
create or replace function public.merge_speakers(p_from uuid, p_into uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old_name text;
begin
  if p_from = p_into then
    return;
  end if;
  select name into v_old_name from public.speakers where id = p_from;
  if v_old_name is null then
    raise exception 'Spreker % bestaat niet', p_from;
  end if;
  update public.quotes set speaker_id = p_into where speaker_id = p_from;
  update public.speaker_aliases set speaker_id = p_into where speaker_id = p_from;
  delete from public.speakers where id = p_from;
  insert into public.speaker_aliases (speaker_id, alias) values (p_into, v_old_name)
  on conflict (normalized) do nothing;
end;
$$;

-- Rechten: functies zijn standaard uitvoerbaar door public; dat beperken we.
revoke execute on function
  public.nq_normalize(text),
  public.search_speakers(text),
  public.similar_quotes(text, uuid),
  public.resolve_speaker(text),
  public.submit_quote(text, text, uuid, text, text),
  public.toggle_vote(uuid, uuid),
  public.my_votes(uuid),
  public.report_repeat(uuid, text),
  public.add_speaker_alias(uuid, text),
  public.monthly_top(date),
  public.merge_speakers(uuid, uuid)
from public, anon, authenticated;

grant execute on function
  public.nq_normalize(text),
  public.search_speakers(text),
  public.similar_quotes(text, uuid),
  public.submit_quote(text, text, uuid, text, text),
  public.toggle_vote(uuid, uuid),
  public.my_votes(uuid),
  public.report_repeat(uuid, text),
  public.add_speaker_alias(uuid, text),
  public.monthly_top(date)
to anon, authenticated;
