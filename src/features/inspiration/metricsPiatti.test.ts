import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { slugPiatto } from './illustrazioni'
import { MESI } from './mesi'

/**
 * Il server conta un piatto aperto con "Come si fa" solo se il suo slug è
 * in metrics.piatti, riempita dalle migration (0033 e successive): se si
 * aggiunge o si rinomina un piatto, serve una migration nuova che lo inserisca.
 */
const CARTELLA = new URL('../../../supabase/migrations/', import.meta.url)

/** Piatti tolti dall'app: restano nel server per leggere i conteggi già raccolti */
const RITIRATI = new Set(['tiramisu-al-panettone'])

function slugNelServer(): Set<string> {
  const slug = new Set<string>()
  for (const file of readdirSync(CARTELLA)
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    const sql = readFileSync(new URL(file, CARTELLA), 'utf8')
    for (const parte of sql.split('insert into metrics.piatti').slice(1)) {
      const blocco = parte.split('on conflict')[0] ?? ''
      for (const m of blocco.matchAll(/\('([a-z0-9-]+)', '/g)) if (m[1]) slug.add(m[1])
    }
  }
  return slug
}

describe('piatti contati dalle metriche', () => {
  it('ogni piatto delle Ispirazioni è nel server', () => {
    const nelServer = slugNelServer()
    for (const m of MESI)
      for (const p of m.piatti) {
        const slug = slugPiatto(p.nome)
        expect(nelServer.has(slug), `manca una migration per ${slug}`).toBe(true)
      }
  })

  it('nel server ci sono solo piatti dell app o ritirati', () => {
    const nellApp = new Set(MESI.flatMap((m) => m.piatti.map((p) => slugPiatto(p.nome))))
    for (const slug of slugNelServer())
      expect(nellApp.has(slug) || RITIRATI.has(slug), `slug sconosciuto: ${slug}`).toBe(true)
  })
})
