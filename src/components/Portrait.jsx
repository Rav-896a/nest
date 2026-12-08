const INK = '#4c632b'

// 沒有角色截圖時的植物插圖
const LEAVES = {
  fern: (
    <>
      <path d="M100 225 C98 160 104 90 100 28" />
      {Array.from({ length: 11 }, (_, i) => {
        const y = 196 - i * 15
        const w = 66 - i * 5
        return (
          <g key={i} fill={INK}>
            <path d={`M100 ${y} Q${100 - w * 0.6} ${y - 24} ${100 - w} ${y - 14} Q${100 - w * 0.5} ${y + 2} 100 ${y}Z`} />
            <path d={`M100 ${y - 6} Q${100 + w * 0.6} ${y - 30} ${100 + w} ${y - 20} Q${100 + w * 0.5} ${y - 4} 100 ${y - 6}Z`} />
          </g>
        )
      })}
    </>
  ),
  round: (
    <>
      <path d="M100 225 V170" />
      <path fill={INK} d="M100 178 C40 176 22 120 48 78 C64 52 88 46 100 24 C112 46 136 52 152 78 C178 120 160 176 100 178Z" />
      <path stroke="#e8dab8" d="M100 176 V50 M100 150 L58 118 M100 150 L142 118 M100 116 L64 86 M100 116 L136 86" />
    </>
  ),
  ginkgo: (
    <>
      <path d="M100 225 C104 200 98 176 100 152" />
      <path fill={INK} d="M100 154 C70 138 34 124 20 92 C40 50 78 42 96 50 L100 84 L104 50 C122 42 160 50 180 92 C166 124 130 138 100 154Z" />
      <path stroke="#e8dab8" d="M98 146 L46 84 M98 144 L72 62 M102 144 L128 62 M102 146 L154 84" />
    </>
  ),
  willow: (
    <>
      <path d="M100 225 C92 160 108 90 100 30" />
      {[190, 158, 126, 94, 62].map((y, i) => (
        <g key={y} fill={INK}>
          <path d={`M99 ${y} C80 ${y - 12} 50 ${y - 14} ${30 + i * 5} ${y - 40} C62 ${y - 38} 88 ${y - 26} 99 ${y}Z`} />
          <path d={`M101 ${y - 14} C120 ${y - 26} 150 ${y - 28} ${170 - i * 5} ${y - 54} C138 ${y - 52} 112 ${y - 40} 101 ${y - 14}Z`} />
        </g>
      ))}
    </>
  ),
}

export default function Portrait({ person }) {
  if (person.photo) return <img className="portrait" src={person.photo} alt={`${person.name}的角色截圖`} />
  return (
    <svg className="portrait" viewBox="0 0 200 250" aria-hidden="true" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
      {LEAVES[person.leaf] ?? LEAVES.fern}
    </svg>
  )
}
