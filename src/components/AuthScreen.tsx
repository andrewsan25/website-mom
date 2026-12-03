import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, KeyRound, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { describeError } from '../lib/api'
import { spring } from '../lib/motion'
import { getSupabase } from '../lib/supabase'
import { Button } from './Button'

type Mode = 'masuk' | 'daftar'

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>('masuk')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (!email.trim() || password.length < 6) {
      setError('Masukkan email yang valid dan kata sandi minimal 6 karakter.')
      return
    }
    setBusy(true)
    try {
      const auth = getSupabase().auth
      if (mode === 'masuk') {
        const { error: err } = await auth.signInWithPassword({ email: email.trim(), password })
        if (err) throw err
      } else {
        const { data, error: err } = await auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        })
        if (err) throw err
        if (!data.session) {
          setNotice('Akun dibuat. Silakan periksa email Anda untuk konfirmasi, lalu masuk.')
          setMode('masuk')
        }
      }
    } catch (err) {
      const message = describeError(err)
      setError(message === 'Invalid login credentials' ? 'Email atau kata sandi tidak sesuai.' : message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="paper-grain flex min-h-dvh items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <span className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-espresso font-serif text-3xl text-linen italic">
            J
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-bronze" />
          </span>
          <h1 className="font-serif text-5xl text-espresso">Jurnal</h1>
          <p className="mt-2 text-taupe">Jadwal harian dan catatan editorial, dalam satu ruang tenang.</p>
        </div>

        <div className="rounded-3xl border border-hairline-strong bg-sand p-7 shadow-lift sm:p-8">
          <div className="relative mb-6 grid grid-cols-2 rounded-full border border-hairline bg-linen-deep p-1">
            {(['masuk', 'daftar'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m)
                  setError(null)
                }}
                className={`relative rounded-full py-2 text-sm font-semibold capitalize transition-colors ${
                  mode === m ? 'text-linen' : 'text-taupe hover:text-bronze'
                }`}
              >
                {mode === m && (
                  <motion.span layoutId="authTab" transition={spring} className="absolute inset-0 rounded-full bg-espresso" />
                )}
                <span className="relative z-10">{m === 'masuk' ? 'Masuk' : 'Daftar'}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="auth-email" className="label">
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-taupe" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="field pl-11!"
                />
              </div>
            </div>
            <div>
              <label htmlFor="auth-password" className="label">
                Kata Sandi
              </label>
              <div className="relative">
                <KeyRound size={16} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-taupe" />
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="field pl-11!"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {(error || notice) && (
                <motion.p
                  key={error ?? notice}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`rounded-xl px-3 py-2 text-sm ${error ? 'bg-rust/10 text-rust' : 'bg-bronze/10 text-bronze'}`}
                  role={error ? 'alert' : 'status'}
                >
                  {error ?? notice}
                </motion.p>
              )}
            </AnimatePresence>

            <Button type="submit" loading={busy} className="w-full py-3!" icon={<ArrowRight size={16} />}>
              {mode === 'masuk' ? 'Masuk ke Jurnal' : 'Buat Akun'}
            </Button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs text-taupe">Data Anda tersimpan aman dan hanya dapat diakses oleh Anda.</p>
      </motion.div>
    </div>
  )
}
