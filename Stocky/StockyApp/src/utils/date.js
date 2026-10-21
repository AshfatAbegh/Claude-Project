export function toDateKey(date) {
  const d = date instanceof Date ? date : new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayKey() {
  return toDateKey(new Date())
}

export function addDays(dateKey, amount) {
  const d = new Date(`${dateKey}T00:00:00`)
  d.setDate(d.getDate() + amount)
  return toDateKey(d)
}

export function formatDisplayDate(dateKey) {
  const d = new Date(`${dateKey}T00:00:00`)
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function isToday(dateKey) {
  return dateKey === todayKey()
}
