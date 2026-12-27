-- Proper way to delete users in Supabase
-- This handles both auth and data deletion

-- ============================================================================
-- DELETE MULTIPLE USERS AT ONCE
-- ============================================================================

DO $$
DECLARE
    user_record RECORD;
    deleted_count INTEGER := 0;
BEGIN
    -- Loop through all users and delete them
    FOR user_record IN 
        SELECT id, email FROM auth.users
    LOOP
        RAISE NOTICE '�️  Deleting user: % (ID: %)', user_record.email, user_record.id;
        
        -- Delete user data (CASCADE will handle related data)
        DELETE FROM actions WHERE user_id = user_record.id;
        DELETE FROM goals WHERE user_id = user_record.id;
        DELETE FROM visions WHERE user_id = user_record.id;
        
        -- Delete from auth
        DELETE FROM auth.users WHERE id = user_record.id;
        
        deleted_count := deleted_count + 1;
        RAISE NOTICE '✅ Deleted: %', user_record.email;
    END LOOP;
    
    RAISE NOTICE '';
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ COMPLETED! Deleted % users total', deleted_count;
    RAISE NOTICE '========================================';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ Error: %', SQLERRM;
END $$;

-- Verify all users are gone
SELECT 
    (SELECT COUNT(*) FROM auth.users) as remaining_users,
    (SELECT COUNT(*) FROM visions) as remaining_visions,
    (SELECT COUNT(*) FROM goals) as remaining_goals,
    (SELECT COUNT(*) FROM actions) as remaining_actions;
