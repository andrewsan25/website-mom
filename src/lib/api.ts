import { getSupabase } from './supabase'
import { normalizeTime } from './time'
import type { Article, ArticleInput, Schedule, ScheduleInput } from './types'

const SCHEDULE_COLUMNS = 'id,title,date,start_time,end_time,category,notes,created_at,updated_at'
const ARTICLE_COLUMNS = 'id,title,excerpt,content,created_at,updated_at'

function toSchedule(row: Schedule): Schedule {
  return {
    ...row,
    start_time: normalizeTime(row.start_time),
    end_time: normalizeTime(row.end_time),
  }
}

function cleanSchedule(input: ScheduleInput): ScheduleInput {
  const notes = input.notes?.trim()
  return {
    title: input.title.trim(),
    date: input.date,
    start_time: input.start_time,
    end_time: input.end_time,
    category: input.category,
    notes: notes ? notes : null,
  }
}

/* ----------------------------- Schedules ----------------------------- */

export async function fetchSchedules(from: string, to: string): Promise<Schedule[]> {
  const { data, error } = await getSupabase()
    .from('schedules')
    .select(SCHEDULE_COLUMNS)
    .gte('date', from)
    .lte('date', to)
    .order('date', { ascending: true })
    .order('start_time', { ascending: true })
  if (error) throw error
  return (data as Schedule[]).map(toSchedule)
}

export async function createSchedule(input: ScheduleInput): Promise<Schedule> {
  const { data, error } = await getSupabase()
    .from('schedules')
    .insert(cleanSchedule(input))
    .select(SCHEDULE_COLUMNS)
    .single()
  if (error) throw error
  return toSchedule(data as Schedule)
}

export async function updateSchedule(id: string, input: ScheduleInput): Promise<Schedule> {
  const { data, error } = await getSupabase()
    .from('schedules')
    .update(cleanSchedule(input))
    .eq('id', id)
    .select(SCHEDULE_COLUMNS)
    .single()
  if (error) throw error
  return toSchedule(data as Schedule)
}

export async function deleteSchedule(id: string): Promise<void> {
  const { error } = await getSupabase().from('schedules').delete().eq('id', id)
  if (error) throw error
}

/* ------------------------------ Articles ----------------------------- */

export async function fetchArticles(): Promise<Article[]> {
  const { data, error } = await getSupabase()
    .from('articles')
    .select(ARTICLE_COLUMNS)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data as Article[]
}

export async function createArticle(input: ArticleInput): Promise<Article> {
  const excerpt = input.excerpt?.trim()
  const { data, error } = await getSupabase()
    .from('articles')
    .insert({ title: input.title.trim(), excerpt: excerpt ? excerpt : null, content: input.content.trim() })
    .select(ARTICLE_COLUMNS)
    .single()
  if (error) throw error
  return data as Article
}

export async function deleteArticle(id: string): Promise<void> {
  const { error } = await getSupabase().from('articles').delete().eq('id', id)
  if (error) throw error
}

export function describeError(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    if (err.message.includes('Failed to fetch')) return 'Koneksi terputus. Periksa jaringan Anda.'
    return err.message
  }
  return 'Terjadi kesalahan yang tidak terduga.'
}
