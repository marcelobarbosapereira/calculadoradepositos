import { useState } from 'react'
import type { FormEvent } from 'react'
import { calculate, formatNumber, parseNumber, type Inputs, type Mode } from './lib/finance'

type InputKey = keyof Inputs
type FormValues = Record<InputKey, string>

type ModeOption = {
  id: Mode
  label: string
  resultKey: InputKey
}

const MODES: ModeOption[] = [
  { id: 'future', label: 'Valor final', resultKey: 'target' },
  { id: 'months', label: 'Nº de meses', resultKey: 'months' },
  { id: 'rate', label: 'Taxa mensal', resultKey: 'rate' },
  { id: 'deposit', label: 'Depósito regular', resultKey: 'deposit' },
]

const INITIAL_VALUES: FormValues = {
  months: '12',
  rate: '0,8',
  deposit: '300',
  target: '',
}

const EMPTY_VALUES: FormValues = {
  months: '',
  rate: '',
  deposit: '',
  target: '',
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
}

function RefreshIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.7-4L3 10m0-5v5h5M4 13a8 8 0 0 0 14.7 4L21 14m0 5v-5h-5" /></svg>
}

function InfoIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
}

type FieldProps = {
  label: string
  hint: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
  prefix?: string
  suffix?: string
  inputMode?: 'decimal' | 'numeric'
}

function Field({ label, hint, value, onChange, disabled, prefix, suffix, inputMode = 'decimal' }: FieldProps) {
  return (
    <label className={`field${disabled ? ' result-field' : ''}`}>
      <span className="field-head">
        <span className="field-label">{label}</span>
        <span className="field-hint">{hint}</span>
      </span>
      <span className="input-row">
        {prefix ? <span className="affix">{prefix}</span> : null}
        <input
          aria-label={label}
          disabled={disabled}
          inputMode={inputMode}
          onChange={(event) => onChange(event.target.value)}
          placeholder={disabled ? 'Será calculado' : '0'}
          value={value}
        />
        {suffix ? <span className="affix suffix">{suffix}</span> : null}
      </span>
    </label>
  )
}

function formatResult(mode: Mode, result: ReturnType<typeof calculate>) {
  if (mode === 'months') return formatNumber(result.months, 0)
  if (mode === 'rate') return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 6, maximumFractionDigits: 6 }).format(result.rate)
  const value = mode === 'deposit' ? result.deposit : result.futureValue
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}

function App() {
  const [mode, setMode] = useState<Mode>('future')
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [error, setError] = useState('')
  const activeMode = MODES.find((option) => option.id === mode) ?? MODES[0]

  const updateValue = (key: InputKey, value: string) => {
    setError('')
    setValues((current) => ({ ...current, [key]: value }))
  }

  const selectMode = (nextMode: Mode) => {
    const next = MODES.find((option) => option.id === nextMode) ?? MODES[0]
    setMode(nextMode)
    setError('')
    setValues((current) => ({ ...current, [next.resultKey]: '' }))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const requiredKeys = (Object.keys(values) as InputKey[]).filter((key) => key !== activeMode.resultKey)
    if (requiredKeys.some((key) => values[key].trim() === '')) {
      setError('Preencha os três campos para calcular.')
      return
    }

    const inputs: Inputs = {
      months: parseNumber(values.months),
      rate: parseNumber(values.rate),
      deposit: parseNumber(values.deposit),
      target: parseNumber(values.target),
    }

    if (activeMode.resultKey !== 'months' && inputs.months <= 0) {
      setError('O número de meses deve ser maior que zero.')
      return
    }
    if (activeMode.resultKey !== 'rate' && inputs.rate <= -100) {
      setError('A taxa mensal deve ser maior que -100%.')
      return
    }
    if (activeMode.resultKey !== 'deposit' && inputs.deposit <= 0) {
      setError('O depósito regular deve ser maior que zero.')
      return
    }
    if (activeMode.resultKey !== 'target' && inputs.target <= 0) {
      setError('O objetivo financeiro deve ser maior que zero.')
      return
    }

    const result = calculate(mode, inputs)
    const output = formatResult(mode, result)
    if (!Number.isFinite(parseNumber(output))) {
      setError('Não foi possível calcular com esses valores.')
      return
    }

    setValues((current) => ({ ...current, [activeMode.resultKey]: output }))
  }

  const clear = () => {
    setValues(EMPTY_VALUES)
    setError('')
  }

  return (
    <main className="page">
      <section className="calculator" aria-labelledby="calculator-title">
        <header className="calculator-header">
          <span className="kicker">Simulação</span>
          <h1 id="calculator-title">Aplicação com depósitos regulares</h1>
        </header>

        <div className="mode-tabs" role="tablist" aria-label="Escolha o valor que deseja calcular">
          {MODES.map((option) => (
            <button
              aria-selected={mode === option.id}
              className={mode === option.id ? 'active' : ''}
              key={option.id}
              onClick={() => selectMode(option.id)}
              role="tab"
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>

        <form onSubmit={submit}>
          <div className="fields">
            <Field disabled={activeMode.resultKey === 'months'} hint="Tempo da aplicação" inputMode="numeric" label="Número de meses" onChange={(value) => updateValue('months', value)} suffix="meses" value={values.months} />
            <Field disabled={activeMode.resultKey === 'rate'} hint="Rendimento médio" label="Taxa de juros mensal" onChange={(value) => updateValue('rate', value)} suffix="% a.m." value={values.rate} />
            <Field disabled={activeMode.resultKey === 'deposit'} hint="No início de cada mês" label="Depósito regular" onChange={(value) => updateValue('deposit', value)} prefix="R$" value={values.deposit} />
            <Field disabled={activeMode.resultKey === 'target'} hint="Valor que deseja alcançar" label="Objetivo financeiro" onChange={(value) => updateValue('target', value)} prefix="R$" value={values.target} />
          </div>

          <div className="actions">
            <p className="notice"><InfoIcon />Valores sem considerar impostos ou taxas da instituição.</p>
            {error ? <p className="error" role="alert">{error}</p> : null}
            <button className="calculate-button" type="submit">Calcular agora <ArrowIcon /></button>
            <button className="clear-button" onClick={clear} type="button"><RefreshIcon />Limpar campos</button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default App
