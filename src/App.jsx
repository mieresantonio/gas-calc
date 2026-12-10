import { useMemo, useState } from 'react'
import {
  Fuel, Gauge, Coins, Zap, ArrowRightLeft, Image, FileCode2, ListChecks,
  Calculator, Info, AlertTriangle, Repeat, TrendingUp, Scale,
  ChevronDown, RotateCcw, ShieldAlert, Sparkles, Timer, DollarSign,
} from 'lucide-react'

const OPERATIONS = [
  { id: 'transfer', label: 'Transferencia simple', icon: ArrowRightLeft, units: 21000, desc: 'Enviar ETH de una cuenta a otra. Es la operación más barata.' },
  { id: 'token', label: 'Transferencia de token', icon: Coins, units: 65000, desc: 'Enviar un token ERC-20 (p. ej. USDT). Ejecuta código del contrato.' },
  { id: 'swap', label: 'Swap en un DEX', icon: Repeat, units: 150000, desc: 'Intercambiar un token por otro en un exchange descentralizado.' },
  { id: 'mint', label: 'Mint de NFT', icon: Image, units: 120000, desc: 'Crear un NFT nuevo. El coste varía según la colección.' },
  { id: 'deploy', label: 'Despliegue de contrato', icon: FileCode2, units: 800000, desc: 'Publicar un contrato inteligente. La operación más cara de la lista.' },
]

const PRESETS = [
  { id: 'slow', label: 'Lenta', icon: Timer, gwei: 12, note: 'Más barata, puede tardar más en confirmarse.' },
  { id: 'standard', label: 'Estándar', icon: Gauge, gwei: 25, note: 'Equilibrio habitual entre precio y espera.' },
  { id: 'fast', label: 'Rápida', icon: Zap, gwei: 45, note: 'Más cara, prioridad alta para confirmarse pronto.' },
]

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const fmtUSD = (n) => n.toLocaleString('es-ES', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtETH = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 6, maximumFractionDigits: 6 })
const fmtNum = (n) => n.toLocaleString('es-ES')

function Field({ label, value, onChange, min, max, step, unit, hint }) {
  // Free editing while typing: onChange passes the raw value through
  // with NO clamping, so the field can be cleared and retyped normally
  // (e.g. selecting 150000 and typing 50000 digit by digit).
  // Validation happens only on blur: an empty or invalid field falls
  // back to the minimum, and an out-of-range value is adjusted to the
  // nearest bound of the example range.
  const handleBlur = () => {
    if (value === '' || Number.isNaN(Number(value))) onChange(min)
    else onChange(clamp(Number(value), min, max))
  }
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        <input
          type="number" value={value} min={min} max={max} step={step}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          onBlur={handleBlur}
        />
        <span className="unit">{unit}</span>
      </span>
      {hint && <span className="hint">{hint}</span>}
    </label>
  )
}

