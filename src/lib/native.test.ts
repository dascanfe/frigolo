import { describe, expect, it } from 'vitest'
import { appPathFromUrl, isNativeApp, publicOrigin } from './native'

describe('appPathFromUrl', () => {
  it('apre i link delle email con la query', () => {
    expect(
      appPathFromUrl('https://frigolo.dascanfe.com/auth/confirm?token_hash=abc&type=recovery'),
    ).toBe('/auth/confirm?token_hash=abc&type=recovery')
  })

  it('apre i link di invito', () => {
    expect(appPathFromUrl('https://frigolo.dascanfe.com/invito/AbCdEf123')).toBe(
      '/invito/AbCdEf123',
    )
  })

  it('ignora altri domini e altri percorsi', () => {
    expect(appPathFromUrl('https://example.com/invito/AbCdEf123')).toBeNull()
    expect(appPathFromUrl('http://frigolo.dascanfe.com/invito/AbCdEf123')).toBeNull()
    expect(appPathFromUrl('https://frigolo.dascanfe.com/')).toBeNull()
    expect(appPathFromUrl('https://frigolo.dascanfe.com/impostazioni')).toBeNull()
    expect(appPathFromUrl('https://frigolo.dascanfe.com/invito/a/b')).toBeNull()
    expect(appPathFromUrl('non è un url')).toBeNull()
  })
})

describe("fuori dall'app nativa", () => {
  it("non è nativa e usa l'origine della pagina", () => {
    Object.assign(globalThis, { window: { location: { origin: 'http://localhost:5173' } } })
    expect(isNativeApp()).toBe(false)
    expect(publicOrigin()).toBe('http://localhost:5173')
  })
})
