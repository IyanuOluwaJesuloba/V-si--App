-- Add CASCADE DELETE to all foreign keys
-- This ensures that when a user is deleted, all their data is automatically cleaned up
-- Run this in Supabase SQL Editor

-- ============================================================================
-- VISIONS TABLE
-- ============================================================================

-- Drop existing constraint and add with CASCADE
ALTER TABLE visions 
DROP CONSTRAINT IF EXISTS visions_user_id_fkey;

ALTER TABLE visions 
ADD CONSTRAINT visions_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES auth.users(id) 
ON DELETE CASCADE;

COMMENT ON CONSTRAINT visions_user_id_fkey ON visions IS 
'Automatically delete visions when user is deleted';

-- ============================================================================
-- GOALS TABLE
-- ============================================================================

-- Drop existing constraint and add with CASCADE
ALTER TABLE goals 
DROP CONSTRAINT IF EXISTS goals_user_id_fkey;

ALTER TABLE goals 
ADD CONSTRAINT goals_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES auth.users(id) 
ON DELETE CASCADE;

-- Also add CASCADE for vision_id (when a vision is deleted, delete its goals)
ALTER TABLE goals 
DROP CONSTRAINT IF EXISTS goals_vision_id_fkey;

ALTER TABLE goals 
ADD CONSTRAINT goals_vision_id_fkey 
FOREIGN KEY (vision_id) 
REFERENCES visions(id) 
ON DELETE CASCADE;

COMMENT ON CONSTRAINT goals_user_id_fkey ON goals IS 
'Automatically delete goals when user is deleted';

COMMENT ON CONSTRAINT goals_vision_id_fkey ON goals IS 
'Automatically delete goals when vision is deleted';

-- ============================================================================
-- ACTIONS TABLE
-- ============================================================================

-- Drop existing constraint and add with CASCADE
ALTER TABLE actions 
DROP CONSTRAINT IF EXISTS actions_user_id_fkey;

ALTER TABLE actions 
ADD CONSTRAINT actions_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES auth.users(id) 
ON DELETE CASCADE;

-- Also add CASCADE for goal_id (when a goal is deleted, delete its actions)
ALTER TABLE actions 
DROP CONSTRAINT IF EXISTS actions_goal_id_fkey;

ALTER TABLE actions 
ADD CONSTRAINT actions_goal_id_fkey 
FOREIGN KEY (goal_id) 
REFERENCES goals(id) 
ON DELETE CASCADE;

COMMENT ON CONSTRAINT actions_user_id_fkey ON actions IS 
'Automatically delete actions when user is deleted';

COMMENT ON CONSTRAINT actions_goal_id_fkey ON actions IS 
'Automatically delete actions when goal is deleted';

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- View all foreign key constraints to verify CASCADE is set
SELECT
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
JOIN information_schema.referential_constraints AS rc
    ON rc.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name IN ('visions', 'goals', 'actions')
ORDER BY tc.table_name, kcu.column_name;

-- Expected output:
-- All rows should show delete_rule = 'CASCADE'

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

DO $$
BEGIN
    RAISE NOTICE '✅ CASCADE DELETE constraints added successfully!';
    RAISE NOTICE '📝 Now you can delete users from the dashboard without errors.';
    RAISE NOTICE '🗑️  Deleting a user will automatically delete:';
    RAISE NOTICE '   - All their visions';
    RAISE NOTICE '   - All their goals';
    RAISE NOTICE '   - All their actions';
END $$;
