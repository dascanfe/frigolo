import { MESI } from './mesi'

/** Piatti che restano nelle Ispirazioni ma non si propongono nel banner della lista */
const FUORI_DAL_BANNER: ReadonlySet<string> = new Set(['Insalata di rinforzo'])

/** Il piatto da proporre oggi: uno al giorno, a rotazione tra quelli del mese */
export function piattoDelGiorno(oggi: Date) {
  const mese = MESI[oggi.getMonth()]
  if (!mese) return null
  const proposti = mese.piatti.filter((p) => !FUORI_DAL_BANNER.has(p.nome))
  const piatto = proposti[(oggi.getDate() - 1) % proposti.length]
  if (!piatto) return null
  return { nome: piatto.nome, altri: mese.piatti.length - 1, mese: mese.nome.toLowerCase() }
}
