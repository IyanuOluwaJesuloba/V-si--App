-- Add CASCADE DELETE to all foreign keys
-- This ensures that when a user is deleted, all their data is automatically deleted too
-- Run this in Supabase SQL Editor

-- ============================================================================
-- STEP 1: Add CASCADE to visions table
-- ============================================================================

ALTER TABLE visions 
DROP CONSTRAINT IF EXISTS visions_user_id_fkey,
ADD CONSTRAINT visions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

COMMENT ON CONSTRAINT visions_user_id_fkey ON visions IS 
'Cascade delete: When user is deleted, their visions are automatically deleted';

-- ============================================================================
-- STEP 2: Add CASCADE to goals table
-- ============================================================================

ALTER TABLE goals 
DROP CONSTRAINT IF EXISTS goals_user_id_fkey,
ADD CONSTRAINT goals_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Also cascade delete goals when vision is deleted
ALTER TABLE goals
DROP CONSTRAINT IF EXISTS goals_vision_id_fkey,
ADD CONSTRAINT goals_vision_id_fkey
FOREIGN KEY (vision_id) REFERENCES visions(id) ON DELETE CASCADE;

COMMENT ON CONSTRAINT goals_user_id_fkey ON goals IS 
'Cascade delete: When user is deleted, their goals are automatically deleted';

COMMENT ON CONSTRAINT goals_vision_id_fkey ON goals IS 
'Cascade delete: When vision is deleted, its goals are automatically deleted';

-- ============================================================================
-- STEP 3: Add CASCADE to actions table
-- ============================================================================

ALTER TABLE actions 
DROP CONSTRAINT IF EXISTS actions_user_id_fkey,
ADD CONSTRAINT actions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Also cascade delete actions when goal is deleted
ALTER TABLE actions
DROP CONSTRAINT IF EXISTS actions_goal_id_fkey,
ADD CONSTRAINT actions_goal_id_fkey
FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE;

COMMENT ON CONSTRAINT actions_user_id_fkey ON actions IS 
'Cascade delete: When user is deleted, their actions are automatically deleted';

COMMENT ON CONSTRAINT actions_goal_id_fkey ON actions IS 
'Cascade delete: When goal is deleted, its actions are automatically deleted';

-- ============================================================================
-- VERIFICATION: Check all foreign key constraints
-- ============================================================================

SELECT 
    conrelid::regclass AS table_name,
    conname AS constraint_name,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE contype = 'f'
  AND connamespace = 'public'::regnamespace
  AND (conrelid::regclass::text IN ('visions', 'goals', 'actions'))
ORDER BY table_name, constraint_name;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

DO $$ 
BEGIN 
    RAISE NOTICE '✅ CASCADE DELETE constraints added successfully!';
    RAISE NOTICE '';
    RAISE NOTICE 'Now you can delete users from the Supabase dashboard and all their data will be automatically deleted:';
    RAISE NOTICE '  • Visions → Goals → Actions (cascade chain)';
    RAISE NOTICE '  • User deletion triggers deletion of all related data';
    RAISE NOTICE '';
    RAISE NOTICE 'To test: Try deleting a user from Authentication > Users';
END $$;
