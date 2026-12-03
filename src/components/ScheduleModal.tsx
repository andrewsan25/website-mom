import { motion } from 'framer-motion'
import { Check, Hourglass } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { CATEGORIES } from '../lib/categories'
import { spring } from '../lib/motion'
import { MAX_MINUTES, formatDuration, fromMinutes, suggestStart, toMinutes } from '../lib/time'
import type { Category, Schedule, ScheduleInput } from '../lib/types'
import { Button } from './Button'
import { DatePickerField } from './DatePickerField'
import { Modal } from './Modal'
import { TimeSelect } from './TimeSelect'

interface ScheduleModalProps {
  open: boolean
  onClose: () => void
  /** Existing schedule when editing, `null` when creating. */
  schedule: Schedule | null
  defaultDate: string
  onSubmit: (input: ScheduleInput) => void
  eventDates?: Set<string>
}

type OpenPicker = 'date' | 'start' | 'end' | null

const FORM_ID = 'schedule-form'

export function ScheduleModal({ open, onClose, schedule, defaultDate, onSubmit, eventDates }: ScheduleModalProps) {
  const [title, setTitle] = useState(schedule?.title ?? '')
  const [date, setDate] = useState(schedule?.date ?? defaultDate)
  const [start, setStart] = useState(() => schedule?.start_time ?? suggestStart(defaultDate))
  const [end, setEnd] = useState(
    () => schedule?.end_time ?? fromMinutes(toMinutes(suggestStart(defaultDate)) + 60),
  )
  const [category, setCategory] = useState<Category>(schedule?.category ?? 'pribadi')
  const [notes, setNotes] = useState(schedule?.notes ?? '')
  const [picker, setPicker] = useState<OpenPicker>(null)
  const [submitted, setSubmitted] = useState(false)

  const startMin = toMinutes(start)
  const endMin = toMinutes(end)
  const duration = formatDuration(start, end)
  const titleError = submitted && !title.trim() ? 'Judul kegiatan wajib diisi.' : null
  const rangeError = endMin <= startMin ? 'Jam berakhir harus setelah jam mulai.' : null

  const togglePicker = (key: Exclude<OpenPicker, null>) => setPicker((p) => (p === key ? null : key))

  const changeStart = (next: string) => {
    const length = endMin > startMin ? endMin - startMin : 60
    const nextStart = toMinutes(next)
    setStart(next)
    setEnd(fromMinutes(Math.min(nextStart + length, MAX_MINUTES)))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!title.trim() || rangeError) return
    onSubmit({
      title: title.trim(),
      date,
      start_time: start,
      end_time: end,
      category,
      notes: notes.trim() ? notes.trim() : null,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow={schedule ? 'Ubah Jadwal' : 'Jadwal Baru'}
      title={schedule ? 'Sunting kegiatan' : 'Tambah Jadwal'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={FORM_ID} icon={<Check size={16} />} disabled={Boolean(rangeError)}>
            {schedule ? 'Simpan Perubahan' : 'Simpan Jadwal'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="schedule-title" className="label">
            Judul Kegiatan
          </label>
          <input
            id="schedule-title"
            autoFocus
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="mis. Arisan keluarga, kontrol dokter…"
            className={`field ${titleError ? 'border-rust!' : ''}`}
            aria-invalid={Boolean(titleError)}
          />
          {titleError && <p className="mt-1.5 text-xs text-rust">{titleError}</p>}
        </div>

        <DatePickerField
          label="Tanggal Kegiatan"
          value={date}
          onChange={setDate}
          open={picker === 'date'}
          onToggle={() => togglePicker('date')}
          eventDates={eventDates}
        />

        <div>
          <div className="grid grid-cols-2 gap-3">
            <TimeSelect
              label="Jam Mulai"
              value={start}
              onChange={changeStart}
              open={picker === 'start'}
              onToggle={() => togglePicker('start')}
            />
            <TimeSelect
              label="Jam Berakhir"
              value={end}
              onChange={setEnd}
              open={picker === 'end'}
              onToggle={() => togglePicker('end')}
              min={startMin}
              invalid={Boolean(rangeError)}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {duration ? (
              <motion.span
                key={duration}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={spring}
                className="inline-flex items-center gap-1.5 rounded-full bg-bronze/12 px-3 py-1 text-xs font-semibold text-bronze"
              >
                <Hourglass size={12} strokeWidth={2} />
                Durasi · {duration}
              </motion.span>
            ) : (
              <span className="text-xs text-rust">{rangeError}</span>
            )}
            <span className="font-mono text-xs tabular-nums text-taupe">
              {start} s.d. {end}
            </span>
          </div>
        </div>

        <fieldset>
          <legend className="label">Kategori / Label</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {CATEGORIES.map((c) => {
              const active = c.value === category
              return (
                <motion.button
                  key={c.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setCategory(c.value)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  transition={spring}
                  className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-colors"
                  style={{
                    backgroundColor: active ? c.color : c.tint,
                    borderColor: active ? c.color : 'transparent',
                    color: active ? '#F5F3EE' : c.color,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: active ? '#F5F3EE' : c.color }}
                  />
                  {c.label}
                </motion.button>
              )
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="schedule-notes" className="label">
            Catatan / Detail Lokasi <span className="normal-case tracking-normal text-taupe/70">(opsional)</span>
          </label>
          <textarea
            id="schedule-notes"
            value={notes}
            maxLength={2000}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Alamat, nomor ruangan, hal yang perlu dibawa…"
            className="field resize-none leading-relaxed"
          />
        </div>
      </form>
    </Modal>
  )
}
