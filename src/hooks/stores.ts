import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { Article, ArticleInput, Schedule, ScheduleInput } from '../lib/types'

/* ------------------------------ Schedules ------------------------------ */

export interface ScheduleStore {
  items: Schedule[]
  loadRange: (from: string, to: string) => Promise<void>
  create: (input: ScheduleInput) => Promise<boolean>
  update: (id: string, input: ScheduleInput) => Promise<boolean>
  remove: (id: string) => Promise<boolean>
}

export const ScheduleContext = createContext<ScheduleStore | null>(null)

export function useScheduleStore(): ScheduleStore {
  const ctx = useContext(ScheduleContext)
  if (!ctx) throw new Error('useScheduleStore harus dipakai di dalam <ScheduleProvider>.')
  return ctx
}

export function sortSchedules(list: Schedule[]): Schedule[] {
  return [...list].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.start_time.localeCompare(b.start_time) ||
      a.end_time.localeCompare(b.end_time) ||
      a.title.localeCompare(b.title),
  )
}

/**
 * Loads a date range from Supabase (once per range change) and returns the
 * cached schedules that fall inside it, sorted chronologically.
 */
export function useScheduleRange(from: string, to: string) {
  const { items, loadRange } = useScheduleStore()
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const key = `${from}_${to}`

  useEffect(() => {
    let active = true
    loadRange(from, to).finally(() => {
      if (active) setLoadedKey(key)
    })
    return () => {
      active = false
    }
  }, [from, to, key, loadRange])

  const schedules = useMemo(
    () => sortSchedules(items.filter((s) => s.date >= from && s.date <= to)),
    [items, from, to],
  )

  return { schedules, loading: loadedKey !== key }
}

/* ------------------------------- Articles ------------------------------ */

export interface ArticleStore {
  articles: Article[]
  loading: boolean
  create: (input: ArticleInput) => Promise<Article | null>
  remove: (id: string) => Promise<boolean>
}

export const ArticleContext = createContext<ArticleStore | null>(null)

export function useArticleStore(): ArticleStore {
  const ctx = useContext(ArticleContext)
  if (!ctx) throw new Error('useArticleStore harus dipakai di dalam <ArticleProvider>.')
  return ctx
}
