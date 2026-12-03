import { AnimatePresence, motion } from 'framer-motion'
import { CalendarPlus, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { isToday } from 'date-fns'
import type { ReactNode } from 'react'
import { useNow } from '../hooks/useNow'
import { spring } from '../lib/motion'
import { formatDuration, formatLong, formatMinutes, toMinutes } from '../lib/time'
import type { Schedule } from '../lib/types'
import { CategoryBadge } from './CategoryBadge'
import { ScheduleSkeleton } from './Skeleton'

interface SchedulePanelProps {
  date: Date
  schedules: Schedule[]
  loading: boolean
  onAdd: () => void
  onEdit: (schedule: Schedule) => void
  onDelete: (schedule: Schedule) => void
}

export function SchedulePanel({ date, schedules, loading, onAdd, onEdit, onDelete }: SchedulePanelProps) {
  const now = useNow()
  const viewingToday = isToday(date)
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const totalMinutes = schedules.reduce(
    (sum, s) => sum + Math.max(0, toMinutes(s.end_time) - toMinutes(s.start_time)),
    0,
  )
  const totalLabel = formatMinutes(totalMinutes)

  return (
    <section className="flex h-full flex-col rounded-2xl border border-hairline-strong bg-sand p-5 sm:p-7">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="eyebrow mb-1.5">Agenda Harian</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.h3
              key={date.toDateString()}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="font-serif text-[1.75rem] leading-tight text-espresso capitalize sm:text-3xl"
            >
              {formatLong(date)}
            </motion.h3>
          </AnimatePresence>
          <p className="mt-1 text-sm text-taupe">
            {loading
              ? 'Memuat agenda…'
              : schedules.length === 0
                ? 'Belum ada kegiatan.'
                : `${schedules.length} kegiatan${totalLabel ? ` · ${totalLabel} terjadwal` : ''}`}
          </p>
        </div>
        <motion.button
          type="button"
          onClick={onAdd}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          transition={spring}
          className="inline-flex items-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-sm font-semibold text-linen transition-shadow hover:shadow-warm"
        >
          <Plus size={16} strokeWidth={2} />
          Tambah Jadwal
        </motion.button>
      </header>

      <div className="flex-1">
        {loading && schedules.length === 0 ? (
          <ScheduleSkeleton />
        ) : schedules.length === 0 ? (
          <EmptyAgenda onAdd={onAdd} />
        ) : (
          <ol className="relative space-y-3">
            <span aria-hidden className="absolute top-3 bottom-3 left-[5.6rem] hidden w-px bg-hairline sm:block" />
            <AnimatePresence initial={false}>
              {schedules.map((s) => {
                const startMin = toMinutes(s.start_time)
                const endMin = toMinutes(s.end_time)
                const ongoing = viewingToday && nowMin >= startMin && nowMin < endMin
                const past = viewingToday && nowMin >= endMin
                const saving = s.id.startsWith('temp-')
                return (
                  <motion.li
                    key={s.id}
                    layout
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: past ? 0.6 : 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -16, scale: 0.97 }}
                    transition={spring}
                    className="group relative flex gap-4 rounded-2xl border border-hairline bg-linen/70 p-4 transition-colors hover:border-bronze/40 hover:bg-linen sm:gap-6"
                  >
                    <div className="w-[4.5rem] shrink-0 font-mono text-sm tabular-nums">
                      <p className="text-espresso">{s.start_time}</p>
                      <p className="text-taupe">{s.end_time}</p>
                    </div>
                    <span
                      aria-hidden
                      className={`absolute top-5 left-[5.35rem] hidden h-2.5 w-2.5 rounded-full border-2 border-sand sm:block ${
                        ongoing ? 'bg-bronze ring-4 ring-bronze/20' : 'bg-bronze/70'
                      }`}
                    />
                    <div className="min-w-0 flex-1 sm:pl-2">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-medium leading-snug break-words text-espresso">{s.title}</h4>
                        <div className="-mt-1 -mr-1 flex shrink-0 gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                          <IconAction label="Edit jadwal" disabled={saving} onClick={() => onEdit(s)}>
                            <Pencil size={14} />
                          </IconAction>
                          <IconAction label="Hapus jadwal" disabled={saving} danger onClick={() => onDelete(s)}>
                            <Trash2 size={14} />
                          </IconAction>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <CategoryBadge category={s.category} size="xs" />
                        <span className="font-mono text-[11px] tabular-nums text-taupe">
                          {formatDuration(s.start_time, s.end_time)}
                        </span>
                        {ongoing && (
                          <span className="rounded-full border border-bronze/50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-bronze">
                            Sedang berlangsung
                          </span>
                        )}
                        {saving && <span className="text-[10px] font-medium text-taupe italic">menyimpan…</span>}
                      </div>
                      {s.notes && (
                        <p className="mt-2 flex items-start gap-1.5 text-sm leading-relaxed whitespace-pre-line text-taupe">
                          <MapPin size={13} className="mt-1 shrink-0 text-bronze/80" />
                          <span className="break-words">{s.notes}</span>
                        </p>
                      )}
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ol>
        )}
      </div>
    </section>
  )
}

function IconAction({
  label,
  onClick,
  danger,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  danger?: boolean
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.12 }}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      transition={spring}
      className={`rounded-full border border-transparent p-2 text-taupe transition-colors disabled:opacity-30 ${
        danger ? 'hover:border-rust/40 hover:bg-rust/10 hover:text-rust' : 'hover:border-bronze/50 hover:bg-bronze/10 hover:text-bronze'
      }`}
    >
      {children}
    </motion.button>
  )
}

function EmptyAgenda({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline-strong px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-linen-deep text-bronze">
        <CalendarPlus size={20} strokeWidth={1.5} />
      </div>
      <p className="font-serif text-2xl text-espresso">Hari yang lapang.</p>
      <p className="mt-1 max-w-xs text-sm text-taupe">
        Tidak ada kegiatan terjadwal. Tambahkan agenda agar hari ini tertata dengan tenang.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-5 text-sm font-semibold text-bronze underline decoration-bronze/30 underline-offset-4 transition-colors hover:decoration-bronze"
      >
        + Tambah Jadwal
      </button>
    </motion.div>
  )
}
