'use client'

import { useState } from 'react'
import { addBookmark } from '@/app/actions'

export default function AddBookmarkForm() {
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    
    if (!url.trim() || !title.trim()) {
      setError('Please fill in both URL and title')
      return
    }

    // Basic URL validation
    try {
      new URL(url)
    } catch {
      setError('Please enter a valid URL')
      return
    }

    setLoading(true)
    try {
      await addBookmark(url, title)
      setUrl('')
      setTitle('')
      // Notify other components (like the list) to refresh immediately
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('bookmarks:changed'))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add bookmark')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="mb-1 space-y-1.5">
        <h3 className="text-lg font-semibold text-slate-50">Add a new bookmark</h3>
        <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
          URL &amp; title · private to you
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-100 shadow-[0_18px_45px_rgba(248,113,113,0.35)]">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="url"
          className="block text-xs font-medium uppercase tracking-[0.18em] text-slate-300"
        >
          URL
        </label>
        <input
          id="url"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/article"
          className="w-full rounded-xl border border-slate-600/80 bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-50 shadow-inner shadow-black/40 outline-none ring-0 transition-all placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/70"
          required
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="title"
          className="block text-xs font-medium uppercase tracking-[0.18em] text-slate-300"
        >
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Quick description you'll recognize later"
          className="w-full rounded-xl border border-slate-600/80 bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-50 shadow-inner shadow-black/40 outline-none ring-0 transition-all placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/70"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(59,130,246,0.65)] transition-all hover:shadow-[0_22px_60px_rgba(56,189,248,0.9)] hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? 'Adding…' : 'Save bookmark'}
      </button>
    </form>
  )
}
