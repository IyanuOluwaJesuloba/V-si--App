-- Update Vision & Goals model for single vision + track-specific goals
-- Run this in Supabase SQL Editor

-- ============================================================================
-- VISIONS TABLE - Single primary vision per user
-- ============================================================================

-- Add is_primary column
ALTER TABLE visions
ADD COLUMN IF NOT EXISTS is_primary BOOLEAN DEFAULT false;

-- Only allow one primary vision per user
DROP INDEX IF EXISTS idx_one_primary_vision_per_user;
CREATE UNIQUE INDEX idx_one_primary_vision_per_user 
ON visions (user_id) 
WHERE is_primary = true;

-- Add selected tracks (user can enable/disable which tracks they want)
ALTER TABLE visions
ADD COLUMN IF NOT EXISTS active_tracks TEXT[] DEFAULT ARRAY['wisdom', 'relationships', 'purpose', 'health', 'wealth', 'growth', 'contribution', 'adventure'];

-- Comments
COMMENT ON COLUMN visions.is_primary IS 
'User can only have one primary vision statement';

COMMENT ON COLUMN visions.active_tracks IS 
'Which tracks the user has activated for their vision (can customize which 8 tracks to focus on)';

-- ============================================================================
-- GOALS TABLE - Add track association
-- ============================================================================

-- Add track_id column
ALTER TABLE goals
ADD COLUMN IF NOT EXISTS track_id TEXT;

-- Valid track IDs constraint
ALTER TABLE goals
DROP CONSTRAINT IF EXISTS valid_track_id;

ALTER TABLE goals
ADD CONSTRAINT valid_track_id CHECK (
  track_id IN (
    'wisdom', 'relationships', 'purpose', 'health',
    'wealth', 'growth', 'contribution', 'adventure'
  ) OR track_id IS NULL
);

-- Index for faster filtering by track
CREATE INDEX IF NOT EXISTS idx_goals_track_id ON goals(track_id);
CREATE INDEX IF NOT EXISTS idx_goals_user_track ON goals(user_id, track_id);

-- Comment
COMMENT ON COLUMN goals.track_id IS 
'Which life track this goal belongs to (aligns with the 8 transformative tracks)';

-- ============================================================================
-- MIGRATION - Convert existing data
-- ============================================================================

-- Mark first vision as primary for existing users
UPDATE visions
SET is_primary = true
WHERE id IN (
  SELECT DISTINCT ON (user_id) id 
  FROM visions 
  ORDER BY user_id, created_at ASC
);

-- Ensure active_tracks is set for all visions
UPDATE visions
SET active_tracks = ARRAY['wisdom', 'relationships', 'purpose', 'health', 'wealth', 'growth', 'contribution', 'adventure']
WHERE active_tracks IS NULL OR active_tracks = '{}';

-- ============================================================================
-- HELPER VIEWS
-- ============================================================================

-- View to see user's primary vision with goal counts per track
CREATE OR REPLACE VIEW user_vision_overview AS
SELECT 
  v.user_id,
  v.id as vision_id,
  v.title as vision_statement,
  v.active_tracks,
  v.image_url,
  v.created_at,
  (
    SELECT json_object_agg(
      track_id, 
      (SELECT COUNT(*) FROM goals WHERE vision_id = v.id AND track_id = track_id)
    )
    FROM unnest(v.active_tracks) AS track_id
  ) as goals_per_track,
  (SELECT COUNT(*) FROM goals WHERE vision_id = v.id) as total_goals
FROM visions v
WHERE v.is_primary = true;

COMMENT ON VIEW user_vision_overview IS 
'Shows each user primary vision with goal counts by track';

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Check the schema changes
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name IN ('visions', 'goals')
  AND column_name IN ('is_primary', 'active_tracks', 'track_id')
ORDER BY table_name, column_name;

-- Check constraints
SELECT
  tc.table_name,
  tc.constraint_name,
  tc.constraint_type,
  cc.check_clause
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.check_constraints cc 
  ON tc.constraint_name = cc.constraint_name
WHERE tc.table_name IN ('visions', 'goals')
  AND tc.constraint_type IN ('CHECK', 'UNIQUE')
ORDER BY tc.table_name;

-- Check indexes
SELECT
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename IN ('visions', 'goals')
  AND indexname LIKE '%track%' OR indexname LIKE '%primary%'
ORDER BY tablename, indexname;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ Vision model updated successfully!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Changes:';
  RAISE NOTICE '  ✓ Visions: Added is_primary (one per user)';
  RAISE NOTICE '  ✓ Visions: Added active_tracks (customizable)';
  RAISE NOTICE '  ✓ Goals: Added track_id (8 life tracks)';
  RAISE NOTICE '  ✓ Indexes: Added for performance';
  RAISE NOTICE '  ✓ View: user_vision_overview created';
  RAISE NOTICE '';
  RAISE NOTICE 'Next: Update app code to use new model';
  RAISE NOTICE '========================================';
END $$;
