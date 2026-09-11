export type Mode = 'future' | 'months' | 'rate' | 'deposit'

export type Inputs = {
  months: number
  rate: number
  deposit: number
  target: number
}

export type Calculation = Inputs & {
  futureValue: number
  totalDeposited: number
  interestEarned: number
  exactMonths: number
  monthlyRate: number
}

const EPSILON = 1e-10

/** Future value for deposits made at the beginning of each month. */
export function futureValue(months: number, monthlyRatePercent: number, deposit: number): number {
  const n = Math.max(0, months)
  const rate = monthlyRatePercent / 100
  if (Math.abs(rate) < EPSILON) return n * deposit
  return deposit * (1 + rate) * (Math.pow(1 + rate, n) - 1) / rate
}

export function depositForTarget(months: number, monthlyRatePercent: number, target: number): number {
  const factor = futureValue(months, monthlyRatePercent, 1)
  return factor === 0 ? 0 : target / factor
}

export function monthsForTarget(target: number, monthlyRatePercent: number, deposit: number): number {
  if (deposit <= 0 || target <= 0) return 0
  const rate = monthlyRatePercent / 100
  if (Math.abs(rate) < EPSILON) return target / deposit
  const argument = 1 + target * rate / (deposit * (1 + rate))
  if (argument <= 0 || 1 + rate <= 0) return 0
  return Math.log(argument) / Math.log1p(rate)
}

/** Solves the monthly rate with bisection; the result is expressed in percent. */
export function rateForTarget(months: number, target: number, deposit: number): number {
  if (months <= 0 || deposit <= 0 || target <= 0) return 0
  const valueAt = (ratePercent: number) => futureValue(months, ratePercent, deposit) - target
  let low = -99.9999
  let high = 1000
  let lowValue = valueAt(low)
  let highValue = valueAt(high)
  if (Math.abs(lowValue) < 1e-7) return low
  if (Math.abs(highValue) < 1e-7) return high
  if (lowValue * highValue > 0) {
    // A negative target relative to the deposit stream is outside the useful range.
    return 0
  }
  for (let i = 0; i < 160; i += 1) {
    const middle = (low + high) / 2
    const middleValue = valueAt(middle)
    if (Math.abs(middleValue) < 1e-8) return middle
    if (lowValue * middleValue <= 0) {
      high = middle
      highValue = middleValue
    } else {
      low = middle
      lowValue = middleValue
    }
  }
  return (low + high) / 2
}

export function calculate(mode: Mode, inputs: Inputs): Calculation {
  const values = { ...inputs }
  if (mode === 'months') values.months = monthsForTarget(values.target, values.rate, values.deposit)
  if (mode === 'deposit') values.deposit = depositForTarget(values.months, values.rate, values.target)
  if (mode === 'rate') values.rate = rateForTarget(values.months, values.target, values.deposit)
  const result = futureValue(values.months, values.rate, values.deposit)
  return {
    ...values,
    futureValue: result,
    totalDeposited: values.months * values.deposit,
    interestEarned: result - values.months * values.deposit,
    exactMonths: values.months,
    monthlyRate: values.rate,
  }
}

export function formatBRL(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency', currency: 'BRL', maximumFractionDigits: 2, ...options,
  }).format(Number.isFinite(value) ? value : 0)
}

export function parseNumber(value: string): number {
  const cleaned = value.trim().replace(/R\$\s?/gi, '').replace(/\s/g, '')
  const lastComma = cleaned.lastIndexOf(',')
  const lastDot = cleaned.lastIndexOf('.')
  let normalized = cleaned

  if (lastComma >= 0 && lastDot >= 0) {
    const decimalSeparator = lastComma > lastDot ? ',' : '.'
    const thousandsSeparator = decimalSeparator === ',' ? /\./g : /,/g
    normalized = cleaned.replace(thousandsSeparator, '').replace(decimalSeparator, '.')
  } else if (lastComma >= 0) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.')
  } else if ((cleaned.match(/\./g) ?? []).length > 1) {
    normalized = cleaned.replace(/\./g, '')
  }

  const parsed = Number(normalized.replace(/[^\d.-]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatNumber(value: number, digits = 2): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(value)
}
