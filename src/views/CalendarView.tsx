import { motion } from 'framer-motion'
import { format, isSameMonth, startOfMonth } from 'date-fns'
import { useMemo, useState } from 'react'
import { SchedulePanel } from '../components/SchedulePanel'
import { ThemedCalendar } from '../components/ThemedCalendar'
import { useScheduleRange } from '../hooks/stores'
import { useScheduleEditor } from '../hooks/useScheduleEditor'
import { fadeUp } from '../lib/motion'
import { LOCALE, getCalendarRange, toDateKey, toMinutes } from '../lib/time'

function formatCompact(total: number): string {
  if (total <= 0) return '0j'
  const h = Math.floor(total / 60)
  const m = total % 60
  return [h ? `${h}j` : '', m ? `${m}m` : ''].filter(Boolean).join(' ')
}

export function CalendarView() {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [selected, setSelected] = useState(() => new Date())
  const { from, to } = getCalendarRange(month)
  const { schedules, loading } = useScheduleRange(from, to)
  const editor = useScheduleEditor()

  const selectedKey = toDateKey(selected)
  const eventDates = useMemo(() => new Set(schedules.map((s) => s.date)), [schedules])
  const daySchedules = useMemo(() => schedules.filter((s) => s.date === selectedKey), [schedules, selectedKey])

  const monthStats = useMemo(() => {
    const inMonth = schedules.filter((s) => isSameMonth(new Date(`${s.date}T00:00:00`), month))
    const minutes = inMonth.reduce((sum, s) => sum + (toMinutes(s.end_time) - toMinutes(s.start_time)), 0)
    return { count: inMonth.length, days: new Set(inMonth.map((s) => s.date)).size, minutes }
  }, [schedules, month])

  return (
    <motion.div {...fadeUp} transition={{ duration: 0.35 }} className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-2">Jadwal Kalender</p>
          <h1 className="font-serif text-5xl leading-[1.05] text-espresso sm:text-6xl">
            Ruang waktu, <span className="text-taupe italic">tertata.</span>
          </h1>
        </div>
        <dl className="flex gap-6 sm:gap-10">
          <Stat label={`Kegiatan ${format(month, 'MMMM', { locale: LOCALE })}`} value={String(monthStats.count)} />
          <Stat label="Hari terisi" value={String(monthStats.days)} />
          <Stat label="Total waktu" value={formatCompact(monthStats.minutes)} />
        </dl>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <ThemedCalendar
            month={month}
            onMonthChange={setMonth}
            selected={selected}
            onSelect={setSelected}
            eventDates={eventDates}
            loading={loading}
          />
          <p className="mt-3 flex items-center gap-2 px-1 text-xs text-taupe">
            <span className="h-1.5 w-1.5 rounded-full bg-bronze" /> Tanggal dengan kegiatan
            <span className="ml-3 h-3.5 w-3.5 rounded-full ring-1 ring-bronze" /> Hari ini
          </p>
        </div>

        <SchedulePanel
          date={selected}
          schedules={daySchedules}
          loading={loading}
          onAdd={() => editor.openCreate(selectedKey)}
          onEdit={editor.openEdit}
          onDelete={editor.requestDelete}
        />
      </div>

      {editor.element}
    </motion.div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.16em] text-taupe uppercase">{label}</dt>
      <dd className="mt-1 font-mono text-2xl tabular-nums text-espresso">{value}</dd>
    </div>
  )
}
