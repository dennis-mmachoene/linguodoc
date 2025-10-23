-- LinguoDoc Supabase Database Schema
-- Run this in your Supabase SQL Editor

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create translations table
CREATE TABLE IF NOT EXISTS translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    original_file_path TEXT NOT NULL,
    target_language TEXT NOT NULL,
    source_language TEXT DEFAULT 'auto',
    translated_url TEXT NOT NULL,
    translated_file_path TEXT NOT NULL,
    enhanced_with_ai BOOLEAN DEFAULT false,
    output_format TEXT DEFAULT 'application/pdf',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_translations_user_id ON translations(user_id);
CREATE INDEX IF NOT EXISTS idx_translations_created_at ON translations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_translations_target_language ON translations(target_language);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE translations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT
    USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE
    USING (auth.uid()::text = id::text);

CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT
    WITH CHECK (auth.uid()::text = id::text);

-- RLS Policies for translations table
CREATE POLICY "Users can view own translations" ON translations
    FOR SELECT
    USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own translations" ON translations
    FOR INSERT
    WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own translations" ON translations
    FOR UPDATE
    USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own translations" ON translations
    FOR DELETE
    USING (auth.uid()::text = user_id::text);

-- Create storage buckets (if not created via code)
-- Note: These are typically created through the Supabase dashboard or code
-- INSERT INTO storage.buckets (id, name, public) VALUES ('original-documents', 'original-documents', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('translated-documents', 'translated-documents', false);

-- Storage policies for original-documents bucket
CREATE POLICY "Users can upload own documents" ON storage.objects
    FOR INSERT
    WITH CHECK (bucket_id = 'original-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view own documents" ON storage.objects
    FOR SELECT
    USING (bucket_id = 'original-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own documents" ON storage.objects
    FOR DELETE
    USING (bucket_id = 'original-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for translated-documents bucket
CREATE POLICY "Users can upload own translated documents" ON storage.objects
    FOR INSERT
    WITH CHECK (bucket_id = 'translated-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view own translated documents" ON storage.objects
    FOR SELECT
    USING (bucket_id = 'translated-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own translated documents" ON storage.objects
    FOR DELETE
    USING (bucket_id = 'translated-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create a view for translation statistics
CREATE OR REPLACE VIEW user_translation_stats AS
SELECT 
    user_id,
    COUNT(*) as total_translations,
    COUNT(DISTINCT target_language) as languages_used,
    MIN(created_at) as first_translation,
    MAX(created_at) as last_translation
FROM translations
GROUP BY user_id;

COMMENT ON TABLE users IS 'Stores user profile information from Clerk authentication';
COMMENT ON TABLE translations IS 'Stores translation history and metadata for each document translation';
COMMENT ON VIEW user_translation_stats IS 'Aggregated statistics for user translation activity';