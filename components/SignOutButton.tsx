'use client'

import { signOut } from 'next-auth/react'

export default function SignOutButton() {
  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' })
  }

  return (
    <button
      onClick={handleSignOut}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-600/80 bg-slate-900/70 px-3.5 py-1.5 text-xs font-medium text-slate-200 shadow-sm shadow-black/40 transition-all hover:border-red-400/70 hover:bg-red-500/10 hover:text-red-100"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/90 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
      Sign out
    </button>
  )
}
