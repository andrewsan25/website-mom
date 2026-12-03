import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays } from 'lucide-react'
import { startOfMonth } from 'date-fns'
import { useState } from 'react'
import { spring } from '../lib/motion'
import { formatLong, fromDateKey, toDateKey } from '../lib/time'
import { ThemedCalendar } from './ThemedCalendar'

interface DatePickerFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  open: boolean
  onToggle: () => void
  eventDates?: Set<string>
}

export function DatePickerField({ label, value, onChange, open, onToggle, eventDates }: DatePickerFieldProps) {
  const selected = fromDateKey(value)
  const [month, setMonth] = useState(() => startOfMonth(selected))

  const toggle = () => {
    if (!open) setMonth(startOfMonth(selected))
    onToggle()
  }

  return (
    <div>
      <span className="label">{label}</span>
      <motion.button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        whileTap={{ scale: 0.99 }}
        transition={spring}
        className={`field flex items-center justify-between text-left ${open ? 'border-bronze! bg-linen!' : ''}`}
      >
        <span className="capitalize">{formatLong(selected)}</span>
        <CalendarDays size={16} strokeWidth={1.75} className={open ? 'text-bronze' : 'text-taupe'} />
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="overflow-hidden"
          >
            <div className="pt-2">
              <ThemedCalendar
                compact
                month={month}
                onMonthChange={setMonth}
                selected={selected}
                eventDates={eventDates}
                onSelect={(day) => {
                  onChange(toDateKey(day))
                  onToggle()
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
