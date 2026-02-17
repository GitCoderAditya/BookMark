'use server'

import { createClient } from '@/lib/supabase/server-simple'
import { auth } from '@/auth'
import { revalidatePath } from 'next/cache'

export async function addBookmark(url: string, title: string) {
  const session = await auth()
  if (!session?.user?.email) {
    throw new Error('User not authenticated')
  }

  const supabase = createClient()

  const { error } = await supabase
    .from('bookmarks')
    .insert({
      url,
      title,
      // Use email as the stable per-user key across browsers
      user_id: session.user.email,
    })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/')
}

export async function deleteBookmark(id: string) {
  const session = await auth()
  if (!session?.user?.email) {
    throw new Error('User not authenticated')
  }

  const supabase = createClient()

  const { error } = await supabase
    .from('bookmarks')
    .delete()
    .eq('id', id)
    .eq('user_id', session.user.email)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/')
}
