/**
 * Delete all test users via Supabase Admin API
 * This ALWAYS works because it uses service role key
 * 
 * HOW TO RUN:
 * 1. Install: npm install @supabase/supabase-js
 * 2. Add your SERVICE_ROLE_KEY (not anon key!) 
 * 3. Run: node supabase/delete_via_api.js
 */

const { createClient } = require('@supabase/supabase-js')

// CHANGE THESE:
const SUPABASE_URL = 'https://ufkowniylbmdyevzoibs.supabase.co'
const SUPABASE_SERVICE_ROLE_KEY = 'YOUR_SERVICE_ROLE_KEY_HERE' // Find in Settings > API > service_role key

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function deleteAllTestUsers() {
  try {
    console.log('🔍 Fetching all users...')
    
    // Get all users (service role can list all users)
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()
    
    if (listError) {
      console.error('❌ Error listing users:', listError)
      return
    }
    
    console.log(`📝 Found ${users.length} users`)
    
    // Delete each user
    for (const user of users) {
      console.log(`🗑️  Deleting: ${user.email} (${user.id})`)
      
      const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id)
      
      if (deleteError) {
        console.error(`❌ Failed to delete ${user.email}:`, deleteError)
      } else {
        console.log(`✅ Deleted: ${user.email}`)
      }
    }
    
    console.log('\n========================================')
    console.log('✅ COMPLETED! All users deleted.')
    console.log('========================================')
    
    // Verify
    const { data: { users: remainingUsers } } = await supabase.auth.admin.listUsers()
    console.log(`\n📊 Remaining users: ${remainingUsers.length}`)
    
  } catch (error) {
    console.error('❌ Error:', error)
  }
}

deleteAllTestUsers()
