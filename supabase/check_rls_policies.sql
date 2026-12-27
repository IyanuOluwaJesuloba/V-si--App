-- Check if RLS is enabled and what policies exist
-- RLS policies might be preventing deletion

-- ============================================================================
-- Check RLS status on tables
-- ============================================================================

SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE tablename IN ('visions', 'goals', 'actions')
ORDER BY tablename;

-- ============================================================================
-- Check all policies on our tables
-- ============================================================================

SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd as command,
    qual as using_expression,
    with_check as with_check_expression
FROM pg_policies
WHERE tablename IN ('visions', 'goals', 'actions')
ORDER BY tablename, policyname;

-- ============================================================================
-- If RLS is blocking, temporarily disable it for deletion
-- ============================================================================

-- UNCOMMENT THESE if you need to disable RLS temporarily:
/*
ALTER TABLE visions DISABLE ROW LEVEL SECURITY;
ALTER TABLE goals DISABLE ROW LEVEL SECURITY;
ALTER TABLE actions DISABLE ROW LEVEL SECURITY;

-- Now try deleting the user from the dashboard or with SQL

-- After deletion, re-enable RLS:
ALTER TABLE visions ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE actions ENABLE ROW LEVEL SECURITY;
*/
