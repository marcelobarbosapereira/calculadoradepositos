import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import {
  calculate, formatBRL, formatNumber, monthsForTarget, parseNumber, type Inputs, type Mode,
} from './lib/finance'

const MODES: { id: Mode; label: string; short: string; description: string }[] = [
  { id: 'future', label: 'Valor final', short: 'Valor final', description: 'Descubra quanto sua aplicação pode render.' },
  { id: 'months', label: 'Nº de meses', short: 'Meses', description: 'Saiba quando você alcança seu objetivo.' },
  { id: 'rate', label: 'Taxa mensal', short: 'Taxa', description: 'Estime o rendimento médio da aplicação.' },
  { id: 'deposit', label: 'Depósito regular', short: 'Depósito', description: 'Encontre o aporte mensal necessário.' },
]

const EXAMPLES: { title: string; text: string; mode: Mode; inputs: Inputs }[] = [
  { title: 'Alcançar um objetivo', text: 'R$ 364,50 a 1% ao mês, com depósitos de R$ 50.', mode: 'months', inputs: { months: 9, rate: 1, deposit: 50, target: 364.5 } },
  { title: 'Descobrir a taxa', text: 'R$ 100 por 9 meses e saldo final de R$ 946,30.', mode: 'rate', inputs: { months: 9, rate: 0, deposit: 100, target: 946.3 } },
  { title: 'Planejar o aporte', text: 'Meta de R$ 8.500 em 6 meses, a 0,85% ao mês.', mode: 'deposit', inputs: { months: 6, rate: 0.85, deposit: 0, target: 8500 } },
  { title: 'Projetar o saldo', text: 'R$ 150 por 8 meses, rendendo 1,2% ao mês.', mode: 'future', inputs: { months: 8, rate: 1.2, deposit: 150, target: 0 } },
]

function Icon({ name, size = 20 }: { name: 'arrow' | 'calendar' | 'chart' | 'check' | 'chevron' | 'download' | 'info' | 'moon' | 'refresh' | 'sun' | 'wallet'; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  const paths: Record<string, ReactNode> = {
    arrow: <><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></>,
    calendar: <><rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 9h18"/></>,
    chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 3-4 3 2 5-7"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    chevron: <path d="m6 9 6 6 6-6"/>,
    download: <><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
    moon: <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>,
    refresh: <><path d="M20 11a8 8 0 0 0-14.7-4L3 10"/><path d="M3 5v5h5"/><path d="M4 13a8 8 0 0 0 14.7 4L21 14"/><path d="M21 19v-5h-5"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
    wallet: <><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H19a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M3 8h18M16 14h.01"/></>,
  }
  return <svg {...common}>{paths[name]}</svg>
}

function Field({ label, hint, value, onChange, prefix, suffix, disabled = false, inputMode = 'decimal' }: { label: string; hint?: string; value: string; onChange: (value: string) => void; prefix?: string; suffix?: string; disabled?: boolean; inputMode?: 'decimal' | 'numeric' }) {
  return <label className={`field${disabled ? ' is-disabled' : ''}`}>
    <span className="field-label">{label}</span>
    {hint && <span className="field-hint">{hint}</span>}
    <span className="input-shell">
      {prefix && <span className="input-affix">{prefix}</span>}
      <input value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} inputMode={inputMode} aria-label={label} />
      {suffix && <span className="input-affix">{suffix}</span>}
    </span>
  </label>
}

function Metric({ label, value, accent = false, detail }: { label: string; value: string; accent?: boolean; detail?: string }) {
  return <div className={`metric ${accent ? 'metric-accent' : ''}`}><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div>
}

