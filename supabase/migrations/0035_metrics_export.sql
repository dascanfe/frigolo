-- =============================================================================
-- Frigolo - 0035: metriche per il cruscotto unico delle statistiche
--
-- Perché: tutte le analitiche di Daniele (portfolio, Frigolo, My Schei,
-- Tienilo...) stanno in una pagina sola, con un solo accesso: quello del
-- progetto delle statistiche di dascanfe.com. Ogni ora quel progetto chiama
-- metrics_export(segreto) e conserva la risposta, con lo stesso formato per
-- tutte le app. Da qui esce:
--   - i cinque periodi (oggi, 7 giorni, 30 giorni, anno in corso, dal lancio
--     del 18 ottobre 2026) delle metriche principali, solo conteggi;
--   - gli errori degli ultimi 30 giorni (messaggi già ripuliti);
--   - lo spazio occupato;
--   - l'elenco degli account con email e date, visibile solo a Daniele nel
--     cruscotto. Nessuna email sta in questo file.
-- Gli account in metrics.excluded (Daniele) non entrano da nessuna parte.
--
-- L'invio orario della 0025 (metrics.push_snapshot verso frigolo_app_ingest)
-- resta com'è: lo usa ancora il cruscotto di Frigolo di oggi.
--
-- Autenticazione: un segreto casuale di 256 bit, salvato in chiaro solo nel
-- Vault del progetto delle statistiche e qui solo come hash SHA-256
-- (metrics.export_chiave, una riga, si imposta a mano: vedi in fondo).
-- Senza quella riga la funzione risponde sempre "non autorizzato".
--
-- Solo additiva. Idempotente.
-- =============================================================================

create table if not exists metrics.export_chiave (
  id    int primary key default 1,
  hash  text not null check (hash ~ '^[0-9a-f]{64}$'),
  constraint export_chiave_una_riga check (id = 1)
);
alter table metrics.export_chiave enable row level security;
revoke all on metrics.export_chiave from public, anon, authenticated;

comment on table metrics.export_chiave is
  'Hash SHA-256 del segreto con cui il progetto delle statistiche ritira le metriche. Si imposta a mano.';

-- -----------------------------------------------------------------------------
-- Il calcolo, senza controllo d'accesso: solo per metrics_export
-- -----------------------------------------------------------------------------
create or replace function metrics.export_data()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_oggi    date := metrics.today();
  v_lancio  date := date '2026-10-18';
  v_periodi jsonb;
