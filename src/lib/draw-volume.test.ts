import { describe, it, expect } from 'vitest'
import { computeDrawVolume, formatMl, formatUnits } from './draw-volume'

describe('computeDrawVolume', () => {
  it('matches Zepbound vials: every labelled dose is 0.5 mL / 50 units', () => {
    const vials: Array<[number, number]> = [[2.5, 5], [5, 10], [7.5, 15], [10, 20], [12.5, 25], [15, 30]]
    for (const [mg, strength] of vials) {
      const d = computeDrawVolume(mg, strength)!
      expect(d.ml).toBeCloseTo(0.5, 10)
      expect(d.units).toBeCloseTo(50, 10)
    }
  })

  it('computes partial draws', () => {
    const d = computeDrawVolume(2.5, 10)!
    expect(d.ml).toBeCloseTo(0.25, 10)
    expect(d.units).toBeCloseTo(25, 10)

    const e = computeDrawVolume(7.8, 20)!
    expect(e.ml).toBeCloseTo(0.39, 10)
    expect(e.units).toBeCloseTo(39, 10)
  })

  it('handles non-terminating volumes', () => {
    const d = computeDrawVolume(2.5, 30)!
    expect(formatMl(d.ml)).toBe('0.083')
    expect(formatUnits(d.units)).toBe('8.3')
  })

  it('returns null without a usable dose or strength', () => {
    expect(computeDrawVolume(5, undefined)).toBeNull()
    expect(computeDrawVolume(5, 0)).toBeNull()
    expect(computeDrawVolume(5, -10)).toBeNull()
    expect(computeDrawVolume(0, 10)).toBeNull()
    expect(computeDrawVolume(NaN, 10)).toBeNull()
    expect(computeDrawVolume(5, NaN)).toBeNull()
  })

  it('formats without trailing zeros', () => {
    expect(formatUnits(50)).toBe('50')
    expect(formatMl(0.5)).toBe('0.5')
    expect(formatMl(1.25)).toBe('1.25')
  })
})
