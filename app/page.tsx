import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import BookmarksList from '@/components/BookmarksList'
import AddBookmarkForm from '@/components/AddBookmarkForm'
import SignOutButton from '@/components/SignOutButton'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const session = await auth()
  
  if (!session?.user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#1d4ed8_0,_#020617_45%,_#020617_100%)]">
      <div className="container mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="inline-flex items-center rounded-full border border-blue-500/40 bg-slate-900/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-blue-100/90">
              Smart Bookmark
            </p>
            <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-slate-50">
              Welcome back,
              <span className="block text-lg font-normal text-slate-300/90 md:inline md:pl-2">
                {session.user.email}
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-300/80">
              Save the links you care about, keep them private to your account, and watch them sync live across your tabs.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-500/40">
              Realtime synced
            </span>
            <SignOutButton />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[minmax(0,_1.3fr)_minmax(0,_1.7fr)]">
          <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/80 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.9)] backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-0 opacity-40">
              <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-sky-500/40 blur-3xl" />
              <div className="absolute -right-24 bottom-0 h-48 w-48 rounded-full bg-indigo-500/40 blur-3xl" />
            </div>
            <div className="relative">
              <AddBookmarkForm />
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/80 p-6 shadow-[0_22px_70px_rgba(15,23,42,0.9)] backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-0 opacity-30">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/60 to-transparent" />
            </div>
            <div className="relative flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-50">Your bookmarks</h2>
                <p className="text-xs text-slate-400/80">
                  Auto-updates in real-time across tabs.
                </p>
              </div>
            </div>
            {/* Use email as the stable identifier across browsers */}
            <BookmarksList userId={session.user.email!} />
          </div>
        </div>
      </div>
    </div>
  )
}
