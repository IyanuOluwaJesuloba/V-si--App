-- Seed data for Vīsiō app (for testing)
-- Replace 'YOUR_USER_ID_HERE' with your actual user ID from auth.users table

-- You can get your user ID by running:
-- SELECT id, email FROM auth.users;

-- Then replace the placeholder below with your actual UUID

-- Example visions
INSERT INTO public.visions (user_id, title, description, color, is_favorite)
VALUES 
  ('YOUR_USER_ID_HERE', 'To lead with wisdom, leave a lasting legacy, and live with deep intention.', 'My primary vision statement', '#1A3A1A', true),
  ('YOUR_USER_ID_HERE', 'Build a legacy of financial wisdom', 'Generational wealth and financial education', '#1A3A2A', false);

-- Example goals (you'll need to replace VISION_ID_HERE with actual vision IDs after inserting visions)
-- You can get vision IDs by running: SELECT id, title FROM public.visions WHERE user_id = 'YOUR_USER_ID_HERE';

INSERT INTO public.goals (user_id, vision_id, title, description, priority, target_date)
VALUES 
  ('YOUR_USER_ID_HERE', NULL, 'Build a reflective practice', 'Daily journaling for clarity and intention', 'high', '2027-03-31'),
  ('YOUR_USER_ID_HERE', NULL, 'Establish financial clarity by Q2', 'Complete financial audit and set up tracking systems', 'high', '2027-06-30'),
  ('YOUR_USER_ID_HERE', NULL, 'Deepen leadership relationships', 'Strengthen network and mentorship connections', 'medium', '2027-12-31');

-- Example actions (you'll need to replace GOAL_ID_HERE with actual goal IDs after inserting goals)
-- You can get goal IDs by running: SELECT id, title FROM public.goals WHERE user_id = 'YOUR_USER_ID_HERE';

INSERT INTO public.actions (user_id, goal_id, title, description, due_date)
VALUES 
  ('YOUR_USER_ID_HERE', NULL, 'Spend 20 minutes journalling your intentions', 'Morning reflection practice', CURRENT_DATE),
  ('YOUR_USER_ID_HERE', NULL, 'Review your financial statement for 10 minutes', 'Weekly financial check-in', CURRENT_DATE),
  ('YOUR_USER_ID_HERE', NULL, 'Reach out to one person in your network', 'Maintain and deepen relationships', CURRENT_DATE);

-- Note: To use this file:
-- 1. Get your user ID: SELECT id, email FROM auth.users;
-- 2. Replace all 'YOUR_USER_ID_HERE' with your actual UUID
-- 3. Run this in Supabase SQL Editor
-- 4. Optionally link goals to visions and actions to goals by updating with their IDs
