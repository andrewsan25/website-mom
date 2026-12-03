import { AnimatePresence, motion } from 'framer-motion'
import { Clock } from 'lucide-react'
import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { spring } from '../lib/motion'
import { MINUTE_STEP, fromMinutes, toMinutes } from '../lib/time'

interface TimeSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  open: boolean
  onToggle: () => void
  /** Exclusive lower bound (minutes of day). Options at or below are disabled. */
  min?: number
  invalid?: boolean
}

const HOURS = Array.from({ length: 24 }, (_, h) => h)
const MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => i * MINUTE_STEP)
const pad = (n: number) => String(n).padStart(2, '0')

export function TimeSelect({ label, value, onChange, open, onToggle, min, invalid }: TimeSelectProps) {
  const total = toMinutes(value)
  const hour = Math.floor(total / 60)
  const minute = total % 60
  const lowerBound = min ?? -1

  const hourList = useRef<HTMLDivElement>(null)
  const minuteList = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const center = (list: HTMLDivElement | null) => {
      const active = list?.querySelector<HTMLElement>('[data-active="true"]')
      if (list && active) list.scrollTop = active.offsetTop - list.clientHeight / 2 + active.clientHeight / 2
    }
    const frame = requestAnimationFrame(() => {
      center(hourList.current)
      center(minuteList.current)
    })
    return () => cancelAnimationFrame(frame)
  }, [open, hour, minute])

  const pickHour = (h: number) => {
    let next = h * 60 + minute
    if (next <= lowerBound) {
      const firstValid = MINUTES.find((m) => h * 60 + m > lowerBound)
      if (firstValid === undefined) return
      next = h * 60 + firstValid
    }
    onChange(fromMinutes(next))
  }

  const pickMinute = (m: number) => {
    const next = hour * 60 + m
    if (next <= lowerBound) return
    onChange(fromMinutes(next))
  }

  return (
    <div>
      <span className="label">{label}</span>
      <motion.button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="listbox"
        whileTap={{ scale: 0.98 }}
        transition={spring}
        className={`field flex items-center justify-between text-left ${open ? 'border-bronze! bg-linen!' : ''} ${
          invalid ? 'border-rust!' : ''
        }`}
      >
        <span className="font-mono text-base tabular-nums tracking-wide text-espresso">{value}</span>
        <Clock size={16} strokeWidth={1.75} className={open ? 'text-bronze' : 'text-taupe'} />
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
            <div className="mt-2 grid grid-cols-2 gap-2 rounded-2xl border border-hairline-strong bg-linen p-2">
              <Column title="Jam" listRef={hourList}>
                {HOURS.map((h) => (
                  <Option
                    key={h}
                    label={pad(h)}
                    active={h === hour}
                    disabled={h * 60 + MINUTES[MINUTES.length - 1] <= lowerBound}
                    onClick={() => pickHour(h)}
                  />
                ))}
              </Column>
              <Column title="Menit" listRef={minuteList}>
                {MINUTES.map((m) => (
                  <Option
                    key={m}
                    label={pad(m)}
                    active={m === minute}
                    disabled={hour * 60 + m <= lowerBound}
                    onClick={() => pickMinute(m)}
                  />
                ))}
              </Column>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Column({
  title,
  listRef,
  children,
}: {
  title: string
  listRef: RefObject<HTMLDivElement | null>
  children: ReactNode
}) {
  return (
    <div>
      <p className="px-1 pb-1 text-center text-[10px] font-semibold tracking-[0.16em] text-taupe uppercase">{title}</p>
      <div ref={listRef} role="listbox" aria-label={title} className="relative h-44 space-y-1 overflow-y-auto pr-1">
        {children}
      </div>
    </div>
  )
}

function Option({
  label,
  active,
  disabled,
  onClick,
}: {
  label: string
  active: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      type="button"
      role="option"
      aria-selected={active}
      data-active={active}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled || active ? undefined : { scale: 1.04 }}
      transition={spring}
      className={`w-full rounded-lg border py-1.5 font-mono text-sm tabular-nums transition-colors ${
        active
          ? 'border-espresso bg-espresso text-linen'
          : disabled
            ? 'cursor-not-allowed border-transparent text-taupe/40 line-through decoration-taupe/30'
            : 'border-transparent text-espresso hover:border-bronze hover:bg-bronze/12 hover:text-bronze'
      }`}
    >
      {label}
    </motion.button>
  )
}
