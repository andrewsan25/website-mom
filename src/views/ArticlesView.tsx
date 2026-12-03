import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Feather, PenLine, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { useState, type FormEvent } from 'react'
import { Button } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Modal } from '../components/Modal'
import { ArticleSkeleton } from '../components/Skeleton'
import { useArticleStore } from '../hooks/stores'
import { fadeUp, spring } from '../lib/motion'
import { LOCALE, readingTime } from '../lib/time'
import type { Article } from '../lib/types'

interface ArticlesViewProps {
  readingId: string | null
  onRead: (id: string | null) => void
}

export function ArticlesView({ readingId, onRead }: ArticlesViewProps) {
  const { articles, loading, create, remove } = useArticleStore()
  const [writerSession, setWriterSession] = useState(0)
  const [writerOpen, setWriterOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [lastRead, setLastRead] = useState<Article | null>(null)

  const reading = articles.find((a) => a.id === readingId) ?? null
  if (reading && reading !== lastRead) setLastRead(reading)
  const shown = reading ?? lastRead

  const [featured, ...rest] = articles

  return (
    <motion.div {...fadeUp} transition={{ duration: 0.35 }} className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-hairline pb-8">
        <div className="max-w-2xl">
          <p className="eyebrow mb-2">Artikel</p>
          <h1 className="font-serif text-5xl leading-[1.05] text-espresso sm:text-6xl">
            Catatan yang <span className="text-taupe italic">pelan & jernih.</span>
          </h1>
          <p className="mt-3 text-taupe">
            Ruang menulis untuk refleksi, resep, kenangan, dan hal-hal kecil yang layak diingat.
          </p>
        </div>
        <motion.button
          type="button"
          onClick={() => {
            setWriterSession((n) => n + 1)
            setWriterOpen(true)
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          transition={spring}
          className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-linen hover:shadow-warm"
        >
          <PenLine size={16} /> Tulis Artikel
        </motion.button>
      </header>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <ArticleSkeleton count={4} />
        </div>
      ) : articles.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-hairline-strong bg-sand/50 px-6 py-20 text-center">
          <Feather size={26} strokeWidth={1.4} className="mb-4 text-bronze" />
          <p className="font-serif text-3xl text-espresso">Halaman masih kosong.</p>
          <p className="mt-2 max-w-sm text-taupe">Setiap jurnal dimulai dari satu kalimat. Tuliskan yang pertama.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {featured && <ArticleCard article={featured} featured onOpen={() => onRead(featured.id)} />}
          {rest.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              <AnimatePresence initial={false}>
                {rest.map((a) => (
                  <ArticleCard key={a.id} article={a} onOpen={() => onRead(a.id)} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      {/* Reader */}
      <Modal
        open={reading !== null}
        onClose={() => onRead(null)}
        eyebrow={shown ? `${format(new Date(shown.created_at), 'EEEE, d MMMM yyyy', { locale: LOCALE })}` : ''}
        title={shown?.title ?? ''}
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button
              variant="danger"
              icon={<Trash2 size={15} />}
              disabled={!reading || reading.id.startsWith('temp-')}
              onClick={() => setConfirmOpen(true)}
            >
              Hapus
            </Button>
            <Button variant="ghost" onClick={() => onRead(null)}>
              Tutup
            </Button>
          </>
        }
      >
        {shown && (
          <article>
            <p className="mb-5 font-mono text-[11px] tracking-wide text-taupe uppercase">
              {readingTime(shown.content)} menit baca
            </p>
            {shown.excerpt && (
              <p className="mb-6 border-l-2 border-bronze/60 pl-4 font-serif text-xl leading-relaxed text-taupe italic">
                {shown.excerpt}
              </p>
            )}
            <div className="text-[1.0625rem] leading-[1.85] whitespace-pre-line break-words text-espresso">
              {shown.content}
            </div>
          </article>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus artikel ini?"
        message={`“${shown?.title ?? ''}” akan dihapus secara permanen dan tidak dapat dikembalikan.`}
        onConfirm={() => {
          if (reading) {
            const id = reading.id
            onRead(null)
            void remove(id)
          }
        }}
        onClose={() => setConfirmOpen(false)}
      />

      {writerSession > 0 && (
        <ArticleWriter
          key={writerSession}
          open={writerOpen}
          onClose={() => setWriterOpen(false)}
          onSubmit={(input) => void create(input)}
        />
      )}
    </motion.div>
  )
}

function ArticleCard({ article, featured, onOpen }: { article: Article; featured?: boolean; onOpen: () => void }) {
  const saving = article.id.startsWith('temp-')
  return (
    <motion.button
      type="button"
      layout
      onClick={onOpen}
      disabled={saving}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: saving ? 0.6 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={saving ? undefined : { y: -4 }}
      transition={spring}
      className={`group flex w-full flex-col rounded-3xl border border-hairline-strong bg-sand text-left transition-[border-color,box-shadow] hover:border-bronze/50 hover:shadow-lift ${
        featured ? 'p-7 sm:p-10' : 'p-7'
      }`}
    >
      <span className="flex items-center gap-3 font-mono text-[11px] tracking-wide text-taupe uppercase">
        <span>{format(new Date(article.created_at), 'd MMM yyyy', { locale: LOCALE })}</span>
        <span className="h-px w-6 bg-hairline-strong" />
        <span>{saving ? 'menyimpan…' : `${readingTime(article.content)} menit baca`}</span>
        {featured && <span className="ml-auto rounded-full bg-espresso px-2.5 py-1 text-[10px] text-linen">Terbaru</span>}
      </span>
      <span
        className={`mt-4 font-serif leading-[1.1] text-espresso transition-colors group-hover:text-bronze ${
          featured ? 'text-4xl sm:text-5xl' : 'text-3xl'
        }`}
      >
        {article.title}
      </span>
      <span className={`mt-3 text-taupe leading-relaxed ${featured ? 'line-clamp-3 max-w-3xl text-base' : 'line-clamp-3 text-sm'}`}>
        {article.excerpt || article.content}
      </span>
      <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-espresso transition-colors group-hover:text-bronze">
        Baca <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </motion.button>
  )
}

const WRITER_FORM = 'article-form'

function ArticleWriter({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (input: { title: string; excerpt: string | null; content: string }) => void
}) {
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const titleError = submitted && !title.trim()
  const contentError = submitted && !content.trim()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!title.trim() || !content.trim()) return
    onSubmit({ title: title.trim(), excerpt: excerpt.trim() || null, content: content.trim() })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Tulisan Baru"
      title="Tulis Artikel"
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form={WRITER_FORM} icon={<Feather size={15} />}>
            Terbitkan
          </Button>
        </>
      }
    >
      <form id={WRITER_FORM} onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="article-title" className="label">
            Judul
          </label>
          <input
            id="article-title"
            autoFocus
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul yang tenang dan jelas"
            className={`field font-serif text-2xl! ${titleError ? 'border-rust!' : ''}`}
          />
          {titleError && <p className="mt-1.5 text-xs text-rust">Judul wajib diisi.</p>}
        </div>
        <div>
          <label htmlFor="article-excerpt" className="label">
            Ringkasan <span className="normal-case tracking-normal text-taupe/70">(opsional)</span>
          </label>
          <input
            id="article-excerpt"
            value={excerpt}
            maxLength={400}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Satu kalimat pengantar"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="article-content" className="label">
            Isi Tulisan
          </label>
          <textarea
            id="article-content"
            value={content}
            maxLength={50000}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            placeholder="Mulai menulis…"
            className={`field resize-y leading-[1.8] ${contentError ? 'border-rust!' : ''}`}
          />
          <div className="mt-1.5 flex justify-between text-xs">
            <span className="text-rust">{contentError ? 'Isi tulisan wajib diisi.' : ''}</span>
            <span className="font-mono tabular-nums text-taupe">
              {content.trim() ? content.trim().split(/\s+/).length : 0} kata
            </span>
          </div>
        </div>
      </form>
    </Modal>
  )
}
