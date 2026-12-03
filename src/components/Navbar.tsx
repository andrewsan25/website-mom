import { motion } from 'framer-motion'
import { BookOpen, CalendarDays, House, LogOut } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { spring } from '../lib/motion'
import type { ViewKey } from '../lib/types'

interface NavItem {
  key: ViewKey
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { key: 'home', label: 'Home', icon: House },
  { key: 'artikel', label: 'Artikel', icon: BookOpen },
  { key: 'jadwal', label: 'Jadwal Kalender', icon: CalendarDays },
]

interface NavbarProps {
  active: ViewKey
  onChange: (view: ViewKey) => void
  email: string | null
  onSignOut: () => void
}

export function Navbar({ active, onChange, email, onSignOut }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-linen/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onChange('home')}
          className="group flex items-center gap-3 rounded-full"
          aria-label="Ke beranda"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-espresso font-serif text-xl text-linen italic">
            J
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-bronze transition-transform group-hover:scale-125" />
          </span>
          <span className="text-left leading-tight">
            <span className="block font-serif text-2xl text-espresso">Jurnal</span>
            <span className="block text-[10px] font-semibold tracking-[0.2em] text-taupe uppercase">
              Jadwal &amp; Artikel
            </span>
          </span>
        </button>

        {/* Account (mobile: stays on first row) */}
        <div className="flex items-center gap-2 md:order-3">
          {email && (
            <span
              className="hidden max-w-[12rem] truncate rounded-full border border-hairline px-3 py-1.5 text-xs text-taupe lg:inline"
              title={email}
            >
              {email}
            </span>
          )}
          <motion.button
            type="button"
            onClick={onSignOut}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            transition={spring}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-taupe transition-colors hover:border-bronze hover:bg-bronze/10 hover:text-bronze"
            aria-label="Keluar"
            title="Keluar"
          >
            <LogOut size={16} strokeWidth={1.75} />
          </motion.button>
        </div>

        {/* Primary navigation */}
        <nav
          aria-label="Navigasi utama"
          className="order-last grid w-full grid-cols-3 gap-1 rounded-full border border-hairline bg-sand/70 p-1 md:order-2 md:flex md:w-auto"
        >
          {NAV_ITEMS.map((item) => (
            <NavButton key={item.key} item={item} active={item.key === active} onClick={() => onChange(item.key)} />
          ))}
        </nav>
      </div>
    </header>
  )
}

function NavButton({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  const Icon = item.icon
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      initial={false}
      animate="rest"
      whileHover="hover"
      whileTap="tap"
      variants={{
        rest: {
          scale: 1,
          backgroundColor: 'rgba(140, 98, 57, 0)',
          borderColor: 'rgba(140, 98, 57, 0)',
          boxShadow: '0 0 0 0 rgba(140, 98, 57, 0)',
        },
        hover: {
          scale: 1.05,
          backgroundColor: active ? 'rgba(140, 98, 57, 0)' : 'rgba(140, 98, 57, 0.12)',
          borderColor: active ? 'rgba(140, 98, 57, 0)' : 'rgba(140, 98, 57, 0.55)',
          boxShadow: '0 10px 22px -12px rgba(140, 98, 57, 0.55)',
        },
        tap: { scale: 0.97 },
      }}
      transition={spring}
      className="group relative flex items-center justify-center gap-2 rounded-full border px-2 py-2 text-[12px] font-semibold tracking-wide whitespace-nowrap sm:px-5 sm:text-[13px]"
    >
      {active && (
        <motion.span
          layoutId="activeNav"
          transition={spring}
          className="absolute inset-0 rounded-full bg-espresso shadow-soft"
        />
      )}
      <Icon
        size={16}
        strokeWidth={1.75}
        className={`relative z-10 hidden shrink-0 transition-colors duration-200 sm:block ${
          active ? 'text-linen' : 'text-taupe group-hover:text-bronze'
        }`}
      />
      <span
        className={`relative z-10 transition-colors duration-200 ${
          active ? 'text-linen' : 'text-espresso group-hover:text-bronze'
        }`}
      >
        {item.label}
      </span>
    </motion.button>
  )
}
