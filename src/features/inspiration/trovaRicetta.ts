import { slugPiatto } from './illustrazioni'
import { MESI } from './mesi'
import type { MeseIspirazioni, Piatto } from './mesi'

export interface RicettaTrovata {
  slug: string
  piatto: Piatto
  mese: MeseIspirazioni
}

/** Tutte le ricette delle Ispirazioni per slug (se un piatto torna in più mesi vince il primo) */
const PER_SLUG: ReadonlyMap<string, RicettaTrovata> = (() => {
  const map = new Map<string, RicettaTrovata>()
  for (const mese of MESI) {
    for (const piatto of mese.piatti) {
      const slug = slugPiatto(piatto.nome)
      if (!map.has(slug)) map.set(slug, { slug, piatto, mese })
    }
  }
  return map
})()

/** La ricetta di uno slug salvato, o null se il piatto non c'è più nell'app */
export function trovaRicetta(slug: string): RicettaTrovata | null {
  return PER_SLUG.get(slug) ?? null
}

/** Id della scheda di una ricetta salvata, a cui portano i link dalle Impostazioni */
export function idRicettaSalvata(slug: string) {
  return `ricetta-${slug}`
}
