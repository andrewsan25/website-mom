import { useCallback, useMemo, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ScheduleModal } from '../components/ScheduleModal'
import type { Schedule } from '../lib/types'
import { useScheduleStore } from './stores'

interface EditorState {
  open: boolean
  session: number
  schedule: Schedule | null
  defaultDate: string
}

/**
 * Shared create / edit / delete flow for schedules. Returns imperative
 * openers plus the modal elements to render once in the view.
 */
export function useScheduleEditor() {
  const { items, create, update, remove } = useScheduleStore()
  const [editor, setEditor] = useState<EditorState>({
    open: false,
    session: 0,
    schedule: null,
    defaultDate: '',
  })
  const [pendingDelete, setPendingDelete] = useState<{ open: boolean; item: Schedule | null }>({
    open: false,
    item: null,
  })
  const requestDelete = useCallback((item: Schedule) => setPendingDelete({ open: true, item }), [])

  const openCreate = useCallback((dateKey: string) => {
    setEditor((s) => ({ open: true, session: s.session + 1, schedule: null, defaultDate: dateKey }))
  }, [])

  const openEdit = useCallback((schedule: Schedule) => {
    setEditor((s) => ({ open: true, session: s.session + 1, schedule, defaultDate: schedule.date }))
  }, [])

  const close = useCallback(() => setEditor((s) => ({ ...s, open: false })), [])

  const eventDates = useMemo(() => new Set(items.map((s) => s.date)), [items])

  const element = (
    <>
      {editor.session > 0 && (
        <ScheduleModal
          key={editor.session}
          open={editor.open}
          onClose={close}
          schedule={editor.schedule}
          defaultDate={editor.defaultDate}
          eventDates={eventDates}
          onSubmit={(input) => {
            if (editor.schedule) void update(editor.schedule.id, input)
            else void create(input)
          }}
        />
      )}
      <ConfirmDialog
        open={pendingDelete.open}
        title="Hapus jadwal ini?"
        message={
          pendingDelete.item
            ? `“${pendingDelete.item.title}” pada ${pendingDelete.item.start_time} – ${pendingDelete.item.end_time} akan dihapus secara permanen.`
            : ''
        }
        onConfirm={() => {
          if (pendingDelete.item) void remove(pendingDelete.item.id)
        }}
        onClose={() => setPendingDelete((s) => ({ ...s, open: false }))}
      />
    </>
  )

  return { openCreate, openEdit, requestDelete, element }
}
