#!/usr/bin/env node
/**
 * Verificación ligera de invariantes — gas-calc
 * Sin dependencias: solo Node estándar.
 * Uso: node scripts/verify-data.mjs   (o `npm test`)
 * Sale con código 0 si todo pasa, ≠0 nombrando el invariante roto.
 *
 * Dónde vive la lógica: TODA en src/App.jsx (no hay módulo de datos
 * importable en esta app). Este script la verifica con el patrón de
 * ancla usado en nft-studio (Ciclo 7): (1) el texto fuente de App.jsx
 * debe contener las fórmulas y guardas exactas — si cambian en la app,
 * el ancla falla aquí —; (2) los datos de operaciones y presets se
 * EXTRAEN del propio fuente con expresiones regulares (no se copian
 * de memoria) y las fórmulas ancladas se aplican a esos datos; y
 * (3) el clamp anclado se aplica a valores de borde. Nada de esto finge
 * un import inexistente: la réplica de las fórmulas está declarada.
 *
 * Invariantes (verificados de primera mano en los Ciclos 1 y 4 con
 * humos ad hoc; este script los convierte en red permanente):
 *  - wei EXACTO con el factor ×10⁹ (corrección del Ciclo 1): wei =
 *    BigInt(round(unidades × gwei)) × 1.000.000.000; por defecto
 *    150.000 × 25 gwei = 3.750.000.000.000.000 wei, y 1 ETH = 10¹⁸ wei
 *  - coherencia de la cadena de cálculo: wei ÷ 10¹⁸ = el mismo ETH que
 *    muestra la UI (unidades × gwei ÷ 10⁹), y USD = ETH × precio
 *  - operaciones y presets de ejemplo íntegros, extraídos del fuente
 *  - campo de gas editable al teclear (sin clamp en onChange) y ajuste
 *    al rango solo al salir del campo (onBlur con clamp; vacío o
 *    inválido → mínimo)
 *  - sin desbordes en los rangos de la UI: en la esquina máxima
 *    (5.000.000 gas × 300 gwei) el wei exacto es 1,5 × 10¹⁸ en BigInt
 * Todo es dato de ejemplo simulado: sin wallets, claves ni fondos reales.
 */
import { readFileSync } from 'node:fs'

let failures = 0
let total = 0
function check(cond, msg) {
  total++
  if (cond) {
    console.log(`  ✓ ${msg}`)
  } else {
    console.error(`  ✗ ${msg}`)
    failures++
  }
}
function section(name) { console.log(`\n${name}`) }

console.log('gas-calc — verificación de invariantes (todo simulado)')

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')

section('Anclas: las fórmulas exactas viven en src/App.jsx')
check(
  appSource.includes('const wei = BigInt(Math.round(u * g)) * 1000000000n'),
  'ancla: wei = BigInt(Math.round(u × g)) × 1.000.000.000 (factor ×10⁹, corrección del Ciclo 1)',
)
check(
  appSource.includes('const eth = (u * g) / 1e9'),
  'ancla: ETH = unidades × gwei ÷ 10⁹',
)
check(
  appSource.includes('return { eth, usd: eth * e, wei }'),
  'ancla: USD = ETH × precio de ETH',
)
check(
  appSource.includes('const eth = (Number(units || 0) * p.gwei) / 1e9'),
  'ancla: la comparativa usa la misma fórmula (unidades × gwei del preset ÷ 10⁹)',
)
check(
  appSource.includes('const clamp = (v, min, max) => Math.min(max, Math.max(min, v))'),
  'ancla: clamp(v, min, max) definido como min(max, max(min, v))',
)

section('Anclas: campo editable al teclear, ajuste solo al salir (Ciclo 1, GAS-A2)')
check(
  appSource.includes("onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}"),
  'ancla: el onChange del Field pasa el valor en crudo, sin clamp (se puede borrar y reescribir)',
)
check(
  appSource.includes("if (value === '' || Number.isNaN(Number(value))) onChange(min)"),
  'ancla: al salir del campo, vacío o inválido → mínimo del rango',
)
check(
  appSource.includes('else onChange(clamp(Number(value), min, max))'),
  'ancla: al salir del campo, fuera de rango → cota más cercana (clamp en onBlur)',
)

