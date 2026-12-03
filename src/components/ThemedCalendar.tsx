import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addMonths, format, isSameDay, isSameMonth, isToday, startOfMonth, subMonths } from 'date-fns'
import { useState, type ReactNode } from 'react'
import { spring } from '../lib/motion'
import { LOCALE, WEEKDAY_LABELS, getCalendarDays, toDateKey } from '../lib/time'

interface ThemedCalendarProps {
  month: Date
  onMonthChange: (month: Date) => void
  selected: Date | null
  onSelect: (date: Date) => void
  eventDates?: Set<string>
  compact?: boolean
  loading?: boolean
}

const TRANSPARENT_BG = 'rgba(245, 243, 238, 0)'
const LINEN_TINT = 'rgba(245, 243, 238, 0.6)'
const NO_BORDER = 'rgba(140, 98, 57, 0)'

export function ThemedCalendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  eventDates,
  compact = false,
  loading = false,
}: ThemedCalendarProps) {
  const [direction, setDirection] = useState(0)
  const days = getCalendarDays(month)
  const monthKey = format(month, 'yyyy-MM')

  const go = (delta: number) => {
    setDirection(delta)
    onMonthChange(startOfMonth(delta > 0 ? addMonths(month, 1) : subMonths(month, 1)))
  }

  const pick = (day: Date) => {
    if (!isSameMonth(day, month)) {
      setDirection(day > month ? 1 : -1)
      onMonthChange(startOfMonth(day))
    }
    onSelect(day)
  }

  const goToday = () => {
    const today = new Date()
    setDirection(today > month ? 1 : -1)
    onMonthChange(startOfMonth(today))
    onSelect(today)
  }

  return (
    <div
      className={`rounded-2xl border border-hairline-strong bg-sand ${compact ? 'p-3' : 'p-5 sm:p-7'} select-none`}
    >
      {/* Header */}
      <div className={`flex items-center justify-between ${compact ? 'mb-2' : 'mb-5'}`}>
        <div className="flex items-baseline gap-3">
          <h3
            className={`font-serif capitalize leading-none text-espresso ${compact ? 'text-xl' : 'text-3xl sm:text-4xl'}`}
            aria-live="polite"
          >
            {format(month, 'MMMM yyyy', { locale: LOCALE })}
          </h3>
          {loading && !compact && (
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-bronze" aria-label="Memuat" />
          )}
        </div>
        <div className="flex items-center gap-1">
          {!compact && (
            <motion.button
              type="button"
              onClick={goToday}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={spring}
              className="mr-1 rounded-full border border-hairline px-3 py-1.5 text-xs font-semibold tracking-wide text-taupe transition-colors hover:border-bronze hover:bg-bronze/10 hover:text-bronze"
            >
              Hari ini
            </motion.button>
          )}
          <NavArrow label="Bulan sebelumnya" onClick={() => go(-1)} compact={compact}>
            <ChevronLeft size={compact ? 15 : 18} strokeWidth={1.75} />
          </NavArrow>
          <NavArrow label="Bulan berikutnya" onClick={() => go(1)} compact={compact}>
            <ChevronRight size={compact ? 15 : 18} strokeWidth={1.75} />
          </NavArrow>
        </div>
      </div>

      {/* Weekday labels */}
      <div className={`grid grid-cols-7 ${compact ? 'mb-1 gap-1' : 'mb-2 gap-1.5 sm:gap-2'}`}>
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className={`text-center font-semibold tracking-[0.16em] text-taupe uppercase ${
              compact ? 'text-[9px]' : 'text-[10px] sm:text-[11px]'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="relative overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={monthKey}
            custom={direction}
            initial={{ opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -28 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`grid grid-cols-7 ${compact ? 'gap-1' : 'gap-1.5 sm:gap-2'}`}
            role="grid"
          >
            {days.map((day) => {
              const key = toDateKey(day)
              const inMonth = isSameMonth(day, month)
              const isSelected = selected ? isSameDay(day, selected) : false
              const today = isToday(day)
              const hasEvent = eventDates?.has(key) ?? false

              return (
                <motion.button
                  key={key}
                  type="button"
                  role="gridcell"
                  onClick={() => pick(day)}
                  aria-pressed={isSelected}
                  aria-label={`${format(day, 'EEEE, d MMMM yyyy', { locale: LOCALE })}${hasEvent ? ', ada jadwal' : ''}`}
                  initial={false}
                  animate={{
                    backgroundColor: isSelected ? '#1E1916' : inMonth ? LINEN_TINT : TRANSPARENT_BG,
                    borderColor: isSelected ? '#1E1916' : NO_BORDER,
                    opacity: inMonth || isSelected ? 1 : 0.35,
                  }}
                  whileHover={
                    isSelected
                      ? { scale: 1.06 }
                      : { scale: 1.06, backgroundColor: 'rgba(140, 98, 57, 0.14)', borderColor: '#8C6239', opacity: 1 }
                  }
                  whileTap={{ scale: 0.96 }}
                  transition={spring}
                  className={`relative flex flex-col items-center justify-center border ${
                    compact ? 'h-9 rounded-lg' : 'h-12 rounded-xl sm:h-[4.25rem]'
                  } ${isSelected ? 'text-linen' : inMonth ? 'text-espresso' : 'text-taupe'}`}
                >
                  <span
                    className={`flex items-center justify-center rounded-full font-mono tabular-nums ${
                      compact ? 'h-6 w-6 text-[11px]' : 'h-8 w-8 text-sm sm:h-9 sm:w-9'
                    } ${today ? (isSelected ? 'ring-1 ring-linen/70' : 'ring-1 ring-bronze') : ''} ${
                      today && !isSelected ? 'font-medium text-bronze' : ''
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  {hasEvent && (
                    <motion.span
                      layout
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={spring}
                      className={`absolute rounded-full ${compact ? 'bottom-0.5 h-1 w-1' : 'bottom-1.5 h-1.5 w-1.5 sm:bottom-2'} ${
                        isSelected ? 'bg-linen' : 'bg-bronze'
                      }`}
                    />
                  )}
                </motion.button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function NavArrow({
  label,
  onClick,
  compact,
  children,
}: {
  label: string
  onClick: () => void
  compact: boolean
  children: ReactNode
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      transition={spring}
      className={`flex items-center justify-center rounded-full border border-transparent text-taupe transition-colors hover:border-bronze hover:bg-bronze/10 hover:text-bronze ${
        compact ? 'h-7 w-7' : 'h-9 w-9'
      }`}
    >
      {children}
    </motion.button>
  )
}
