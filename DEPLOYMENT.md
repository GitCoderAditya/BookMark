# Deployment Checklist

## Pre-Deployment Steps

### 1. Google OAuth Setup
- [ ] Go to [Google Cloud Console](https://console.cloud.google.com/)
- [ ] Create a new project or select existing one
- [ ] Enable Google+ API
- [ ] Create OAuth 2.0 Client ID (Web application)
- [ ] Add authorized redirect URIs:
  - `http://localhost:3000/api/auth/callback/google` (local)
  - `https://your-app.vercel.app/api/auth/callback/google` (production)
- [ ] Copy Client ID and Client Secret

### 2. Supabase Setup
- [ ] Create Supabase project
- [ ] Run `supabase/schema.sql` in SQL Editor
- [ ] Enable Realtime for `bookmarks` table (Database > Replication)
- [ ] Get project URL and anon key from Settings > API

### 3. Environment Variables
- [ ] Create `.env.local` for local development:
  ```
  NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
  AUTH_SECRET=your_auth_secret_generate_with_openssl_rand_base64_32
  GOOGLE_CLIENT_ID=your_google_oauth_client_id
  GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
  ```
- [ ] Generate AUTH_SECRET: `openssl rand -base64 32`

### 4. Local Testing
- [ ] Run `npm install`
- [ ] Run `npm run dev`
- [ ] Test Google OAuth login
- [ ] Test adding bookmarks
- [ ] Test deleting bookmarks
- [ ] Test real-time updates (open two tabs)

### 5. GitHub Setup
- [ ] Initialize git repository: `git init`
- [ ] Create `.gitignore` (already included)
- [ ] Commit code: `git add .` and `git commit -m "Initial commit"`
- [ ] Create GitHub repository
- [ ] Push code: `git remote add origin <repo-url>` and `git push -u origin main`

### 6. Vercel Deployment
- [ ] Go to [vercel.com](https://vercel.com) and sign in
- [ ] Click "Add New Project"
- [ ] Import your GitHub repository
- [ ] Add environment variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `AUTH_SECRET`
  - `GOOGLE_CLIENT_ID`
  - `GOOGLE_CLIENT_SECRET`
- [ ] Click "Deploy"
- [ ] Update Google OAuth redirect URI in Google Cloud Console with your Vercel URL

### 7. Post-Deployment Testing
- [ ] Test Google OAuth login on production URL
- [ ] Test adding bookmarks
- [ ] Test deleting bookmarks
- [ ] Test real-time updates across tabs
- [ ] Verify bookmarks are private per user

## Troubleshooting

### OAuth Not Working
- Verify redirect URLs match exactly in Google Cloud Console: `https://your-domain.com/api/auth/callback/google`
- Check that Google OAuth credentials (GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET) are correct
- Ensure AUTH_SECRET is set (required for NextAuth)
- Check browser console and server logs for specific error messages

### Real-time Not Working
- Verify Realtime is enabled for `bookmarks` table
- Check browser console for errors
- Ensure RLS policies are correct

### Build Errors
- Check that all dependencies are in `package.json`
- Verify TypeScript types are correct
- Check Vercel build logs for specific errors
