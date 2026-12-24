import { beforeEach, describe, expect, it } from 'vitest'
import {
  armShareNudge,
  armTripShareNudge,
  closeShareNudges,
  dismissShareNudge,
  getShareNudge,
} from './shareNudge'

const store = new Map<string, string>()
Object.assign(globalThis, {
  window: {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    },
  },
})

describe('invito a condividere', () => {
  beforeEach(() => store.clear())

  it('torna una volta dopo la spesa, anche se il primo era stato chiuso', () => {
    armShareNudge()
    expect(getShareNudge()).toBe('first')
    dismissShareNudge()
    expect(getShareNudge()).toBeNull()

    armTripShareNudge()
    expect(getShareNudge()).toBe('trip')
    dismissShareNudge()
    armTripShareNudge()
    armShareNudge()
    expect(getShareNudge()).toBeNull()
  })

  it('chiudere il primo non consuma quello dopo la spesa', () => {
    armShareNudge()
    dismissShareNudge()
    armTripShareNudge()
    expect(getShareNudge()).toBe('trip')
  })

  it('se qualcuno entra nella lista non compare più', () => {
    armShareNudge()
    closeShareNudges()
    armTripShareNudge()
    expect(getShareNudge()).toBeNull()
  })
})
