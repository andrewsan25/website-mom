import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  createArticle,
  createSchedule,
  deleteArticle,
  deleteSchedule,
  describeError,
  fetchArticles,
  fetchSchedules,
  updateSchedule,
} from '../lib/api'
import type { Article, ArticleInput, Schedule, ScheduleInput } from '../lib/types'
import { ArticleContext, ScheduleContext, type ArticleStore, type ScheduleStore } from '../hooks/stores'
import { useToast } from '../hooks/toastContext'

const isTemp = (id: string) => id.startsWith('temp-')
const makeTempId = () => `temp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export function DataProvider({ children }: { children: ReactNode }) {
  const toast = useToast()

  /* ------------------------------ Schedules ------------------------------ */
  const [items, setItems] = useState<Schedule[]>([])
  const itemsRef = useRef(items)
  useEffect(() => {
    itemsRef.current = items
  }, [items])

  const loadRange = useCallback(
    async (from: string, to: string) => {
      try {
        const rows = await fetchSchedules(from, to)
        const fetchedIds = new Set(rows.map((r) => r.id))
        setItems((prev) => [
          ...prev.filter(
            (s) => !fetchedIds.has(s.id) && (isTemp(s.id) || s.date < from || s.date > to),
          ),
          ...rows,
        ])
      } catch (err) {
        toast.error(`Gagal memuat jadwal: ${describeError(err)}`)
      }
    },
    [toast],
  )

  const create = useCallback(
    async (input: ScheduleInput) => {
      const now = new Date().toISOString()
      const tempId = makeTempId()
      const optimistic: Schedule = {
        ...input,
        id: tempId,
        notes: input.notes?.trim() || null,
        title: input.title.trim(),
        created_at: now,
        updated_at: now,
      }
      setItems((prev) => [...prev, optimistic])
      try {
        const saved = await createSchedule(input)
        setItems((prev) => [...prev.filter((s) => s.id !== tempId && s.id !== saved.id), saved])
        toast.success('Jadwal tersimpan.')
        return true
      } catch (err) {
        setItems((prev) => prev.filter((s) => s.id !== tempId))
        toast.error(`Gagal menyimpan jadwal: ${describeError(err)}`)
        return false
      }
    },
    [toast],
  )

  const update = useCallback(
    async (id: string, input: ScheduleInput) => {
      const previous = itemsRef.current.find((s) => s.id === id)
      if (!previous) return false
      setItems((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, ...input, title: input.title.trim(), notes: input.notes?.trim() || null } : s,
        ),
      )
      try {
        const saved = await updateSchedule(id, input)
        setItems((prev) => prev.map((s) => (s.id === id ? saved : s)))
        toast.success('Perubahan jadwal tersimpan.')
        return true
      } catch (err) {
        setItems((prev) => prev.map((s) => (s.id === id ? previous : s)))
        toast.error(`Gagal memperbarui jadwal: ${describeError(err)}`)
        return false
      }
    },
    [toast],
  )

  const remove = useCallback(
    async (id: string) => {
      const previous = itemsRef.current.find((s) => s.id === id)
      if (!previous) return false
      setItems((prev) => prev.filter((s) => s.id !== id))
      try {
        await deleteSchedule(id)
        toast.success('Jadwal dihapus.')
        return true
      } catch (err) {
        setItems((prev) => [...prev, previous])
        toast.error(`Gagal menghapus jadwal: ${describeError(err)}`)
        return false
      }
    },
    [toast],
  )

  const scheduleStore = useMemo<ScheduleStore>(
    () => ({ items, loadRange, create, update, remove }),
    [items, loadRange, create, update, remove],
  )

  /* ------------------------------- Articles ------------------------------ */
  const [articles, setArticles] = useState<Article[]>([])
  const [articlesLoading, setArticlesLoading] = useState(true)
  const articlesRef = useRef(articles)
  useEffect(() => {
    articlesRef.current = articles
  }, [articles])

  useEffect(() => {
    let active = true
    fetchArticles()
      .then((rows) => {
        if (active) setArticles(rows)
      })
      .catch((err) => {
        if (active) toast.error(`Gagal memuat artikel: ${describeError(err)}`)
      })
      .finally(() => {
        if (active) setArticlesLoading(false)
      })
    return () => {
      active = false
    }
  }, [toast])

  const createArticleItem = useCallback(
    async (input: ArticleInput) => {
      const now = new Date().toISOString()
      const tempId = makeTempId()
      const optimistic: Article = {
        id: tempId,
        title: input.title.trim(),
        excerpt: input.excerpt?.trim() || null,
        content: input.content.trim(),
        created_at: now,
        updated_at: now,
      }
      setArticles((prev) => [optimistic, ...prev])
      try {
        const saved = await createArticle(input)
        setArticles((prev) => prev.map((a) => (a.id === tempId ? saved : a)))
        toast.success('Artikel diterbitkan.')
        return saved
      } catch (err) {
        setArticles((prev) => prev.filter((a) => a.id !== tempId))
        toast.error(`Gagal menyimpan artikel: ${describeError(err)}`)
        return null
      }
    },
    [toast],
  )

  const removeArticle = useCallback(
    async (id: string) => {
      const snapshot = articlesRef.current
      setArticles((prev) => prev.filter((a) => a.id !== id))
      try {
        await deleteArticle(id)
        toast.success('Artikel dihapus.')
        return true
      } catch (err) {
        setArticles(snapshot)
        toast.error(`Gagal menghapus artikel: ${describeError(err)}`)
        return false
      }
    },
    [toast],
  )

  const articleStore = useMemo<ArticleStore>(
    () => ({ articles, loading: articlesLoading, create: createArticleItem, remove: removeArticle }),
    [articles, articlesLoading, createArticleItem, removeArticle],
  )

  return (
    <ScheduleContext.Provider value={scheduleStore}>
      <ArticleContext.Provider value={articleStore}>{children}</ArticleContext.Provider>
    </ScheduleContext.Provider>
  )
}