begin
  select jsonb_object_agg(p.chiave, jsonb_build_object(
    'da', p.da,
    'a',  p.a,
    'v',  jsonb_build_object(
      'registrazioni', (select coalesce(sum(n), 0) from metrics.daily_counts
                         where metric = 'signups' and day between p.da and p.a),
      'attive',        (select count(distinct user_id) from metrics.active_days
                         where day between p.da and p.a),
      'sessioni',      (select coalesce(sum(n), 0) from metrics.session_counts
                         where day between p.da and p.a),
      'durata_media',  (select case when sum(n) > 0 then round(sum(secondi)::numeric / sum(n)) end
                          from metrics.session_counts where day between p.da and p.a),
      'prodotti',      (select coalesce(sum(n), 0) from metrics.daily_counts
                         where metric = 'items_added' and day between p.da and p.a),
      'spese',         (select coalesce(sum(n), 0) from metrics.daily_counts
                         where metric in ('trips_manual', 'trips_auto') and day between p.da and p.a),
      'liste',         (select coalesce(sum(n), 0) from metrics.daily_counts
                         where metric = 'lists_created' and day between p.da and p.a),
      'inviti',        (select coalesce(sum(n), 0) from metrics.daily_counts
                         where metric = 'invites_used' and day between p.da and p.a),
      'errori',        (select coalesce(sum(n), 0) from metrics.error_counts
                         where day between p.da and p.a)
    )
  ))
  into v_periodi
  from (values
    ('oggi',   v_oggi,                            v_oggi),
    ('7',      v_oggi - 6,                        v_oggi),
    ('30',     v_oggi - 29,                       v_oggi),
    ('anno',   date_trunc('year', v_oggi)::date,  v_oggi),
    ('lancio', v_lancio,                          v_oggi)
  ) as p(chiave, da, a);

  return jsonb_build_object(
    'versione', 1,
    'app',      'frigolo',
    'generato', now(),
    'lancio',   v_lancio,
    'metriche', jsonb_build_array(
      jsonb_build_object('k', 'registrazioni', 'nome', 'Registrazioni', 'info', 'Account creati nel periodo (restano contati anche se poi chiusi).'),
      jsonb_build_object('k', 'attive', 'nome', 'Persone attive', 'info', 'Persone che hanno aggiunto, spuntato o tolto un prodotto, chiuso una spesa o modificato una lista. I giorni attivi si tengono 180 giorni: oltre, il conto è per difetto.'),
      jsonb_build_object('k', 'sessioni', 'nome', 'Sessioni', 'info', 'Aperture dell''app con l''accesso fatto, chiuse dopo 30 secondi nascosta.'),
      jsonb_build_object('k', 'durata_media', 'nome', 'Durata media', 'formato', 'secondi', 'info', 'Media della durata delle sessioni.'),
      jsonb_build_object('k', 'prodotti', 'nome', 'Prodotti aggiunti', 'info', 'Prodotti messi in lista, in tutte le liste.'),
      jsonb_build_object('k', 'spese', 'nome', 'Spese completate', 'info', 'Spese chiuse a mano e salvate in automatico la notte.'),
      jsonb_build_object('k', 'liste', 'nome', 'Liste create', 'info', 'Liste nuove.'),
      jsonb_build_object('k', 'inviti', 'nome', 'Inviti usati', 'info', 'Ingressi in una lista dove c''era già un''altra persona.'),
      jsonb_build_object('k', 'errori', 'nome', 'Errori', 'info', 'Errori registrati dall''app. Il dettaglio è nel pannello Errori.')
    ),
    'stato', jsonb_build_array(
      jsonb_build_object('k', 'iscritti', 'nome', 'Iscritti', 'v',
        (select count(*) from public.profiles p
          where not exists (select 1 from metrics.excluded e where e.user_id = p.id))),
      jsonb_build_object('k', 'liste', 'nome', 'Liste', 'v', (select count(*) from public.households)),
      jsonb_build_object('k', 'liste_condivise', 'nome', 'Liste con 2+ persone', 'v',
        (select count(*) from (
           select household_id from public.household_members group by household_id having count(*) >= 2) x)),
      jsonb_build_object('k', 'attive_oggi', 'nome', 'Attive oggi', 'v',
        (select count(*) from metrics.active_days where day = v_oggi)),
      jsonb_build_object('k', 'attive_7', 'nome', 'Attive in 7 giorni', 'v',
        (select count(distinct user_id) from metrics.active_days where day > v_oggi - 7)),
      jsonb_build_object('k', 'attive_30', 'nome', 'Attive in 30 giorni', 'v',
        (select count(distinct user_id) from metrics.active_days where day > v_oggi - 30))
    ),
    'periodi', v_periodi,
    'errori', coalesce((
      select jsonb_agg(x order by x.n desc) from (
        select tipo, messaggio, max(versione) as versione, max(pagina) as pagina,
               sum(n) as n,
               coalesce(sum(n) filter (where day > v_oggi - 7), 0) as n_7,
               coalesce(sum(n) filter (where day = v_oggi), 0) as n_oggi,
               max(day) as ultimo
        from metrics.error_counts
        where day > v_oggi - 30
        group by tipo, messaggio
        order by sum(n) desc
        limit 30
      ) x), '[]'::jsonb),
    -- lavori programmati andati male negli ultimi 7 giorni (pg_cron)
    'lavori', coalesce((
      select jsonb_agg(x order by x.ultimo desc) from (
        select j.jobname as nome, count(*) as falliti, max(d.start_time) as ultimo,
               (array_agg(left(d.return_message, 200) order by d.start_time desc))[1] as messaggio
        from cron.job_run_details d
        join cron.job j on j.jobid = d.jobid
        where d.status = 'failed' and d.start_time > now() - interval '7 days'
        group by j.jobname
      ) x), '[]'::jsonb),
    'spazio', jsonb_build_object(
      'db_byte',     pg_database_size(current_database()),
      'db_limite',   500 * 1024 * 1024,
      'file_byte',   (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) from storage.objects o),
      'file_limite', 1024 * 1024 * 1024
    ),
    'iscritti', coalesce((
      select jsonb_agg(jsonb_build_object(
               'email',          u.email,
               'iscritto',       u.created_at,
               'ultimo_accesso', u.last_sign_in_at,
               'nota',           case
                                   when u.email_confirmed_at is null then 'email da confermare'
                                   when p.id is null then 'senza profilo'
                                   when p.completed_at is null then 'profilo da completare'
                                 end
             ) order by u.created_at)
      from auth.users u
      left join public.profiles p on p.id = u.id
      where not exists (select 1 from metrics.excluded e where e.user_id = u.id)
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function metrics.export_data() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- La porta per il progetto delle statistiche: risponde solo con il segreto
-- -----------------------------------------------------------------------------
create or replace function public.metrics_export(p_segreto text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_segreto is null
     or char_length(p_segreto) > 200
     or not exists (
       select 1 from metrics.export_chiave
       where hash = encode(sha256(convert_to(p_segreto, 'UTF8')), 'hex')
     ) then
    raise exception 'Non autorizzato.' using errcode = '42501';
  end if;
  return metrics.export_data();
end;
$$;

revoke execute on function public.metrics_export(text) from public;
grant execute on function public.metrics_export(text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Dopo la migration, una volta sola e fuori dal repo: l'hash del segreto
-- (il segreto in chiaro va solo nel Vault del progetto delle statistiche)
--   insert into metrics.export_chiave (id, hash) values (1, '<sha256 esadecimale>')
--   on conflict (id) do update set hash = excluded.hash;
-- -----------------------------------------------------------------------------
