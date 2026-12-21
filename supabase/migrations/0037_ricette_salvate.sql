-- =============================================================================
-- Frigolo - 0037: ricette salvate
--
-- Perché: le idee delle Ispirazioni cambiano ogni mese. Chi trova una ricetta
-- che gli piace deve poterla ritrovare anche il mese dopo, su ogni telefono.
--
-- Cosa fa:
--   1. tabella saved_recipes: una riga per (utente, ricetta). La ricetta è lo
--      slug del piatto (es. "tortellini-in-brodo"): il testo della ricetta sta
--      nell'app (src/features/inspiration/mesi.ts), qui c'è solo il segnalibro;
--   2. RLS: ognuno legge, aggiunge e toglie solo le proprie. Nessuno vede le
--      ricette salvate degli altri, nemmeno chi condivide la lista;
--   3. tetto di 300 ricette salvate per utente;
--   4. export_my_data (GDPR, art. 20) include le ricette salvate.
--
-- Cancellazione dell'account: le righe se ne vanno in cascata da auth.users.
-- Idempotente: si può rilanciare.
-- =============================================================================

create table if not exists public.saved_recipes (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipe   text not null
           check (char_length(recipe) between 1 and 80 and recipe ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  saved_at timestamptz not null default now(),
  primary key (user_id, recipe)
);

comment on table public.saved_recipes is
  'Ricette delle Ispirazioni salvate da ciascun utente (slug del piatto). Private.';

alter table public.saved_recipes enable row level security;

revoke all on public.saved_recipes from anon, authenticated;
grant select, insert, delete on public.saved_recipes to authenticated;

drop policy if exists saved_recipes_select on public.saved_recipes;
create policy saved_recipes_select on public.saved_recipes
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists saved_recipes_insert on public.saved_recipes;
create policy saved_recipes_insert on public.saved_recipes
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists saved_recipes_delete on public.saved_recipes;
create policy saved_recipes_delete on public.saved_recipes
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Tetto: 300 ricette salvate per utente (oggi le ricette sono circa 240)
-- -----------------------------------------------------------------------------
create or replace function public.enforce_saved_recipes_quota()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.saved_recipes where user_id = new.user_id) >= 300 then
    raise exception 'Hai già 300 ricette salvate: togline qualcuna.'
      using errcode = 'P0001', hint = 'saved_recipes_quota';
  end if;
  return new;
end;
$$;

revoke execute on function public.enforce_saved_recipes_quota() from public, anon, authenticated;

drop trigger if exists saved_recipes_quota on public.saved_recipes;
create trigger saved_recipes_quota
  before insert on public.saved_recipes
  for each row execute function public.enforce_saved_recipes_quota();

-- -----------------------------------------------------------------------------
-- Esportazione dei dati: la versione di 0022 diventa export_my_data_base e la
-- nuova aggiunge le ricette salvate, senza riscrivere tutto il resto.
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'export_my_data_base'
  ) then
    alter function public.export_my_data() rename to export_my_data_base;
  end if;
end;
$$;

-- export_my_data è security invoker: chi la chiama deve poter eseguire anche
-- la base, che comunque restituisce solo i dati del chiamante
revoke execute on function public.export_my_data_base() from public, anon;
grant execute on function public.export_my_data_base() to authenticated;

create or replace function public.export_my_data()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'Non autenticato.' using errcode = '42501', hint = 'not_authenticated';
  end if;

  return public.export_my_data_base() || jsonb_build_object(
    'ricette_salvate', coalesce((
      select jsonb_agg(jsonb_build_object(
        'ricetta', r.recipe,
        'salvata_il', r.saved_at
      ) order by r.saved_at)
      from public.saved_recipes r
      where r.user_id = v_user
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.export_my_data() from public, anon;
grant execute on function public.export_my_data() to authenticated;
