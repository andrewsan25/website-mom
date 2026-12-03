import { Database } from 'lucide-react'

export function SetupNotice() {
  return (
    <div className="paper-grain flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-hairline-strong bg-sand p-8 shadow-lift sm:p-10">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-linen-deep text-bronze">
          <Database size={20} strokeWidth={1.5} />
        </div>
        <p className="eyebrow mb-2">Konfigurasi Diperlukan</p>
        <h1 className="font-serif text-4xl leading-tight text-espresso">Hubungkan Supabase terlebih dahulu.</h1>
        <ol className="mt-6 space-y-3 text-sm leading-relaxed text-taupe">
          <li>
            <span className="font-mono text-bronze">01</span> — Salin <code className="font-mono text-espresso">.env.example</code>{' '}
            menjadi <code className="font-mono text-espresso">.env.local</code>.
          </li>
          <li>
            <span className="font-mono text-bronze">02</span> — Isi{' '}
            <code className="font-mono text-espresso">VITE_SUPABASE_URL</code> dan{' '}
            <code className="font-mono text-espresso">VITE_SUPABASE_ANON_KEY</code> dari Project Settings → API.
          </li>
          <li>
            <span className="font-mono text-bronze">03</span> — Jalankan{' '}
            <code className="font-mono text-espresso">supabase/schema.sql</code> di SQL Editor, lalu muat ulang halaman.
          </li>
        </ol>
      </div>
    </div>
  )
}
