import { describe, expect, it } from 'vitest'
import { slugPiatto } from './illustrazioni'
import { MESI } from './mesi'
import { trovaRicetta } from './trovaRicetta'

/** Stesso controllo della colonna saved_recipes.recipe (migration 0037) */
const SLUG_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/

describe('ricette salvate', () => {
  const piatti = MESI.flatMap((mese) => mese.piatti.map((piatto) => ({ mese, piatto })))

  it('ogni piatto ha uno slug accettato dal database', () => {
    for (const { piatto } of piatti) {
      const slug = slugPiatto(piatto.nome)
      expect(slug, piatto.nome).toMatch(SLUG_VALIDO)
      expect(slug.length, piatto.nome).toBeLessThanOrEqual(80)
    }
  })

  it('ritrova ogni piatto dal suo slug', () => {
    for (const { piatto } of piatti) {
      expect(trovaRicetta(slugPiatto(piatto.nome))?.piatto.nome).toBe(piatto.nome)
    }
  })

  it('due piatti diversi non hanno lo stesso slug', () => {
    const perSlug = new Map<string, string>()
    for (const { piatto } of piatti) {
      const slug = slugPiatto(piatto.nome)
      const altro = perSlug.get(slug)
      if (altro) expect(altro).toBe(piatto.nome)
      perSlug.set(slug, piatto.nome)
    }
  })

  it('uno slug sconosciuto (piatto tolto dall’app) non rompe niente', () => {
    expect(trovaRicetta('piatto-che-non-esiste')).toBeNull()
  })
})