export default function App() {
  const [opId, setOpId] = useState('swap')
  const [gasPrice, setGasPrice] = useState(25)
  const [ethPrice, setEthPrice] = useState(2400)
  const [units, setUnits] = useState(150000)
  const [preset, setPreset] = useState('standard')
  const [showExplain, setShowExplain] = useState(true)

  const op = OPERATIONS.find((o) => o.id === opId)
  const OpIcon = op.icon

  const selectOp = (o) => { setOpId(o.id); setUnits(o.units) }
  // Typing handlers store the raw value without clamping; the Field
  // component clamps to the example range on blur (see Field above).
  const setGas = (v) => {
    const n = v === '' ? '' : Number(v)
    setGasPrice(n)
    const match = PRESETS.find((p) => p.gwei === n)
    setPreset(match ? match.id : 'custom')
  }
  const applyPreset = (p) => { setPreset(p.id); setGasPrice(p.gwei) }

  const result = useMemo(() => {
    const g = Number(gasPrice) || 0
    const u = Number(units) || 0
    const e = Number(ethPrice) || 0
    const eth = (u * g) / 1e9
    // Wei exacto: 1 gwei = 10^9 wei, así que wei = unidades × gwei × 10^9.
    // Se calcula con BigInt (redondeando solo si se teclea un gwei con
    // decimales) para no perder precisión: con los valores por defecto,
    // 150.000 × 25 × 1.000.000.000 = 3.750.000.000.000.000 wei, y
    // 1 ETH equivale exactamente a 10^18 wei.
    const wei = BigInt(Math.round(u * g)) * 1000000000n
    return { eth, usd: eth * e, wei }
  }, [gasPrice, units, ethPrice])

  const comparison = useMemo(() => PRESETS.map((p) => {
    const eth = (Number(units || 0) * p.gwei) / 1e9
    return { ...p, eth, usd: eth * (Number(ethPrice) || 0) }
  }), [units, ethPrice])

  const reset = () => { setOpId('swap'); setUnits(150000); setGasPrice(25); setPreset('standard'); setEthPrice(2400) }

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-top">
          <span className="logo"><Fuel size={22} /> GasCalc</span>
          <span className="badge"><Sparkles size={14} /> Datos de ejemplo · Simulado</span>
        </div>
        <h1>Calculadora de gas</h1>
        <p>Estima cuánto costaría una operación en una red tipo Ethereum <strong>antes</strong> de hacerla. Sin cartera, sin fondos reales, sin transacciones: solo números de ejemplo para aprender.</p>
        <svg className="sig-gascurve" viewBox="0 0 320 44" aria-hidden="true" focusable="false"><polyline points="0,36 40,30 80,33 120,18 160,24 200,10 240,16 280,6 320,12" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="200" cy="10" r="3.5" /></svg>
        <div className="hero-note">
          <ShieldAlert size={18} />
          <span>Ningún precio aquí es un dato de mercado en vivo. Los valores de gwei y de ETH en USD son ejemplos editables.</span>
        </div>
      </header>

      <main>
        <section className="card" aria-label="Tipo de operación">
          <h2><ListChecks size={20} /> 1 · Elige la operación</h2>
          <div className="ops">
            {OPERATIONS.map((o) => {
              const Icon = o.icon
              const active = o.id === opId
              return (
                <button key={o.id} type="button" className={`op ${active ? 'active' : ''}`}
                  onClick={() => selectOp(o)} aria-pressed={active}>
                  <Icon size={22} />
                  <span className="op-label">{o.label}</span>
                  <span className="op-units">{fmtNum(o.units)} gas</span>
                </button>
              )
            })}
          </div>
          <p className="op-desc"><OpIcon size={16} /> {op.desc}</p>
        </section>

        <section className="card" aria-label="Parámetros">
          <h2><Gauge size={20} /> 2 · Ajusta los valores</h2>
          <div className="grid2">
            <Field label="Precio del gas" value={gasPrice} min={1} max={300} step={1}
              unit="gwei" onChange={setGas} hint="Rango de ejemplo: 1–300 gwei." />
            <Field label="Precio de ETH" value={ethPrice} min={1} max={100000} step={10}
              unit="USD" onChange={(v) => setEthPrice(v === '' ? '' : Number(v))}
              hint="Valor de ejemplo, no cotización real." />
            <Field label="Unidades de gas" value={units} min={21000} max={5000000} step={1000}
              unit="gas" onChange={(v) => setUnits(v === '' ? '' : Number(v))}
              hint="Al elegir una operación se rellena sola; puedes editarla libremente y el valor se ajusta al rango de ejemplo (21.000–5.000.000) al salir del campo." />
          </div>

          <label className="slider-label" htmlFor="gas-slider">
            Precio del gas: <strong>{gasPrice === '' ? '—' : `${gasPrice} gwei`}</strong>
          </label>
          <input id="gas-slider" className="slider" type="range" min={1} max={300}
            value={gasPrice === '' ? 25 : gasPrice} onChange={(e) => setGas(Number(e.target.value))} />
          <div className="slider-scale"><span>1 gwei · barato</span><span>300 gwei · caro</span></div>

          <div className="presets">
            {PRESETS.map((p) => {
              const Icon = p.icon
              return (
                <button key={p.id} type="button" className={`preset ${preset === p.id ? 'active' : ''}`}
                  onClick={() => applyPreset(p)} aria-pressed={preset === p.id}>
                  <Icon size={18} /> {p.label} · {p.gwei} gwei
                </button>
              )
            })}
            {preset === 'custom' && <span className="preset custom">Personalizado</span>}
          </div>
          <button type="button" className="reset" onClick={reset}><RotateCcw size={15} /> Restablecer ejemplos</button>
        </section>

        <section className="card result" aria-label="Resultado">
          <h2><Calculator size={20} /> 3 · Resultado</h2>
          {(!gasPrice || !units || !ethPrice) ? (
            <div className="empty">
              <AlertTriangle size={28} />
              <p>Completa los tres valores para ver el cálculo.</p>
            </div>
          ) : (
            <>
              <div className="totals" aria-live="polite">
                <div className="total main">
                  <span className="total-label">Coste total</span>
                  <strong>{fmtETH(result.eth)} ETH</strong>
                  <span className="total-usd">{fmtUSD(result.usd)}</span>
                </div>
                <div className="total">
                  <span className="total-label">En wei (unidad mínima)</span>
                  <strong>{result.wei.toLocaleString('es-ES')}</strong>
                </div>
              </div>
              <ol className="formula">
                <li><span>Paso 1 · Gas total en wei</span><code>{fmtNum(Number(units))} gas × {gasPrice} gwei × 1.000.000.000 = {result.wei.toLocaleString('es-ES')} wei</code></li>
                <li><span>Paso 2 · Pasar a ETH</span><code>{result.wei.toLocaleString('es-ES')} wei ÷ 1.000.000.000.000.000.000 = {fmtETH(result.eth)} ETH</code></li>
                <li><span>Paso 3 · Pasar a USD</span><code>{fmtETH(result.eth)} ETH × {fmtUSD(Number(ethPrice))} = {fmtUSD(result.usd)}</code></li>
              </ol>
              <p className="formula-note">Fórmula corta: <code>unidades de gas × precio en gwei ÷ 1.000.000.000 = ETH</code>. Un gwei equivale a mil millones de wei (10<sup>9</sup>); un ETH equivale a un trillón de wei (10<sup>18</sup>).</p>
            </>
          )}
        </section>

        <section className="card" aria-label="Comparación">
          <h2><Scale size={20} /> Misma operación, tres velocidades</h2>
          <p className="section-intro">Las velocidades lenta, estándar y rápida son <strong>presets de ejemplo</strong>. Así se ve cómo cambia el coste sin cambiar la operación.</p>
          {(!units || !ethPrice) ? (
            <div className="empty">
              <AlertTriangle size={28} />
              <p>Completa las unidades de gas y el precio de ETH para ver la comparativa: sin esos valores no se muestra ningún coste como si fuera un resultado.</p>
            </div>
          ) : (
          <div className="compare">
            {comparison.map((c) => {
              const Icon = c.icon
              const isCurrent = Number(gasPrice) === c.gwei
              return (
                <article key={c.id} className={`cmp ${isCurrent ? 'current' : ''}`}>
                  <div className="cmp-head"><Icon size={20} /><strong>{c.label}</strong>{isCurrent && <span className="you">tu selección</span>}</div>
                  <div className="cmp-gwei">{c.gwei} gwei</div>
                  <div className="cmp-cost">{fmtETH(c.eth)} ETH</div>
                  <div className="cmp-usd">{fmtUSD(c.usd)}</div>
                  <p>{c.note}</p>
                  <button type="button" onClick={() => applyPreset(c)}>Usar este precio</button>
                </article>
              )
            })}
          </div>
          )}
        </section>

        <section className="card explain" aria-label="Qué es el gas">
          <h2 className="explain-title">
            <button type="button" className="explain-head" onClick={() => setShowExplain(!showExplain)} aria-expanded={showExplain}>
              <span className="explain-head-text"><Info size={20} /> ¿Qué es el gas y por qué varía su precio?</span>
              <ChevronDown size={20} className={showExplain ? 'rot' : ''} />
            </button>
          </h2>
          {showExplain && (
            <div className="explain-body">
              <p><strong>El gas es la comisión</strong> que se paga por usar la red: cada operación consume trabajo de computación, y ese trabajo se mide en «unidades de gas». Operaciones simples usan poco gas; ejecutar un contrato complejo usa mucho más.</p>
              <p><strong>El precio del gas</strong> se expresa en gwei. <strong>Modelo simplificado:</strong> esta calculadora usa el modelo de subasta <strong>anterior a EIP-1559</strong> —cuando mucha gente quería usar la red a la vez, el espacio en cada bloque escaseaba, el precio subía y pagar más solía significar confirmarse antes— porque es el más sencillo para aprender la cuenta. <strong>En Ethereum actual (desde EIP-1559, agosto de 2021) el coste ya no es una subasta simple:</strong> cada bloque tiene una tarifa base que se quema y se ajusta de un bloque a otro (cada ~12 segundos), y a eso se suma una propina de prioridad para el validador.</p>
              <p><strong>La cuenta final</strong> es sencilla: unidades de gas × precio del gas = comisión en ETH. Si el precio de ETH en dólares sube, la misma comisión en ETH cuesta más dólares aunque el gas no haya cambiado.</p>
              <ul>
                <li><DollarSign size={16} /> Consejo práctico: para operaciones sin prisa, un precio bajo de ejemplo ahorra mucho; para algo urgente, el precio rápido cuesta más pero prioriza tu operación.</li>
                <li><TrendingUp size={16} /> Ojo: en redes reales el precio cambia cada pocos segundos. Esta calculadora usa ejemplos fijos para aprender, no datos en vivo.</li>
              </ul>
            </div>
          )}
        </section>
      </main>

      <footer>
        <Fuel size={16} /> GasCalc · App de portafolio · <strong>Todos los datos son de ejemplo / simulados</strong>. No conecta con ninguna red, cartera ni fondos reales.
      </footer>
    </div>
  )
}
