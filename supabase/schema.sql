-- Create bookmarks table
-- Note: user_id is TEXT because NextAuth uses string IDs, not UUIDs
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Note: Row Level Security is handled at the application level
-- since we're using NextAuth instead of Supabase Auth
-- Security is enforced in server actions by checking the session

-- Enable Realtime for bookmarks table
-- Note: You may need to enable this through the Supabase dashboard UI
-- Go to Database > Replication and toggle the bookmarks table ON
-- Or run: ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS bookmarks_user_id_idx ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS bookmarks_created_at_idx ON bookmarks(created_at DESC);
