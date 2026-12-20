-- =============================================================================
-- 0035 - Catalogo: ingredienti delle nuove ricette di stagione, 16 base nuovi (app 2.7.0)
--
-- Le Ispirazioni da dicembre a giugno passano da 5 a 20 piatti al mese. Per
-- scrivere gli ingredienti con nomi esatti del catalogo servono 16 prodotti
-- che non c'erano: Bigoli e Nero di seppia (bigoli in salsa, seppie in nero),
-- Riso Vialone Nano (risi e bisi), Pizzoccheri e Valtellina Casera,
-- Semolino (gnocchi alla romana), Grano cotto, Canditi e Aroma di fiori
-- d'arancio (pastiera), Carne per brasato, Spalla di maiale, Ravioli,
-- Cetriolini sottaceto, Colla di pesce, Farina di mais, Farina Manitoba.
-- Il catalogo base passa da 621 a 637 prodotti.
--
-- - Solo prodotti base nuovi: categorie, prodotti personalizzati, liste e
--   acquisti non vengono toccati.
-- - Idempotente: si può rilanciare senza doppioni (un prodotto base che esiste
--   già con lo stesso nome non viene modificato).
-- - Niente marchi commerciali. season_months vuoto = tutto l'anno.
-- =============================================================================

insert into public.items (household_id, category_id, name, icon, default_unit, season_months)
select null, c.id, v.name, v.icon, v.unit, v.months::int[]
from (values
  ('carne', 'Carne per brasato', 'Beef', 'kg', '{}'),
  ('carne', 'Spalla di maiale', 'Beef', 'kg', '{}'),
  ('pesce', 'Nero di seppia', 'Fish', 'conf', '{}'),
  ('latticini-uova', 'Valtellina Casera', 'CakeSlice', 'g', '{}'),
  ('dispensa', 'Ravioli', 'Soup', 'conf', '{}'),
  ('dispensa', 'Pizzoccheri', 'Wheat', 'conf', '{}'),
  ('dispensa', 'Bigoli', 'Wheat', 'conf', '{}'),
  ('dispensa', 'Riso Vialone Nano', 'Soup', 'conf', '{}'),
  ('dispensa', 'Semolino', 'Wheat', 'conf', '{}'),
  ('dispensa', 'Farina di mais', 'PaperBag', 'kg', '{}'),
  ('dispensa', 'Farina Manitoba', 'PaperBag', 'kg', '{}'),
  ('dispensa', 'Grano cotto', 'Jar', 'pz', '{}'),
  ('dispensa', 'Cetriolini sottaceto', 'Jar', 'pz', '{}'),
  ('dispensa', 'Colla di pesce', 'Package', 'conf', '{}'),
  ('dispensa', 'Canditi', 'Package', 'conf', '{}'),
  ('dispensa', 'Aroma di fiori d''arancio', 'Package', 'pz', '{}')
) as v(slug, name, icon, unit, months)
join public.categories c on c.slug = v.slug
on conflict (household_id, lower(name)) do nothing;
