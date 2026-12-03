import { AnimatePresence, motion } from 'framer-motion'
import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'
import { AuthScreen } from './components/AuthScreen'
import { DataProvider } from './components/DataProvider'
import { Navbar } from './components/Navbar'
import { SetupNotice } from './components/SetupNotice'
import { useToast } from './hooks/toastContext'
import { describeError } from './lib/api'
import { supabase } from './lib/supabase'
import type { ViewKey } from './lib/types'
import { ArticlesView } from './views/ArticlesView'
import { CalendarView } from './views/CalendarView'
import { HomeView } from './views/HomeView'

const VIEWS: ViewKey[] = ['home', 'artikel', 'jadwal']
const YEAR = new Date().getFullYear()

function viewFromHash(): ViewKey {
  const hash = window.location.hash.replace('#', '') as ViewKey
  return VIEWS.includes(hash) ? hash : 'home'
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!supabase)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      setAuthReady(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (!supabase) return <SetupNotice />
  if (!authReady) return <SplashScreen />
  if (!session) return <AuthScreen />

  return (
    <DataProvider key={session.user.id}>
      <Shell email={session.user.email ?? null} />
    </DataProvider>
  )
}

function Shell({ email }: { email: string | null }) {
  const toast = useToast()
  const [view, setView] = useState<ViewKey>(viewFromHash)
  const [readingId, setReadingId] = useState<string | null>(null)

  const navigate = useCallback((next: ViewKey) => {
    setView(next)
    if (window.location.hash !== `#${next}`) window.history.pushState(null, '', `#${next}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const onPop = () => setView(viewFromHash())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const signOut = async () => {
    const { error } = await supabase!.auth.signOut()
    if (error) toast.error(`Gagal keluar: ${describeError(error)}`)
  }

  return (
    <div className="min-h-dvh">
      <Navbar active={view} onChange={navigate} email={email} onSignOut={signOut} />
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12 lg:px-8">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <HomeView
              key="home"
              onOpenCalendar={() => navigate('jadwal')}
              onOpenArticles={() => navigate('artikel')}
              onReadArticle={(id) => {
                setReadingId(id)
                navigate('artikel')
              }}
            />
          )}
          {view === 'artikel' && <ArticlesView key="artikel" readingId={readingId} onRead={setReadingId} />}
          {view === 'jadwal' && <CalendarView key="jadwal" />}
        </AnimatePresence>
      </main>
      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-taupe sm:px-6 lg:px-8">
          <span className="font-serif text-base text-espresso italic">Jurnal</span>
          <span className="font-mono tabular-nums">© {YEAR} · Disimpan dengan tenang di Supabase</span>
        </div>
      </footer>
    </div>
  )
}

function SplashScreen() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <motion.span
        animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-espresso font-serif text-3xl text-linen italic"
      >
        J
      </motion.span>
    </div>
  )
}
