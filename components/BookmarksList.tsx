'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { deleteBookmark } from '@/app/actions'

interface Bookmark {
  id: string
  url: string
  title: string
  created_at: string
}

interface BookmarksListProps {
  userId: string
}

export default function BookmarksList({ userId }: BookmarksListProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Initial fetch
    fetchBookmarks()

    // Listen for local bookmark changes (same-tab updates)
    const handleLocalChange = () => {
      fetchBookmarks()
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('bookmarks:changed', handleLocalChange)
    }

    // Set up real-time subscription
    const channel = supabase
      .channel('bookmarks-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('Change received!', payload)
          fetchBookmarks()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
      if (typeof window !== 'undefined') {
        window.removeEventListener('bookmarks:changed', handleLocalChange)
      }
    }
  }, [userId, supabase])

  const fetchBookmarks = async () => {
    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setBookmarks(data || [])
    } catch (error) {
      console.error('Error fetching bookmarks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bookmark?')) {
      return
    }

    try {
      await deleteBookmark(id)
      // The real-time subscription will update the list automatically
    } catch (error) {
      alert('Failed to delete bookmark')
      console.error(error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-slate-400">
        <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-slate-500 border-t-transparent" />
        Loading your bookmarks…
      </div>
    )
  }

  if (bookmarks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700/70 bg-slate-900/40 px-4 py-8 text-center text-sm text-slate-400">
        No bookmarks yet.
        <br />
        <span className="text-slate-300">
          Drop your first favorite link using the form on the left.
        </span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {bookmarks.map((bookmark) => (
        <div
          key={bookmark.id}
          className="group flex items-center justify-between rounded-xl border border-slate-700/70 bg-slate-900/60 p-4 transition-all hover:-translate-y-[1px] hover:border-sky-500/70 hover:bg-slate-900/90 hover:shadow-[0_14px_40px_rgba(15,23,42,0.9)]"
        >
          <div className="min-w-0 flex-1">
            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-[15px] font-semibold text-slate-50 transition-colors group-hover:text-sky-300"
            >
              {bookmark.title}
            </a>
            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block truncate text-xs text-slate-400 group-hover:text-slate-200/90"
            >
              {bookmark.url}
            </a>
            <p className="mt-1 text-[11px] text-slate-500">
              Added {new Date(bookmark.created_at).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
          <button
            onClick={() => handleDelete(bookmark.id)}
            className="ml-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-500/60 bg-red-500/10 text-red-300 transition-all hover:bg-red-500/25 hover:text-red-100"
            title="Delete bookmark"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      ))}
    </div>
  )
}
