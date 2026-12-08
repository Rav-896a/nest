import { motion, useReducedMotion } from 'framer-motion'

// 固定種子的亂數：每次打開，巢的編織紋路都一樣
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const TWIG_COLORS = ['#5b3a22', '#7a5230', '#8f6a3a', '#463020', '#6b6a38']

function buildTwigs() {
  const rand = seeded(42)
  const twigs = []
  // 巢身：一條條下垂的枝條，從巢口往下堆疊
  for (let i = 0; i < 64; i++) {
    const t = i / 63
    const half = 158 - t * 52 + (rand() - 0.5) * 34
    const tilt = (rand() - 0.5) * 34
    const y = 262 + t * 56
    const sag = 62 + t * 70 + (rand() - 0.5) * 26
    const shift = (rand() - 0.5) * 26
    twigs.push({
      d: `M${200 - half + shift} ${y - tilt} Q${200 + shift * 2} ${y + sag} ${200 + half + shift} ${y + tilt}`,
      color: TWIG_COLORS[Math.floor(rand() * TWIG_COLORS.length)],
      width: 1.4 + rand() * 2.2,
    })
  }
  // 巢口前緣
  for (let i = 0; i < 16; i++) {
    const half = 164 + (rand() - 0.5) * 22
    const y = 258 + rand() * 14
    twigs.push({
      d: `M${200 - half} ${y} Q200 ${y + 46 + rand() * 26} ${200 + half} ${y + (rand() - 0.5) * 16}`,
      color: TWIG_COLORS[Math.floor(rand() * TWIG_COLORS.length)],
      width: 1.6 + rand() * 1.8,
    })
  }
  return twigs
}

const TWIGS = buildTwigs()
const LEAVES = [
  'M203 178 C170 182 140 164 132 130 C168 128 196 146 203 178Z',
  'M203 152 C232 150 258 130 262 96 C228 98 206 120 203 152Z',
  'M202 112 C184 96 182 70 198 48 C214 70 216 94 202 112Z',
]

export default function NestSpecimen() {
  const still = useReducedMotion()
  const grow = (delay, duration) => ({
    initial: still ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { delay, duration, ease: 'easeOut' },
  })

  return (
    <svg className="specimen" viewBox="0 0 400 430" role="img" aria-label="一座由枝條編成的巢，中央長出一株新芽">
      {/* 巢口後緣與內側 */}
      <path d="M38 264 Q200 208 362 264 Q200 330 38 264Z" fill="#3a2618" />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.path
          key={i}
          d={`M${36 + i * 3} ${264 - i} Q200 ${204 + i * 6} ${364 - i * 4} ${262 + i}`}
          fill="none" stroke={TWIG_COLORS[i]} strokeWidth="2.6" strokeLinecap="round"
          {...grow(i * 0.06, 0.8)}
        />
      ))}

      {/* 新芽：巢編好之後才長出來 */}
      <motion.path
        d="M200 290 C196 240 208 190 202 108"
        fill="none" stroke="#56702f" strokeWidth="4" strokeLinecap="round"
        {...grow(1.9, 1)}
      />
      {LEAVES.map((d, i) => (
        <motion.path
          key={d} d={d} fill={['#5f7a35', '#718c42', '#86a052'][i]}
          initial={still ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 2.4 + i * 0.22, type: 'spring', stiffness: 110, damping: 12 }}
          style={{ transformBox: 'fill-box', transformOrigin: ['100% 100%', '0% 100%', '50% 100%'][i] }}
        />
      ))}

      {TWIGS.map((twig, i) => (
        <motion.path
          key={i} d={twig.d} fill="none" stroke={twig.color}
          strokeWidth={twig.width} strokeLinecap="round"
          {...grow(0.2 + i * 0.018, 0.7)}
        />
      ))}
    </svg>
  )
}
