import type { Category } from './types'

export interface CategoryMeta {
  value: Category
  label: string
  /** text / dot colour */
  color: string
  /** soft pill background */
  tint: string
}

export const CATEGORIES: CategoryMeta[] = [
  { value: 'pribadi', label: 'Pribadi', color: '#66705A', tint: 'rgba(102, 112, 90, 0.14)' },
  { value: 'keluarga', label: 'Keluarga', color: '#94604F', tint: 'rgba(148, 96, 79, 0.14)' },
  { value: 'pekerjaan', label: 'Pekerjaan', color: '#59616B', tint: 'rgba(89, 97, 107, 0.14)' },
  { value: 'penting', label: 'Penting', color: '#8C6239', tint: 'rgba(140, 98, 57, 0.16)' },
]

export function getCategory(value: Category): CategoryMeta {
  return CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[0]
}
