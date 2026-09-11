import { describe, expect, it } from 'vitest'
import { calculate, depositForTarget, futureValue, monthsForTarget, parseNumber, rateForTarget } from './finance'

describe('motor financeiro', () => {
  it('reproduz o exemplo oficial de valor final', () => {
    expect(futureValue(8, 1.2, 150)).toBeCloseTo(1266.65, 2)
  })

  it('trata taxa zero sem divisão por zero', () => {
    expect(futureValue(12, 0, 100)).toBe(1200)
  })

  it('reproduz o exemplo oficial de depósito regular', () => {
    expect(depositForTarget(6, 0.85, 8500)).toBeCloseTo(1375.17, 2)
  })

  it('reproduz o exemplo oficial de número de meses', () => {
    expect(monthsForTarget(364.5, 1, 50)).toBeCloseTo(7, 0)
  })

  it('reproduz o exemplo oficial de taxa mensal', () => {
    expect(rateForTarget(9, 946.3, 100)).toBeCloseTo(1.00166, 5)
  })

  it('produz resumo consistente', () => {
    const result = calculate('future', { months: 8, rate: 1.2, deposit: 150, target: 0 })
    expect(result.totalDeposited).toBe(1200)
    expect(result.interestEarned).toBeCloseTo(result.futureValue - 1200)
  })

  it('interpreta números brasileiros e decimais simples', () => {
    expect(parseNumber('R$ 1.234,56')).toBe(1234.56)
    expect(parseNumber('1234.56')).toBe(1234.56)
    expect(parseNumber('1,2')).toBe(1.2)
  })
})
