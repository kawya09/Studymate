const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
]

export const pad = (n: number) => String(n).padStart(2, "0")

/** Local-time `YYYY-MM-DD` key (never use toISOString, it shifts the day in some time zones). */
export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const todayKey = () => toDateKey(new Date())

export const isValidDateKey = (key: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false
  const [y, m, d] = key.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

export const isValidTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time)

export const parseDateKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export const addDays = (d: Date, days: number) => {
  const next = new Date(d)
  next.setDate(next.getDate() + days)
  return next
}

/** Monday of the week containing `d`. */
export const startOfWeek = (d: Date) => {
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const offset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - offset)
  return start
}

export const getWeekDays = (d: Date = new Date()) => {
  const monday = startOfWeek(d)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export const timeToMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

export const minutesBetween = (start: string, end: string) =>
  Math.max(0, timeToMinutes(end) - timeToMinutes(start))

/** 90 -> "1h 30m", 45 -> "45m", 120 -> "2h" */
export const formatDuration = (minutes: number) => {
  const total = Math.round(minutes)
  if (total <= 0) return "0m"
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m}m`
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

/** 90 -> "1.5" hours, for compact stat cards. */
export const formatHours = (minutes: number) => {
  const hours = minutes / 60
  return Number.isInteger(hours) ? String(hours) : hours.toFixed(1)
}

/** "14:30" -> "2:30 PM" */
export const formatTime = (time: string) => {
  if (!isValidTime(time)) return time
  const [h, m] = time.split(":").map(Number)
  const suffix = h >= 12 ? "PM" : "AM"
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${pad(m)} ${suffix}`
}

/** "2026-12-06" -> "Sun, 6 Dec" (add year with `withYear`). */
export const formatShortDate = (key: string, withYear = false) => {
  if (!isValidDateKey(key)) return "No date"
  const d = parseDateKey(key)
  const base = `${DAY_NAMES[d.getDay()].slice(0, 3)}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)}`
  return withYear ? `${base} ${d.getFullYear()}` : base
}

/** "2026-12-06" -> "Sunday, 6 December 2026" */
export const formatLongDate = (d: Date | string) => {
  const date = typeof d === "string" ? parseDateKey(d) : d
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`
}

export const getMonthName = (monthIndex: number) => MONTH_NAMES[monthIndex]
export const getDayInitial = (d: Date) => DAY_NAMES[d.getDay()].slice(0, 3)

/** Whole days from today until `key` (negative when in the past). */
export const daysUntil = (key: string, from: Date = new Date()) => {
  if (!isValidDateKey(key)) return Number.NaN
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  return Math.round((parseDateKey(key).getTime() - today.getTime()) / 86_400_000)
}

/** "Today", "Tomorrow", "In 5 days", "3 days ago". */
export const describeDaysUntil = (days: number) => {
  if (Number.isNaN(days)) return "No date"
  if (days === 0) return "Today"
  if (days === 1) return "Tomorrow"
  if (days === -1) return "Yesterday"
  return days > 0 ? `In ${days} days` : `${Math.abs(days)} days ago`
}

export const getGreeting = (d: Date = new Date()) => {
  const hour = d.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}
