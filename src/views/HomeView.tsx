import { motion } from 'framer-motion'
import { ArrowUpRight, BookOpen, CalendarDays, Clock, MapPin, Plus, Sparkles } from 'lucide-react'
import { addDays, format } from 'date-fns'
import { useMemo } from 'react'
import { CategoryBadge } from '../components/CategoryBadge'
import { ScheduleSkeleton, Skeleton } from '../components/Skeleton'
import { useArticleStore, useScheduleRange } from '../hooks/stores'
import { useNow } from '../hooks/useNow'
import { useScheduleEditor } from '../hooks/useScheduleEditor'
import { fadeUp, spring } from '../lib/motion'
import { LOCALE, formatDuration, fromDateKey, readingTime, toDateKey, toMinutes } from '../lib/time'
import type { Schedule } from '../lib/types'

interface HomeViewProps {
  onOpenCalendar: () => void
  onOpenArticles: () => void
  onReadArticle: (id: string) => void
}

function greeting(hour: number): string {
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

export function HomeView({ onOpenCalendar, onOpenArticles, onReadArticle }: HomeViewProps) {
  const now = useNow(15_000)
  const todayKey = toDateKey(now)
  const weekEndKey = toDateKey(addDays(now, 6))
  const { schedules, loading } = useScheduleRange(todayKey, weekEndKey)
  const { articles, loading: articlesLoading } = useArticleStore()
  const editor = useScheduleEditor()

  const nowMin = now.getHours() * 60 + now.getMinutes()
  const today = useMemo(() => schedules.filter((s) => s.date === todayKey), [schedules, todayKey])
  const upcomingToday = today.filter((s) => toMinutes(s.end_time) > nowMin)
  const nextUp = upcomingToday[0] ?? null
  const laterDays = useMemo(() => {
    const groups = new Map<string, Schedule[]>()
    schedules
      .filter((s) => s.date !== todayKey)
      .forEach((s) => groups.set(s.date, [...(groups.get(s.date) ?? []), s]))
    return [...groups.entries()]
  }, [schedules, todayKey])
  const featured = articles[0] ?? null

  return (
    <motion.div {...fadeUp} transition={{ duration: 0.35 }} className="space-y-10">
      {/* Hero */}
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <p className="eyebrow mb-3">{greeting(now.getHours())}</p>
          <h1 className="font-serif text-[3.25rem] leading-[0.98] text-espresso capitalize sm:text-7xl">
            {format(now, 'EEEE', { locale: LOCALE })},
            <br />
            <span className="text-taupe italic">{format(now, 'd MMMM', { locale: LOCALE })}</span>
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-taupe">
            <span className="inline-flex items-center gap-2 font-mono tabular-nums text-espresso">
              <Clock size={14} className="text-bronze" />
              {format(now, 'HH:mm')}
            </span>
            <span className="h-3 w-px bg-hairline-strong" />
            <span className="font-mono tabular-nums">{format(now, 'yyyy')}</span>
            <span className="h-3 w-px bg-hairline-strong" />
            <span>
              {loading
                ? 'Memuat agenda…'
                : upcomingToday.length
                  ? `${upcomingToday.length} kegiatan menanti hari ini`
                  : 'Tidak ada kegiatan tersisa hari ini'}
            </span>
          </div>
        </div>

        {/* Quick add */}
        <motion.div
          whileHover={{ y: -3 }}
          transition={spring}
          className="paper-grain relative overflow-hidden rounded-3xl border border-hairline-strong bg-sand p-6 shadow-soft"
        >
          <p className="eyebrow mb-2">Tambah Cepat</p>
          <p className="font-serif text-2xl leading-snug text-espresso">Ada rencana baru hari ini?</p>
          <p className="mt-1 text-sm text-taupe">Catat sekarang, atur detailnya dalam hitungan detik.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <motion.button
              type="button"
              onClick={() => editor.openCreate(todayKey)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              transition={spring}
              className="inline-flex items-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-sm font-semibold text-linen hover:shadow-warm"
            >
              <Plus size={16} /> Tambah Jadwal
            </motion.button>
            <motion.button
              type="button"
              onClick={onOpenCalendar}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              transition={spring}
              className="inline-flex items-center gap-2 rounded-full border border-hairline-strong px-4 py-2.5 text-sm font-semibold text-espresso transition-colors hover:border-bronze hover:bg-bronze/10 hover:text-bronze"
            >
              <CalendarDays size={16} /> Buka Kalender
            </motion.button>
          </div>
        </motion.div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* Today */}
        <section className="rounded-3xl border border-hairline-strong bg-sand p-6 sm:p-7">
          <div className="mb-5 flex items-end justify-between gap-4 border-b border-hairline pb-4">
            <div>
              <p className="eyebrow mb-1">Agenda Hari Ini</p>
              <h2 className="font-serif text-3xl text-espresso">Susunan hari</h2>
            </div>
            <button
              type="button"
              onClick={onOpenCalendar}
              className="group inline-flex items-center gap-1 text-sm font-semibold text-taupe transition-colors hover:text-bronze"
            >
              Lihat semua
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {loading && today.length === 0 ? (
            <ScheduleSkeleton rows={2} />
          ) : today.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-hairline-strong px-6 py-10 text-center">
              <p className="font-serif text-2xl text-espresso">Hari ini masih lapang.</p>
              <p className="mt-1 text-sm text-taupe">Nikmati waktunya, atau tambahkan kegiatan baru.</p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {today.map((s) => {
                const past = toMinutes(s.end_time) <= nowMin
                const isNext = nextUp?.id === s.id
                return (
                  <motion.li
                    key={s.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: past ? 0.5 : 1, y: 0 }}
                    transition={spring}
                  >
                    <button
                      type="button"
                      onClick={() => !s.id.startsWith('temp-') && editor.openEdit(s)}
                      className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors ${
                        isNext
                          ? 'border-bronze/50 bg-linen'
                          : 'border-hairline bg-linen/60 hover:border-bronze/40 hover:bg-linen'
                      }`}
                    >
                      <span className="w-[6.5rem] shrink-0 font-mono text-sm tabular-nums text-espresso">
                        {s.start_time} – {s.end_time}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-medium break-words text-espresso">{s.title}</span>
                          {isNext && (
                            <span className="rounded-full bg-espresso px-2 py-0.5 text-[10px] font-semibold tracking-wide text-linen">
                              {toMinutes(s.start_time) <= nowMin ? 'Berlangsung' : 'Berikutnya'}
                            </span>
                          )}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-2">
                          <CategoryBadge category={s.category} size="xs" />
                          <span className="font-mono text-[11px] text-taupe">{formatDuration(s.start_time, s.end_time)}</span>
                          {s.notes && (
                            <span className="inline-flex min-w-0 items-center gap-1 text-xs text-taupe">
                              <MapPin size={11} className="shrink-0 text-bronze/80" />
                              <span className="truncate">{s.notes.split('\n')[0]}</span>
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </motion.li>
                )
              })}
            </ul>
          )}

          {laterDays.length > 0 && (
            <div className="mt-7">
              <p className="eyebrow mb-3">Enam Hari ke Depan</p>
              <ul className="divide-y divide-hairline rounded-2xl border border-hairline">
                {laterDays.map(([date, items]) => (
                  <li key={date} className="flex items-start gap-4 px-4 py-3">
                    <span className="w-24 shrink-0 text-sm text-taupe capitalize">
                      {format(fromDateKey(date), 'EEE, d MMM', { locale: LOCALE })}
                    </span>
                    <span className="min-w-0 flex-1 space-y-1">
                      {items.map((s) => (
                        <span key={s.id} className="flex items-baseline gap-3 text-sm">
                          <span className="font-mono text-xs tabular-nums text-bronze">{s.start_time}</span>
                          <span className="truncate text-espresso">{s.title}</span>
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Featured article */}
        <section className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3">
            <SummaryTile label="Hari ini" value={loading ? '–' : String(today.length)} hint="kegiatan" />
            <SummaryTile label="7 hari" value={loading ? '–' : String(schedules.length)} hint="terjadwal" />
          </div>

          <div className="flex flex-1 flex-col rounded-3xl border border-hairline-strong bg-sand p-6 sm:p-7">
            <div className="mb-4 flex items-center justify-between">
              <p className="eyebrow inline-flex items-center gap-2">
                <Sparkles size={12} className="text-bronze" /> Artikel Terbaru
              </p>
              <button
                type="button"
                onClick={onOpenArticles}
                className="text-xs font-semibold text-taupe transition-colors hover:text-bronze"
              >
                Semua artikel
              </button>
            </div>
            {articlesLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-8 w-4/5" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ) : featured ? (
              <motion.button
                type="button"
                onClick={() => onReadArticle(featured.id)}
                whileHover={{ y: -2 }}
                transition={spring}
                className="group flex flex-1 flex-col text-left"
              >
                <span className="font-mono text-[11px] tracking-wide text-taupe uppercase">
                  {format(new Date(featured.created_at), 'd MMM yyyy', { locale: LOCALE })} · {readingTime(featured.content)} menit baca
                </span>
                <span className="mt-2 font-serif text-3xl leading-tight text-espresso transition-colors group-hover:text-bronze">
                  {featured.title}
                </span>
                <span className="mt-3 line-clamp-4 text-sm leading-relaxed text-taupe">
                  {featured.excerpt || featured.content}
                </span>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-bronze">
                  Baca selengkapnya <ArrowUpRight size={15} />
                </span>
              </motion.button>
            ) : (
              <div className="flex flex-1 flex-col items-start justify-center">
                <BookOpen size={22} strokeWidth={1.5} className="mb-3 text-bronze" />
                <p className="font-serif text-2xl text-espresso">Belum ada tulisan.</p>
                <p className="mt-1 text-sm text-taupe">Mulailah dengan satu catatan kecil hari ini.</p>
                <button
                  type="button"
                  onClick={onOpenArticles}
                  className="mt-4 text-sm font-semibold text-bronze underline decoration-bronze/30 underline-offset-4 hover:decoration-bronze"
                >
                  Tulis artikel pertama
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {editor.element}
    </motion.div>
  )
}

function SummaryTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-hairline-strong bg-sand p-4">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-taupe uppercase">{label}</p>
      <p className="mt-1 font-mono text-3xl tabular-nums text-espresso">{value}</p>
      <p className="text-xs text-taupe">{hint}</p>
    </div>
  )
}
