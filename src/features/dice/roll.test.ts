import { describe, expect, it } from 'vitest'
import { rollDice } from './roll'
describe('rollDice', () => {
  it('evaluates a modifier', () =>
    expect(rollDice('2d6+3', () => 0).total).toBe(5))
  it('rejects invalid input', () =>
    expect(() => rollDice('alert(1)')).toThrow())
})
