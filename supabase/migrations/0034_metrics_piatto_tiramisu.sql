-- =============================================================================
-- 0034 - Metriche: il Tiramisù al posto del Tiramisù al panettone (dicembre)
--
-- Nelle Ispirazioni di dicembre il "Tiramisù al panettone" diventa il
-- tiramisù classico con i savoiardi (slug `tiramisu`). Il server conta le
-- aperture di "Come si fa" solo per gli slug in metrics.piatti: si aggiunge
-- quello nuovo.
--
-- - Il vecchio slug resta nella tabella: i conteggi già raccolti
--   (piatto_tiramisu-al-panettone) restano leggibili nel cruscotto con il
--   loro nome. L'app non lo invia più.
-- - Idempotente: si può rilanciare senza doppioni.
-- =============================================================================

insert into metrics.piatti (slug, nome) values
  ('tiramisu', 'Tiramisù')

on conflict (slug) do update set nome = excluded.nome;
