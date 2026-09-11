import { describe, expect, it } from 'vitest'
import { calculate, depositForTarget, futureValue, monthsForTarget, rateForTarget } from './finance'

describe('motor financeiro', () => {
  it('calcula depósitos no início do mês', () => {
    expect(futureValue(8, 1.2, 150)).toBeCloseTo(1266.65, 1)
  })

  it('trata taxa zero sem divisão por zero', () => {
    expect(futureValue(12, 0, 100)).toBe(1200)
  })

  it('inverte o valor do depósito', () => {
    const target = futureValue(8, 0.85, 150)
    expect(depositForTarget(8, 0.85, target)).toBeCloseTo(150, 8)
  })

  it('inverte o número de meses', () => {
    expect(monthsForTarget(futureValue(9, 1, 50), 1, 50)).toBeCloseTo(9, 8)
  })

  it('inverte a taxa pela aproximação', () => {
    expect(rateForTarget(8, futureValue(8, 1.2, 150), 150)).toBeCloseTo(1.2, 5)
  })

  it('produz resumo consistente', () => {
    const result = calculate('future', { months: 8, rate: 1.2, deposit: 150, target: 0 })
    expect(result.totalDeposited).toBe(1200)
    expect(result.interestEarned).toBeCloseTo(result.futureValue - 1200)
  })
})
