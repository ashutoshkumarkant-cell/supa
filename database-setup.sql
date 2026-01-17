-- Supabase Database Setup Script
-- Run this in your Supabase SQL Editor

-- Create the clothing_submissions table
CREATE TABLE IF NOT EXISTS clothing_submissions (
    id BIGSERIAL PRIMARY KEY,
    thread_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'other')),
    age INTEGER NOT NULL CHECK (age > 0 AND age <= 120),
    cloth_name TEXT NOT NULL,
    cloth_photo_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on thread_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_thread_id ON clothing_submissions(thread_id);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_created_at ON clothing_submissions(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE clothing_submissions ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to read (view) submissions
CREATE POLICY "Allow public read access" ON clothing_submissions
    FOR SELECT
    USING (true);

-- Policy: Allow anyone to insert (submit) new entries
CREATE POLICY "Allow public insert access" ON clothing_submissions
    FOR INSERT
    WITH CHECK (true);

-- Note: Update and Delete policies are not created for security
-- Only admins with service role key can modify/delete data

-- Optional: Create a function to automatically clean up old entries (optional)
-- Uncomment if you want to auto-delete entries older than 30 days
/*
CREATE OR REPLACE FUNCTION cleanup_old_submissions()
RETURNS void AS $$
BEGIN
    DELETE FROM clothing_submissions
    WHERE created_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;
*/
