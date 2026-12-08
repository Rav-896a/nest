import { motion, useReducedMotion } from 'framer-motion'

// 固定種子的亂數：每次打開，巢的編織紋路都一樣
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const TWIG_COLORS = ['#5b3a22', '#7a5230', '#8f6a3a', '#463020', '#6b6a38']

function buildTwigs(width, depth) {
  const rand = seeded(42)
  const color = () => TWIG_COLORS[Math.floor(rand() * TWIG_COLORS.length)]
  const twigs = []
  // 巢身：一條條下垂的枝條，從巢口往下堆疊
  for (let i = 0; i < 64; i++) {
    const t = i / 63
    const half = (158 - t * 52 + (rand() - 0.5) * 34) * width
    const tilt = (rand() - 0.5) * 34
    const y = 262 + t * 56 * depth
    const sag = (62 + t * 70 + (rand() - 0.5) * 26) * depth
    const shift = (rand() - 0.5) * 26
    twigs.push({
      d: `M${200 - half + shift} ${y - tilt} Q${200 + shift * 2} ${y + sag} ${200 + half + shift} ${y + tilt}`,
      color: color(),
      width: 1.4 + rand() * 2.2,
    })
  }
  // 巢口前緣
  for (let i = 0; i < 16; i++) {
    const half = (164 + (rand() - 0.5) * 22) * width
    const y = 258 + rand() * 14
    twigs.push({
      d: `M${200 - half} ${y} Q200 ${y + 46 + rand() * 26} ${200 + half} ${y + (rand() - 0.5) * 16}`,
      color: color(),
      width: 1.6 + rand() * 1.8,
    })
  }
  return twigs
}

const LEAVES = [
  { d: 'M203 178 C170 182 140 164 132 130 C168 128 196 146 203 178Z', fill: '#5f7a35', origin: '100% 100%' },
  { d: 'M203 152 C232 150 258 130 262 96 C228 98 206 120 203 152Z', fill: '#718c42', origin: '0% 100%' },
  { d: 'M202 112 C184 96 182 70 198 48 C214 70 216 94 202 112Z', fill: '#86a052', origin: '50% 100%' },
]

const PILLOWS = [
  { x: 108, y: 206, turn: -14, fill: '#b88d45' },
  { x: 214, y: 204, turn: 12, fill: '#7d4a34' },
  { x: 156, y: 222, turn: -3, fill: '#d9c79f' },
]

const ONE_PLANT = [{ x: 200, size: 1 }]

// quick：切換巢穴類型時用較快的編織速度
export default function Nest({ label, width = 1, depth = 1, plants = ONE_PLANT, pillows = false, quick = false }) {
  const still = useReducedMotion()
  const pace = quick ? 0.4 : 1
  const grow = (delay, duration) => ({
    initial: still ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { delay: delay * pace, duration: duration * pace, ease: 'easeOut' },
  })
  const rim = 162 * width

  return (
    <svg className="nest" viewBox="0 0 400 430" role="img" aria-label={label}>
      {/* 巢口後緣與內側 */}
      <path d={`M${200 - rim} 264 Q200 208 ${200 + rim} 264 Q200 330 ${200 - rim} 264Z`} fill="#3a2618" />
      {TWIG_COLORS.map((color, i) => (
        <motion.path
          key={color}
          d={`M${200 - rim + i * 3} ${264 - i} Q200 ${204 + i * 6} ${200 + rim - i * 4} ${262 + i}`}
          fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round"
          {...grow(i * 0.06, 0.8)}
        />
      ))}

      {pillows && PILLOWS.map((p) => (
        <g key={p.x} transform={`translate(${p.x} ${p.y}) rotate(${p.turn} 45 36)`}>
          <path d="M4 4 Q45 12 86 4 Q80 36 86 70 Q45 62 4 70 Q10 36 4 4Z" fill={p.fill} stroke="#463020" strokeWidth="1.5" />
          <path d="M45 32 l0 8 M41 36 l8 0" stroke="#463020" strokeWidth="1.5" />
        </g>
      ))}

      {/* 新芽：巢編好之後才長出來 */}
      {plants.map(({ x, size }, n) => (
        <g key={x} transform={`translate(${x - 200 * size} ${290 - 290 * size}) scale(${size})`}>
          <motion.path
            d="M200 290 C196 240 208 190 202 108"
            fill="none" stroke="#56702f" strokeWidth="4" strokeLinecap="round"
            {...grow(1.9 + n * 0.3, 1)}
          />
          {LEAVES.map((leaf, i) => (
            <motion.path
              key={leaf.d} d={leaf.d} fill={leaf.fill}
              initial={still ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: (2.4 + n * 0.3 + i * 0.22) * pace, type: 'spring', stiffness: 110, damping: 12 }}
              style={{ transformBox: 'fill-box', transformOrigin: leaf.origin }}
            />
          ))}
        </g>
      ))}

      {buildTwigs(width, depth).map((twig, i) => (
        <motion.path
          key={i} d={twig.d} fill="none" stroke={twig.color}
          strokeWidth={twig.width} strokeLinecap="round"
          {...grow(0.2 + i * 0.018, 0.7)}
        />
      ))}
    </svg>
  )
}
