import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useId, type ReactNode } from 'react'
import { spring } from '../lib/motion'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  eyebrow?: string
  children: ReactNode
  footer?: ReactNode
  maxWidth?: string
}

export function Modal({ open, onClose, title, eyebrow, children, footer, maxWidth = 'max-w-lg' }: ModalProps) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Tutup"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-espresso/35 backdrop-blur-[3px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={spring}
            className={`relative flex max-h-[92dvh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-3xl border border-hairline-strong bg-sand shadow-lift sm:rounded-3xl`}
          >
            <header className="flex items-start justify-between gap-4 border-b border-hairline px-6 pt-6 pb-4 sm:px-7">
              <div>
                {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
                <h2 id={titleId} className="font-serif text-3xl leading-tight text-espresso">
                  {title}
                </h2>
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.08, rotate: 90 }}
                whileTap={{ scale: 0.94 }}
                transition={spring}
                className="mt-1 rounded-full border border-hairline p-2 text-taupe transition-colors hover:border-bronze hover:text-bronze"
                aria-label="Tutup dialog"
              >
                <X size={16} />
              </motion.button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-7">{children}</div>
            {footer && (
              <footer className="flex flex-col-reverse gap-2 border-t border-hairline bg-sand px-6 py-4 sm:flex-row sm:justify-end sm:px-7">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
