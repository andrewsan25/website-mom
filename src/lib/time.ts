import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { id } from 'date-fns/locale'

export const LOCALE = id
export const WEEK_OPTIONS = { weekStartsOn: 1 as const, locale: id }
export const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

/** Minimum / maximum selectable minute-of-day (00:00 – 23:55). */
export const MINUTE_STEP = 5
export const MAX_MINUTES = 23 * 60 + 55

const pad = (n: number) => String(n).padStart(2, '0')

export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function fromDateKey(key: string): Date {
  return parseISO(key)
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function fromMinutes(total: number): string {
  const clamped = Math.max(0, Math.min(total, MAX_MINUTES))
  return `${pad(Math.floor(clamped / 60))}:${pad(clamped % 60)}`
}

/** Supabase returns `time` as HH:mm:ss — UI works with HH:mm. */
export function normalizeTime(time: string): string {
  return time.slice(0, 5)
}

export function formatMinutes(total: number): string | null {
  if (total <= 0) return null
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  const parts: string[] = []
  if (hours) parts.push(`${hours} jam`)
  if (minutes) parts.push(`${minutes} menit`)
  return parts.join(' ')
}

export function formatDuration(start: string, end: string): string | null {
  return formatMinutes(toMinutes(end) - toMinutes(start))
}

export function formatRange(start: string, end: string): string {
  return `${start} – ${end}`
}

/** Always 42 cells (6 weeks), Monday first, for a stable grid height. */
export function getCalendarDays(month: Date): Date[] {
  const first = startOfWeek(startOfMonth(month), WEEK_OPTIONS)
  return Array.from({ length: 42 }, (_, i) => addDays(first, i))
}

export function getCalendarRange(month: Date): { from: string; to: string } {
  const days = getCalendarDays(month)
  return { from: toDateKey(days[0]), to: toDateKey(days[days.length - 1]) }
}

export function getWeekRange(date: Date): { from: string; to: string } {
  return {
    from: toDateKey(startOfWeek(date, WEEK_OPTIONS)),
    to: toDateKey(endOfWeek(date, WEEK_OPTIONS)),
  }
}

export function getMonthRange(date: Date): { from: string; to: string } {
  return { from: toDateKey(startOfMonth(date)), to: toDateKey(endOfMonth(date)) }
}

export function formatLong(date: Date): string {
  return format(date, 'EEEE, d MMMM yyyy', { locale: id })
}

export function nowMinutes(): number {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

/** Suggest a sensible default start time: next full half-hour, or 09:00 for other days. */
export function suggestStart(dateKey: string): string {
  if (dateKey !== toDateKey(new Date())) return '09:00'
  const next = Math.ceil((nowMinutes() + 1) / 30) * 30
  return fromMinutes(Math.min(next, MAX_MINUTES - 60))
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
