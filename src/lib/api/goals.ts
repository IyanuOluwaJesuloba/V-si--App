/**
 * Supabase API functions for Goals operations
 */
import { supabase } from '../supabase';
import type { Goal } from '../../types';

export type CreateGoalInput = {
  vision_id?: string;
  title: string;
  description?: string;
  start_date?: string;
  target_date?: string;
  priority?: 'high' | 'medium' | 'low';
};

export type UpdateGoalInput = Partial<CreateGoalInput> & {
  is_completed?: boolean;
};

/**
 * Fetch all goals for the authenticated user
 */
export async function fetchGoals(visionId?: string): Promise<any[]> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  let query = supabase
    .from('goals')
    .select('*')
    .eq('user_id', session.session.user.id)
    .order('created_at', { ascending: false });

  if (visionId) {
    query = query.eq('vision_id', visionId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching goals:', error);
    throw error;
  }

  return data || [];
}

/**
 * Create a new goal
 */
export async function createGoal(input: CreateGoalInput): Promise<any> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const { data, error } = await supabase
    .from('goals')
    .insert({
      user_id: session.session.user.id,
      vision_id: input.vision_id || null,
      title: input.title,
      description: input.description,
      start_date: input.start_date,
      target_date: input.target_date,
      priority: input.priority || 'medium',
      is_completed: false,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating goal:', error);
    throw error;
  }

  return data;
}

/**
 * Update an existing goal
 */
export async function updateGoal(
  goalId: string,
  input: UpdateGoalInput
): Promise<any> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const updateData: Record<string, any> = {};
  if (input.title !== undefined) updateData.title = input.title;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.start_date !== undefined) updateData.start_date = input.start_date;
  if (input.target_date !== undefined) updateData.target_date = input.target_date;
  if (input.priority !== undefined) updateData.priority = input.priority;
  if (input.is_completed !== undefined) updateData.is_completed = input.is_completed;
  if (input.vision_id !== undefined) updateData.vision_id = input.vision_id;

  const { data, error } = await supabase
    .from('goals')
    .update(updateData)
    .eq('id', goalId)
    .eq('user_id', session.session.user.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating goal:', error);
    throw error;
  }

  if (!data) {
    throw new Error('Goal not found or unauthorized');
  }

  return data;
}

/**
 * Delete a goal
 */
export async function deleteGoal(goalId: string): Promise<void> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', goalId)
    .eq('user_id', session.session.user.id);

  if (error) {
    console.error('Error deleting goal:', error);
    throw error;
  }
}

/**
 * Toggle goal completion status
 */
export async function toggleGoalCompletion(
  goalId: string,
  isCompleted: boolean
): Promise<void> {
  await updateGoal(goalId, { is_completed: isCompleted });
}
