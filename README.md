# GasCalc — Calcula cuánto costaría una operación en Ethereum (con datos de ejemplo)

> Calculadora de gas tipo Ethereum: ajusta el precio, elige la operación y ve el coste en wei, ETH y USD, con la fórmula mostrada paso a paso. Todo simulado, sin datos de mercado en vivo.

## Qué es

GasCalc estima el coste de una operación tipo Ethereum **con datos de ejemplo / simulados**. Es la app 3 de 10 de la serie web3.

## Qué aprendes

- **La fórmula del gas**: coste = unidades de gas × precio del gas, con el desglose completo en wei → ETH → USD.
- **Qué es el gas y por qué varía su precio**, explicado en lenguaje claro.
- **Que el modelo de subasta anterior a EIP-1559 es una simplificación didáctica**: en Ethereum actual el coste combina una tarifa base que se quema, ajustada por bloque, más una propina de prioridad. La app lo etiqueta así en la propia interfaz.

## Cómo funciona

- Precio del gas ajustable en gwei (deslizador 1–300 + campo numérico) y precio de ETH en USD editable (valor de ejemplo).
- 5 tipos de operación con sus unidades de gas típicas: transferencia simple, transferencia de token, swap, mint de NFT y despliegue de contrato. Al elegir una se rellenan las unidades, que también se pueden editar libremente (el valor se ajusta al rango de ejemplo al salir del campo).
- Cálculo en vivo en ETH, en USD y en wei exacto (unidades × gwei × 10⁹ wei; 1 ETH = 10¹⁸ wei, un trillón de wei), con la fórmula mostrada paso a paso (wei → ETH → USD).
- Comparación de la misma operación a las tres velocidades: lenta, estándar y rápida (presets de ejemplo).
- Explicación en lenguaje claro de qué es el gas y por qué varía su precio. El precio se presenta con el modelo de subasta **anterior a EIP-1559**, etiquetado en la interfaz como simplificación didáctica; la propia explicación aclara que en Ethereum actual el coste combina una tarifa base que se quema, ajustada por bloque, más una propina de prioridad.

## Cómo correrlo

```bash
npm install
npm run dev
```

Luego abre la URL que muestra Vite (normalmente http://localhost:5173).

Para una build de producción:

```bash
npm run build
```

Verificación de invariantes (conversión a wei exacta con el factor ×10⁹, coherencia de los cálculos de coste gas × precio y ausencia de desbordes en los rangos de la interfaz):

```bash
npm test
```

Stack: React + Vite · Interfaz en español · Iconos Lucide (`lucide-react`) únicamente · Diseño responsive con base de escritorio (las rejillas pasan a una sola columna en pantallas de hasta 700 px).

## Datos simulados

**Todos los datos son de ejemplo / simulados**, etiquetados así en la interfaz. No hay carteras reales, claves privadas, fondos reales, interacción con mainnet ni transacciones reales. Los precios mostrados son ejemplos, no datos de mercado en vivo.

## Historia

GasCalc forma parte de un laboratorio de 10 mini-aplicaciones web3 educativas construidas para el portafolio de Antonio, y se revisó en ciclos de mejora durante noviembre de 2026. Cada cambio se verificó por triplicado (build, prueba funcional y revisión de detalle); el registro de esos ciclos está en `improvement-log.md`, que no se publica con el repo. Entre lo revisado: el cálculo a wei exacto con BigInt y la fórmula verdadera (Ciclo 1, que corrigió un resultado que mostraba 3.750.000 wei en vez de 3.750.000.000.000.000), la etiqueta del modelo pre-EIP-1559 como simplificación, y detalles de accesibilidad y HTML válido (Ciclo 3).

## Laboratorio web3

GasCalc es una de las 10 mini-aplicaciones del laboratorio web3. Las otras nueve:

- [hash-lab](https://github.com/mieresantonio/hash-lab) — laboratorio de hash y mini-cadena de bloques
- [wallet-sim](https://github.com/mieresantonio/wallet-sim) — simulador de wallet de criptomonedas
- [token-explorer](https://github.com/mieresantonio/token-explorer) — explorador de tokens inventados
- [contract-play](https://github.com/mieresantonio/contract-play) — mini laboratorio de smart contracts
- [nft-studio](https://github.com/mieresantonio/nft-studio) — estudio NFT simulado
- [tx-builder](https://github.com/mieresantonio/tx-builder) — constructor de transacciones
- [block-explorer](https://github.com/mieresantonio/block-explorer) — explorador de una cadena de ejemplo
- [dao-vote](https://github.com/mieresantonio/dao-vote) — simulador de votación de una DAO
- [anti-phishing](https://github.com/mieresantonio/anti-phishing) — entrenador para detectar phishing
