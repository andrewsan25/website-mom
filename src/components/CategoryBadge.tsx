import { getCategory } from '../lib/categories'
import type { Category } from '../lib/types'

export function CategoryBadge({ category, size = 'sm' }: { category: Category; size?: 'sm' | 'xs' }) {
  const meta = getCategory(category)
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide ${
        size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      }`}
      style={{ backgroundColor: meta.tint, color: meta.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  )
}