section('Datos de ejemplo extraídos del fuente (operaciones y presets)')
const opIds = [...appSource.matchAll(/\{ id: '(\w+)', label: '[^']+', icon: \w+, units: (\d+),/g)].map((m) => m[1])
const opUnits = [...appSource.matchAll(/\{ id: '\w+', label: '[^']+', icon: \w+, units: (\d+),/g)].map((m) => Number(m[1]))
check(opIds.join(',') === 'transfer,token,swap,mint,deploy', `operaciones = 5 en orden (actual: ${opIds.join(', ')})`)
check(
  opUnits.join(',') === '21000,65000,150000,120000,800000',
  `unidades por operación = 21.000 / 65.000 / 150.000 / 120.000 / 800.000 (actual: ${opUnits.join(', ')})`,
)
const presetIds = [...appSource.matchAll(/\{ id: '(\w+)', label: '[^']+', icon: \w+, gwei: (\d+),/g)].map((m) => m[1])
const presetGwei = [...appSource.matchAll(/\{ id: '\w+', label: '[^']+', icon: \w+, gwei: (\d+),/g)].map((m) => Number(m[1]))
check(presetIds.join(',') === 'slow,standard,fast', `presets = 3 en orden (actual: ${presetIds.join(', ')})`)
check(
  presetGwei.join(',') === '12,25,45',
  `gwei por preset = 12 / 25 / 45 (actual: ${presetGwei.join(', ')})`,
)

section('Rangos de la UI extraídos del fuente')
function fieldRange(label) {
  const m = appSource.match(new RegExp(`label="${label}"[^>]*?min=\\{(\\d+)\\} max=\\{(\\d+)\\}`))
  return m ? [Number(m[1]), Number(m[2])] : null
}
const gasRange = fieldRange('Precio del gas')
const ethRange = fieldRange('Precio de ETH')
const unitsRange = fieldRange('Unidades de gas')
check(gasRange?.join('-') === '1-300', `campo «Precio del gas»: rango 1–300 gwei (actual: ${gasRange?.join('–')})`)
check(ethRange?.join('-') === '1-100000', `campo «Precio de ETH»: rango 1–100.000 USD (actual: ${ethRange?.join('–')})`)
check(
  unitsRange?.join('-') === '21000-5000000',
  `campo «Unidades de gas»: rango 21.000–5.000.000 (actual: ${unitsRange?.join('–')})`,
)

// El factor wei/gwei se EXTRAE del fuente y es el que alimenta los
// cálculos de abajo: si alguien lo cambia en App.jsx, las cifras dejan
// de cuadrar aquí además de romperse el ancla.
const weiFactorMatch = appSource.match(/BigInt\(Math\.round\(u \* g\)\) \* (\d+)n/)
check(
  weiFactorMatch?.[1] === '1000000000',
  `factor wei por gwei extraído del fuente = 1.000.000.000 (10⁹) (actual: ${weiFactorMatch?.[1] ?? 'no encontrado'})`,
)
const WEI_PER_GWEI = weiFactorMatch ? BigInt(weiFactorMatch[1]) : 1000000000n

// Réplica declarada de las fórmulas ancladas de App.jsx:
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
function calc(u, g, e) {
  const eth = (u * g) / 1e9
  const wei = BigInt(Math.round(u * g)) * WEI_PER_GWEI
  return { eth, usd: eth * e, wei }
}
const close = (a, b) => Math.abs(a - b) < 1e-12

section('Conversión wei exacta (factor ×10⁹)')
const def = calc(150000, 25, 2400)
check(def.wei === 3750000000000000n, `por defecto 150.000 × 25 gwei = 3.750.000.000.000.000 wei (actual: ${def.wei})`)
check(
  def.wei.toLocaleString('es-ES') === '3.750.000.000.000.000',
  `formato es-ES del wei por defecto = «3.750.000.000.000.000» (actual: «${def.wei.toLocaleString('es-ES')}»)`,
)
check(calc(1, 1, 0).wei === 1000000000n, `1 gas × 1 gwei = 10⁹ wei (actual: ${calc(1, 1, 0).wei})`)
check(calc(1000000, 1000, 0).wei === 10n ** 18n, `1.000.000 gas × 1.000 gwei = 10¹⁸ wei exactos (actual: ${calc(1000000, 1000, 0).wei})`)
check(calc(1000000, 1000, 0).eth === 1, 'ese mismo caso = 1 ETH exacto (1 ETH = 10¹⁸ wei, un trillón)')

section('Coherencia ETH / USD (gas × precio)')
check(def.eth === 0.00375, `ETH por defecto = 0,00375 (actual: ${def.eth})`)
check(def.usd === 9, `USD por defecto = 9,00 $ con ETH a 2.400 $ (actual: ${def.usd})`)
check(
  close(Number(def.wei) / 1e18, def.eth),
  'paso 2 de la fórmula impresa: wei ÷ 10¹⁸ = el mismo ETH del resultado',
)

section('Matriz operaciones × presets (datos extraídos del fuente)')
for (const u of opUnits) {
  for (const g of presetGwei) {
    const r = calc(u, g, 2400)
    check(
      r.wei === BigInt(u * g) * WEI_PER_GWEI && close(Number(r.wei) / 1e18, r.eth) && close(r.usd, r.eth * 2400),
      `${u} gas × ${g} gwei: wei=${r.wei} coherente con ETH=${r.eth} y USD`,
    )
  }
}

section('Sin desbordes en los rangos de la UI')
const [uMin, uMax] = unitsRange ?? [21000, 5000000]
const [gMin, gMax] = gasRange ?? [1, 300]
const [, eMax] = ethRange ?? [1, 100000]
const cornerMin = calc(uMin, gMin, 1)
check(
  cornerMin.wei === 21000000000000n && close(cornerMin.eth, 0.000021),
  `esquina mínima ${uMin} × ${gMin} gwei = 21.000.000.000.000 wei = 0,000021 ETH (actual: ${cornerMin.wei} wei)`,
)
const cornerMax = calc(uMax, gMax, eMax)
check(
  cornerMax.wei === 1500000000000000000n,
  `esquina máxima ${uMax} × ${gMax} gwei = 1.500.000.000.000.000.000 wei en BigInt exacto (actual: ${cornerMax.wei})`,
)
check(cornerMax.eth === 1.5 && cornerMax.usd === 150000, `esquina máxima = 1,5 ETH = 150.000 $ al precio máximo (actual: ${cornerMax.eth} ETH / ${cornerMax.usd} $)`)
check(
  cornerMax.wei < 2n ** 63n,
  'el wei máximo de la UI cabe en un entero de 64 bits con signo (BigInt lo representa sin pérdida)',
)

section('Clamp de salida de campo (fórmula anclada aplicada a bordes)')
check(clamp(5, uMin, uMax) === 21000, `clamp: teclear 5 unidades → al salir queda el mínimo 21.000 (actual: ${clamp(5, uMin, uMax)})`)
check(clamp(6000000, uMin, uMax) === 5000000, `clamp: 6.000.000 unidades → al salir queda el máximo 5.000.000 (actual: ${clamp(6000000, uMin, uMax)})`)
check(clamp(50000, uMin, uMax) === 50000, 'clamp: 50.000 unidades dentro de rango queda intacto al salir')
check(clamp(0, gMin, gMax) === 1 && clamp(400, gMin, gMax) === 300, 'clamp: el precio del gas se ajusta a 1–300 gwei al salir')

console.log('')
if (failures > 0) {
  console.error(`FALLO: ${failures} de ${total} comprobación(es) no superada(s) en gas-calc.`)
  process.exit(1)
}
console.log(`OK: todos los invariantes de gas-calc se cumplen (${total} comprobaciones: wei exacto ×10⁹, coherencia gas × precio, matriz operaciones × presets, sin desbordes en los rangos de la UI).`)
