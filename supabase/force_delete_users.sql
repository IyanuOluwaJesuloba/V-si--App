-- Force delete all test users
-- This handles ALL tables including profiles

-- ============================================================================
-- STEP 1: Find out what user IDs we're deleting
-- ============================================================================

DO $$
DECLARE
    user_record RECORD;
    deleted_count INTEGER := 0;
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '🔍 Starting user deletion process...';
    RAISE NOTICE '========================================';
    
    -- Delete each user and their data
    FOR user_record IN 
        SELECT id, email FROM auth.users ORDER BY created_at
    LOOP
        RAISE NOTICE '';
        RAISE NOTICE '🗑️  Deleting user: %', user_record.email;
        RAISE NOTICE '    ID: %', user_record.id;
        
        -- Delete from public schema tables (our app data)
        DELETE FROM actions WHERE user_id = user_record.id;
        RAISE NOTICE '    ✓ Deleted actions';
        
        DELETE FROM goals WHERE user_id = user_record.id;
        RAISE NOTICE '    ✓ Deleted goals';
        
        DELETE FROM visions WHERE user_id = user_record.id;
        RAISE NOTICE '    ✓ Deleted visions';
        
        -- Delete from profiles table (this was blocking deletion!)
        DELETE FROM profiles WHERE id = user_record.id;
        RAISE NOTICE '    ✓ Deleted profile';
        
        -- Now safe to delete from auth.users
        DELETE FROM auth.users WHERE id = user_record.id;
        RAISE NOTICE '    ✓ Deleted auth user';
        
        deleted_count := deleted_count + 1;
        RAISE NOTICE '    ✅ Complete!';
    END LOOP;
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ SUCCESS! Deleted % users total', deleted_count;
    RAISE NOTICE '========================================';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '';
        RAISE NOTICE '❌ Error: %', SQLERRM;
        RAISE NOTICE 'SQLSTATE: %', SQLSTATE;
END $$;

-- ============================================================================
-- STEP 2: Verify everything is clean
-- ============================================================================

SELECT 
    'Users' as table_name,
    (SELECT COUNT(*) FROM auth.users) as count
UNION ALL
SELECT 
    'Profiles' as table_name,
    (SELECT COUNT(*) FROM profiles) as count
UNION ALL
SELECT 
    'Visions' as table_name,
    (SELECT COUNT(*) FROM visions) as count
UNION ALL
SELECT 
    'Goals' as table_name,
    (SELECT COUNT(*) FROM goals) as count
UNION ALL
SELECT 
    'Actions' as table_name,
    (SELECT COUNT(*) FROM actions) as count
ORDER BY table_name;
