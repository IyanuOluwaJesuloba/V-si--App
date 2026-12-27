# Vīsiō Supabase Setup

This directory contains the database schema and setup instructions for the Vīsiō app backend.

## Setup Steps

### 1. Run the Database Schema

1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `schema.sql` and paste it into the editor
5. Click **Run** to execute the schema

This will create:
- `profiles` table (user profiles extending auth.users)
- `visions` table (user vision boards)
- `goals` table (goals linked to visions)
- `actions` table (daily/weekly actions for goals)
- `discovery_responses` table (8-step discovery journey data)
- Row Level Security (RLS) policies for all tables
- Automatic profile creation trigger on user signup
- Automatic `updated_at` timestamp triggers

### 2. Enable Google OAuth (Optional)

If you want to enable "Sign in with Google":

1. Go to **Authentication** → **Providers** in Supabase dashboard
2. Find **Google** and toggle it on
3. Enter your Google OAuth credentials:
   - **Client ID** (from Google Cloud Console)
   - **Client Secret** (from Google Cloud Console)
4. Add authorized redirect URLs:
   - For development: `https://[your-project-ref].supabase.co/auth/v1/callback`
   - For production: Your production URL + `/auth/v1/callback`

### 3. Test the Connection

The app is already configured with your Supabase credentials in the `.env` file.

To test:
1. Run `npx expo start`
2. Try signing up with a new email/password
3. Check the **Authentication** → **Users** page in Supabase dashboard to see the new user
4. Check the **Table Editor** → **profiles** to see the auto-created profile

## Security

### Row Level Security (RLS)

All tables have RLS enabled, ensuring users can only:
- View their own data
- Insert their own data
- Update their own data
- Delete their own data

### Environment Variables

Never commit the `.env` file to version control. It's already in `.gitignore`.

## Database Schema Overview

```
auth.users (Supabase managed)
  └── profiles (1:1, auto-created on signup)
       ├── visions (1:many)
       │    └── goals (1:many)
       │         └── actions (1:many)
       └── discovery_responses (1:many, unique per step)
```

## Next Steps

After running the schema:
1. ✅ Database tables created
2. ✅ RLS policies enabled
3. ✅ App integrated with Supabase auth
4. 🔄 Test sign-up flow in the app
5. 🔄 Implement data syncing for visions/goals/actions
6. 🔄 Add Google OAuth configuration (optional)

## Troubleshooting

**Issue: "relation does not exist"**
- Make sure you ran the entire `schema.sql` file in the SQL Editor

**Issue: "RLS policy violation"**
- Check that you're signed in with a valid user
- Verify the `auth.uid()` in RLS policies matches your user ID

**Issue: Profile not created on signup**
- Check that the `on_auth_user_created` trigger exists
- Verify the trigger function `handle_new_user()` is created

For more help, see the [Supabase documentation](https://supabase.com/docs).
