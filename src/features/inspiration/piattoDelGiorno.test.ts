import { describe, expect, it } from 'vitest'
import { illustrazioneDelPiatto } from './illustrazioni'
import { MESI } from './mesi'
import { piattoDelGiorno } from './piattoDelGiorno'

describe('piatto del giorno', () => {
  it('cambia ogni giorno e ricomincia finiti i piatti del mese', () => {
    const piatti = MESI[11]?.piatti ?? []
    expect(piattoDelGiorno(new Date(2026, 11, 1))?.nome).toBe(piatti[0]?.nome)
    expect(piattoDelGiorno(new Date(2026, 11, 2))?.nome).toBe(piatti[1]?.nome)
    expect(piattoDelGiorno(new Date(2026, 11, 21))?.nome).toBe(piatti[0]?.nome)
    expect(piattoDelGiorno(new Date(2026, 11, 1))?.altri).toBe(piatti.length - 1)
  })

  it("ogni giorno dell'anno ha un piatto con l'illustrazione", () => {
    for (let giorno = 1; giorno <= 365; giorno += 1) {
      const piatto = piattoDelGiorno(new Date(2027, 0, giorno))
      expect(piatto && illustrazioneDelPiatto(piatto.nome), String(giorno)).toBeTruthy()
    }
  })
})
