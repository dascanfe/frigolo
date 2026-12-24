import { MESI } from './mesi'

/** Il piatto da proporre oggi: uno al giorno, a rotazione tra quelli del mese */
export function piattoDelGiorno(oggi: Date) {
  const mese = MESI[oggi.getMonth()]
  const piatto = mese?.piatti[(oggi.getDate() - 1) % mese.piatti.length]
  if (!mese || !piatto) return null
  return { nome: piatto.nome, altri: mese.piatti.length - 1, mese: mese.nome.toLowerCase() }
}
