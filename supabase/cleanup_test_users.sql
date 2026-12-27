-- Clean up test users and their data
-- Run this AFTER running add_cascade_delete.sql
-- This will delete all test users safely

-- ============================================================================
-- STEP 1: View all users and their data counts (for confirmation)
-- ============================================================================

SELECT 
    u.email,
    u.id,
    u.created_at,
    (SELECT COUNT(*) FROM visions WHERE user_id = u.id) as visions,
    (SELECT COUNT(*) FROM goals WHERE user_id = u.id) as goals,
    (SELECT COUNT(*) FROM actions WHERE user_id = u.id) as actions
FROM auth.users u
ORDER BY u.created_at DESC;

-- ============================================================================
-- STEP 2: Delete specific test user (if you want to delete one by one)
-- ============================================================================

-- Uncomment and replace the email to delete a specific user:
-- DELETE FROM auth.users WHERE email = 'theowoseniiyanuoluwa@gmail.com';

-- ============================================================================
-- STEP 3: Delete ALL test users (DANGEROUS - only use in development!)
-- ============================================================================

-- ⚠️ WARNING: This will delete ALL users!
-- Only uncomment this if you want to completely reset for testing:

/*
DO $$
DECLARE
    deleted_count integer;
BEGIN
    -- Count users before deletion
    SELECT COUNT(*) INTO deleted_count FROM auth.users;
    
    -- Delete all users (CASCADE will handle related data)
    DELETE FROM auth.users;
    
    RAISE NOTICE '✅ Deleted % users and all their related data', deleted_count;
END $$;
*/

-- ============================================================================
-- STEP 4: Verify deletion
-- ============================================================================

SELECT 
    'Users' as table_name, COUNT(*) as count FROM auth.users
UNION ALL
SELECT 'Visions', COUNT(*) FROM visions
UNION ALL
SELECT 'Goals', COUNT(*) FROM goals
UNION ALL
SELECT 'Actions', COUNT(*) FROM actions;

-- Expected result after cleanup: All counts should be 0
