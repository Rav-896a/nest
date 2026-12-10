// 日期都用 2026-12-20 這種格式存，時間用 20:00。以看網頁的人的電腦時間判斷「今天」。
export function today() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function formatDate(date) {
  const [y, m, d] = date.split('-').map(Number)
  const weekday = '日一二三四五六'[new Date(y, m - 1, d).getDay()]
  return `${m}月${d}日（${weekday}）`
}

export const formatTime = (shift) => [shift.start, shift.end].filter(Boolean).join('～')

// 今天有公告營業的場次裡，排定值班的研究員
export function onDutyToday(shifts) {
  const ids = new Set()
  for (const shift of shifts) {
    if (shift.status === 'confirmed' && shift.date === today()) shift.onDuty?.forEach((id) => ids.add(id))
  }
  return ids
}

export const upcoming = (shifts) =>
  shifts.filter((s) => s.date >= today()).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
