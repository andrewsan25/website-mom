import { motion, type HTMLMotionProps } from 'framer-motion'
import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { spring } from '../lib/motion'

type Variant = 'primary' | 'ghost' | 'danger'

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  loading?: boolean
  icon?: ReactNode
  children: ReactNode
}

const STYLES: Record<Variant, string> = {
  primary: 'bg-espresso text-linen border-espresso hover:shadow-warm',
  ghost: 'bg-transparent text-espresso border-hairline-strong hover:border-bronze hover:text-bronze hover:bg-bronze/10',
  danger: 'bg-transparent text-rust border-rust/30 hover:bg-rust/10 hover:border-rust',
}

export function Button({ variant = 'primary', loading, icon, children, className = '', disabled, ...rest }: ButtonProps) {
  const isDisabled = disabled || loading
  return (
    <motion.button
      type="button"
      whileHover={isDisabled ? undefined : { scale: 1.03 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={spring}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold tracking-wide transition-[background-color,border-color,color,box-shadow,opacity] duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${STYLES[variant]} ${className}`}
      {...rest}
    >
      {loading ? <LoaderCircle size={16} className="animate-spin" /> : icon}
      {children}
    </motion.button>
  )
}