function App() {
  const [mode, setMode] = useState<Mode>('future')
  const [inputs, setInputs] = useState<Inputs>({ months: 12, rate: 0.8, deposit: 300, target: 5000 })
  const [dark, setDark] = useState(() => localStorage.getItem('renda:theme') === 'dark')
  const [showMethod, setShowMethod] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('renda:theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => {
    const stored = localStorage.getItem('renda:last-simulation')
    if (stored) { try { const parsed = JSON.parse(stored) as { mode: Mode; inputs: Inputs }; setMode(parsed.mode); setInputs(parsed.inputs) } catch { /* ignore old state */ } }
  }, [])

  const result = useMemo(() => calculate(mode, inputs), [mode, inputs])
  const setField = (key: keyof Inputs) => (value: string) => setInputs((previous) => ({ ...previous, [key]: parseNumber(value) }))
  const outputLabel = mode === 'future' ? 'Valor obtido ao final' : mode === 'months' ? 'Tempo estimado' : mode === 'rate' ? 'Taxa mensal estimada' : 'Depósito mensal necessário'
  const outputValue = mode === 'future' ? formatBRL(result.futureValue) : mode === 'months' ? `${formatNumber(result.months, 2)} meses` : mode === 'rate' ? `${formatNumber(result.rate, 3)}%` : formatBRL(result.deposit)
  const monthlyProgress = Math.min(100, Math.max(0, result.totalDeposited > 0 ? (result.interestEarned / result.futureValue) * 100 : 0))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    localStorage.setItem('renda:last-simulation', JSON.stringify({ mode, inputs }))
    setSaved(true); window.setTimeout(() => setSaved(false), 2000)
    document.getElementById('resultado')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  const loadExample = (example: typeof EXAMPLES[number]) => { setMode(example.mode); setInputs(example.inputs); document.getElementById('simulador')?.scrollIntoView({ behavior: 'smooth' }) }
  const reset = () => { setMode('future'); setInputs({ months: 12, rate: 0.8, deposit: 300, target: 5000 }); localStorage.removeItem('renda:last-simulation') }
  const changeMode = (next: Mode) => setMode(next)
  const onNumberKey = (key: keyof Inputs) => setField(key)

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#inicio" aria-label="Calculadora de Renda — início"><span className="brand-mark"><span /><span /><span /></span><span>Calculadora <em>de Renda</em></span></a>
      <nav className="topnav" aria-label="Navegação principal"><a href="#simulador">Simulador</a><a href="#como-funciona">Como funciona</a><a href="#exemplos">Exemplos</a></nav>
      <div className="top-actions"><button className="icon-button" onClick={() => setDark((value) => !value)} aria-label={dark ? 'Usar tema claro' : 'Usar tema escuro'}>{dark ? <Icon name="sun" /> : <Icon name="moon" />}</button><button className="print-button" onClick={() => window.print()}><Icon name="download" size={17} /> <span>Imprimir</span></button></div>
    </header>

    <main id="inicio">
      <section className="hero"><div className="eyebrow"><span className="status-dot" /> Planeje com clareza</div><h1>Seu dinheiro, <i>em perspectiva.</i></h1><p>Uma calculadora simples para transformar depósitos regulares em planos concretos.</p><a href="#simulador" className="hero-link">Começar uma simulação <Icon name="arrow" size={18} /></a><div className="hero-orbit" aria-hidden="true"><span className="orbit-line orbit-one" /><span className="orbit-line orbit-two" /><span className="orbit-dot dot-one" /><span className="orbit-dot dot-two" /><span className="orbit-dot dot-three" /><span className="orbit-center"><Icon name="chart" size={28} /></span></div></section>

      <section className="workspace" id="simulador">
        <div className="panel calculator-panel"><div className="panel-heading"><div><span className="section-kicker">SIMULAÇÃO</span><h2>Aplicação com depósitos regulares</h2></div><span className="safe-label"><Icon name="check" size={15} /> Sem cadastro</span></div>
          <div className="mode-tabs" role="tablist" aria-label="Escolha o que deseja calcular">{MODES.map((item) => <button key={item.id} role="tab" aria-selected={mode === item.id} className={mode === item.id ? 'active' : ''} onClick={() => changeMode(item.id)}><span className="tab-index">{MODES.indexOf(item) + 1}</span>{item.label}</button>)}</div>
          <form onSubmit={submit}><div className="fields-grid">
            <Field label="Número de meses" hint="Tempo da aplicação" value={formatNumber(inputs.months, 2)} onChange={onNumberKey('months')} suffix="meses" inputMode="numeric" />
            <Field label="Taxa de juros mensal" hint="Rendimento médio" value={formatNumber(inputs.rate, 3)} onChange={onNumberKey('rate')} suffix="% a.m." disabled={mode === 'rate'} />
            <Field label="Depósito regular" hint="No início de cada mês" value={formatNumber(inputs.deposit, 2)} onChange={onNumberKey('deposit')} prefix="R$" disabled={mode === 'deposit'} />
            <Field label="Objetivo financeiro" hint="Valor que deseja alcançar" value={formatNumber(inputs.target, 2)} onChange={onNumberKey('target')} prefix="R$" disabled={mode === 'future'} />
          </div><div className="form-footer"><p><Icon name="info" size={17} /> Valores sem considerar impostos ou taxas da instituição.</p><button className="primary-button" type="submit">{saved ? 'Simulação salva' : 'Calcular agora'} <Icon name={saved ? 'check' : 'arrow'} size={18} /></button></div></form>
          <button className="reset-button" type="button" onClick={reset}><Icon name="refresh" size={14} /> Limpar campos</button>
        </div>

        <div className="panel result-panel" id="resultado"><div className="result-top"><div><span className="section-kicker">RESULTADO DA SIMULAÇÃO</span><h2>{outputLabel}</h2></div><span className="result-badge"><Icon name="chart" size={16} /> Estimativa</span></div><div className="result-value">{outputValue}</div><p className="result-description">{MODES.find((item) => item.id === mode)?.description}</p><div className="result-line"><span /><span className="result-line-mark" /></div><div className="metrics"><Metric label="Total depositado" value={formatBRL(result.totalDeposited)} /><Metric label="Juros acumulados" value={formatBRL(result.interestEarned)} accent detail={`${formatNumber(monthlyProgress, 1)}% do resultado`} /></div><div className="mini-chart" aria-label="Comparação entre depósitos e juros"><div className="chart-labels"><span>Composição do saldo</span><span>{formatBRL(result.futureValue)}</span></div><div className="chart-track"><span className="chart-deposits" style={{ width: `${100 - monthlyProgress}%` }} /><span className="chart-interest" style={{ width: `${monthlyProgress}%` }} /></div><div className="chart-legend"><span><i className="legend-dot deposits" /> Depósitos</span><span><i className="legend-dot interest" /> Rendimentos</span></div></div><div className="result-note"><Icon name="wallet" size={18} /><span>Depósitos considerados no início de cada período, conforme a metodologia da calculadora.</span></div></div>
      </section>

      <section className="examples-section" id="exemplos"><div className="section-title"><div><span className="section-kicker">PARA COMEÇAR</span><h2>Quatro perguntas, uma ferramenta.</h2></div><p>Use um exemplo pronto ou adapte os valores para a sua realidade.</p></div><div className="examples-grid">{EXAMPLES.map((example, index) => <button className="example-card" key={example.title} onClick={() => loadExample(example)}><span className="example-number">0{index + 1}</span><span className="example-content"><strong>{example.title}</strong><span>{example.text}</span></span><Icon name="arrow" size={18} /></button>)}</div></section>

      <section className="method-section" id="como-funciona"><div className="method-copy"><span className="section-kicker">TRANSPARÊNCIA</span><h2>Entenda de onde vem o resultado.</h2><p>A simulação considera pagamentos iguais feitos no início de cada mês e corrigidos até o fim do período. Assim, cada depósito trabalha um mês a mais que em uma aplicação no fim do mês.</p><button className="text-button" onClick={() => setShowMethod((value) => !value)}>{showMethod ? 'Ocultar detalhes' : 'Ver metodologia completa'} <Icon name="chevron" size={16} /></button></div><div className="formula-card"><div className="formula-label">FÓRMULA DO VALOR FINAL</div><div className="formula">S<sub>n</sub> = (1 + j) · <span className="fraction"><span>(1 + j)<sup>n</sup> − 1</span><span>j</span></span> · p</div><div className={`method-details ${showMethod ? 'open' : ''}`}><dl><div><dt>n</dt><dd>Número de meses</dd></div><div><dt>j</dt><dd>Taxa de juros mensal</dd></div><div><dt>p</dt><dd>Valor do depósito regular</dd></div><div><dt>S<sub>n</sub></dt><dd>Valor obtido ao final</dd></div></dl><small>Quando a taxa é zero, o resultado é simplesmente n × p. A taxa é estimada por aproximação quando esse é o cenário escolhido.</small></div></div></section>
    </main>
    <footer className="footer"><span className="brand-mark small"><span /><span /><span /></span><span>Calculadora de Renda</span><span className="footer-note">Uma ferramenta educativa para decisões mais conscientes.</span><span className="footer-right">Feita para funcionar offline · <a href="https://www.bcb.gov.br/" target="_blank" rel="noreferrer">Referência: Banco Central</a></span></footer>
  </div>
}

export default App
