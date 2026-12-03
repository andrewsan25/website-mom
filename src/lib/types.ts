export type Category = 'pribadi' | 'keluarga' | 'pekerjaan' | 'penting'

export interface Schedule {
  id: string
  title: string
  /** yyyy-MM-dd */
  date: string
  /** HH:mm */
  start_time: string
  /** HH:mm */
  end_time: string
  category: Category
  notes: string | null
  created_at: string
  updated_at: string
}

export type ScheduleInput = Pick<Schedule, 'title' | 'date' | 'start_time' | 'end_time' | 'category' | 'notes'>

export interface Article {
  id: string
  title: string
  excerpt: string | null
  content: string
  created_at: string
  updated_at: string
}

export type ArticleInput = Pick<Article, 'title' | 'excerpt' | 'content'>

export type ViewKey = 'home' | 'artikel' | 'jadwal'
