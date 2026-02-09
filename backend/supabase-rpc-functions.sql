-- Supabase RPC Functions for Lexio
-- Run this in your Supabase SQL Editor after the main schema

-- Function to increment documents created count
CREATE OR REPLACE FUNCTION increment_documents_created(user_id UUID)
RETURNS void AS $$
DECLARE
  current_count int;
BEGIN
  SELECT COALESCE((usage->>'documentsCreated')::int, 0) INTO current_count
  FROM public.profiles
  WHERE id = user_id;
  
  UPDATE public.profiles
  SET 
    usage = jsonb_set(
      COALESCE(usage, '{}'::jsonb),
      '{documentsCreated}',
      to_jsonb(current_count + 1)
    ),
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to increment words processed
CREATE OR REPLACE FUNCTION increment_words_processed(user_id UUID, words int)
RETURNS void AS $$
DECLARE
  current_count int;
BEGIN
  SELECT COALESCE((usage->>'wordsProcessed')::int, 0) INTO current_count
  FROM public.profiles
  WHERE id = user_id;
  
  UPDATE public.profiles
  SET 
    usage = jsonb_set(
      COALESCE(usage, '{}'::jsonb),
      '{wordsProcessed}',
      to_jsonb(current_count + words)
    ),
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to increment AI suggestions used
CREATE OR REPLACE FUNCTION increment_ai_suggestions_used(user_id UUID)
RETURNS void AS $$
DECLARE
  current_count int;
BEGIN
  SELECT COALESCE((usage->>'aiSuggestionsUsed')::int, 0) INTO current_count
  FROM public.profiles
  WHERE id = user_id;
  
  UPDATE public.profiles
  SET 
    usage = jsonb_set(
      COALESCE(usage, '{}'::jsonb),
      '{aiSuggestionsUsed}',
      to_jsonb(current_count + 1)
    ),
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get document statistics
CREATE OR REPLACE FUNCTION get_document_stats(user_id UUID)
RETURNS TABLE (
  total_documents bigint,
  total_words bigint,
  avg_readability double precision,
  total_suggestions bigint,
  accepted_suggestions bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::bigint AS total_documents,
    COALESCE(SUM(d.word_count), 0)::bigint AS total_words,
    COALESCE(AVG((d.analytics->>'fleschKincaidScore')::double precision), 0)::double precision AS avg_readability,
    COALESCE(SUM(ARRAY_LENGTH(d.suggestions::jsonb, 1)), 0)::bigint AS total_suggestions,
    0::bigint AS accepted_suggestions
  FROM public.documents d
  WHERE d.user_id = get_document_stats.user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update last active timestamp
CREATE OR REPLACE FUNCTION update_last_active(user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.profiles
  SET 
    usage = jsonb_set(
      COALESCE(usage, '{}'::jsonb),
      '{lastActive}',
      to_jsonb(NOW()::text)
    ),
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql;
