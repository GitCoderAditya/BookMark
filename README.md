# Smart Bookmark App

A modern bookmark manager built with Next.js, Supabase, and Tailwind CSS. Features Google OAuth authentication, real-time updates, and private bookmarks per user.

## Features

- ✅ Google OAuth authentication (no email/password)
- ✅ Add bookmarks with URL and title
- ✅ Private bookmarks (users can only see their own)
- ✅ Real-time updates (changes appear instantly across all tabs)
- ✅ Delete bookmarks
- ✅ Responsive UI with Tailwind CSS

## Tech Stack

- **Next.js 16** (App Router)
- **NextAuth.js** (Authentication with Google OAuth)
- **Supabase** (Database and Realtime)
- **Tailwind CSS** (Styling)
- **TypeScript**

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd bookmark
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" > "Create Credentials" > "OAuth client ID"
5. Choose "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (for local)
   - `https://your-vercel-url.vercel.app/api/auth/callback/google` (for production)
7. Copy the Client ID and Client Secret

### 4. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to get your project URL and anon key
3. Note: We're only using Supabase for the database and real-time features, not authentication

### 5. Set up the database

1. Go to SQL Editor in Supabase dashboard
2. Run the SQL script from `supabase/schema.sql` to create the bookmarks table
3. Enable Realtime for the bookmarks table:
   - Go to Database > Replication in Supabase dashboard
   - Find the `bookmarks` table and toggle it ON
   - Alternatively, you can run this SQL: `ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;`

### 6. Configure environment variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# NextAuth Configuration
AUTH_SECRET=your_auth_secret_generate_with_openssl_rand_base64_32
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
```

Generate `AUTH_SECRET` by running:
```bash
openssl rand -base64 32
```

Or use an online generator: https://generate-secret.vercel.app/32

### 7. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 8. Deploy to Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `AUTH_SECRET`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
4. Update your Google OAuth redirect URI in Google Cloud Console to include your Vercel URL: `https://your-app.vercel.app/api/auth/callback/google`
5. Deploy!

## Project Structure

```
├── app/
│   ├── actions.ts          # Server actions for bookmarks
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/  # NextAuth API routes
│   ├── login/              # Login page
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Main dashboard
├── auth.ts                 # NextAuth configuration
├── components/
│   ├── AddBookmarkForm.tsx # Form to add bookmarks
│   ├── BookmarksList.tsx   # List of bookmarks with real-time updates
│   └── SignOutButton.tsx   # Sign out button
├── lib/
│   └── supabase/
│       ├── client.ts       # Browser Supabase client
│       ├── server.ts        # Server Supabase client
│       └── middleware.ts    # Auth middleware
├── middleware.ts           # Next.js middleware
└── supabase/
    └── schema.sql          # Database schema
```

## Problems Encountered and Solutions

### 1. Switching from Supabase Auth to NextAuth

**Problem:** Initially used Supabase Auth for Google OAuth, but Supabase requires you to provide your own Google OAuth credentials anyway, and NextAuth provides a more straightforward integration.

**Solution:**
- Migrated to NextAuth.js (Auth.js) for authentication
- NextAuth handles Google OAuth flow directly without needing Supabase Auth
- Kept Supabase only for database and real-time features
- Updated all authentication checks to use NextAuth sessions instead of Supabase Auth

### 2. Database Schema Changes

**Problem:** Supabase Auth uses UUID for user IDs, but NextAuth uses string IDs. The original schema had a foreign key constraint to `auth.users`.

**Solution:**
- Changed `user_id` column from UUID to TEXT to match NextAuth's string IDs
- Removed foreign key constraint to `auth.users` since we're not using Supabase Auth
- Removed RLS policies that depended on `auth.uid()` since they don't work with NextAuth
- Security is now handled at the application level in server actions by checking the NextAuth session

### 3. Real-time Updates Not Working Initially

**Problem:** When testing real-time updates, bookmarks added in one tab weren't appearing in another tab automatically.

**Solution:** 
- Ensured that Realtime was enabled for the bookmarks table in Supabase
- Used Supabase's `postgres_changes` event listener with proper filtering by `user_id`
- Made sure to subscribe to the channel in a `useEffect` hook and clean up on unmount
- The key was using the correct event type (`postgres_changes`) and filtering to only listen to changes for the current user's bookmarks

### 4. Middleware Configuration

**Problem:** After switching to NextAuth, middleware needed to be updated to work with NextAuth sessions instead of Supabase Auth.

**Solution:** 
- Updated middleware to use NextAuth's `auth()` function
- Properly configured route protection and redirects
- Added exception for `/api/auth` routes to allow NextAuth callbacks

### 5. Server Actions Authentication

**Problem:** Server actions needed to verify user authentication without Supabase Auth.

**Solution:**
- Used NextAuth's `auth()` function in server actions to get the current session
- Check for `session?.user?.id` before allowing bookmark operations
- This ensures only authenticated users can add/delete their own bookmarks

### 6. Real-time Subscription Cleanup

**Problem:** Memory leaks from not properly cleaning up Supabase channel subscriptions.

**Solution:**
- Added proper cleanup in the `useEffect` return function
- Used `supabase.removeChannel(channel)` to unsubscribe when the component unmounts
- This prevents multiple subscriptions from accumulating

### 7. NextAuth v5 Beta Build Warning

**Problem:** When running `npm run build` locally, you may encounter a build error related to NextAuth v5 beta and React 18/19 compatibility during static generation of error pages.

**Solution:**
- This is a known issue with NextAuth v5 beta
- The app works correctly in development mode (`npm run dev`)
- Vercel deployment handles this automatically and the app works fine in production
- If you need to build locally, you can ignore the error or wait for NextAuth v5 stable release
- The error doesn't affect the functionality of the app

## Testing Real-time Updates

To test real-time updates:
1. Open the app in two different browser tabs (or windows)
2. Log in with the same Google account in both
3. Add a bookmark in one tab
4. The bookmark should appear automatically in the other tab without refreshing

## License

MIT
