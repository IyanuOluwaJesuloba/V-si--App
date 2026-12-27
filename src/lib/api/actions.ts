/**
 * Supabase API functions for Actions operations
 */
import { supabase } from '../supabase';

export type CreateActionInput = {
  goal_id?: string;
  title: string;
  description?: string;
  due_date?: string;
};

export type UpdateActionInput = Partial<CreateActionInput> & {
  is_completed?: boolean;
};

/**
 * Fetch all actions for the authenticated user
 */
export async function fetchActions(goalId?: string): Promise<any[]> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  let query = supabase
    .from('actions')
    .select('*')
    .eq('user_id', session.session.user.id)
    .order('created_at', { ascending: false });

  if (goalId) {
    query = query.eq('goal_id', goalId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching actions:', error);
    throw error;
  }

  return data || [];
}

/**
 * Fetch today's actions (actions with due date today or no due date)
 */
export async function fetchTodayActions(): Promise<any[]> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const today = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('actions')
    .select(`
      *,
      goal:goals(
        id,
        title,
        vision:visions(
          id,
          title
        )
      )
    `)
    .eq('user_id', session.session.user.id)
    .or(`due_date.is.null,due_date.lte.${today}`)
    .eq('is_completed', false)
    .order('due_date', { ascending: true })
    .limit(3);

  if (error) {
    console.error('Error fetching today actions:', error);
    throw error;
  }

  return data || [];
}

/**
 * Create a new action
 */
export async function createAction(input: CreateActionInput): Promise<any> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const { data, error } = await supabase
    .from('actions')
    .insert({
      user_id: session.session.user.id,
      goal_id: input.goal_id || null,
      title: input.title,
      description: input.description,
      due_date: input.due_date,
      is_completed: false,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating action:', error);
    throw error;
  }

  return data;
}

/**
 * Update an existing action
 */
export async function updateAction(
  actionId: string,
  input: UpdateActionInput
): Promise<any> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const updateData: Record<string, any> = {};
  if (input.title !== undefined) updateData.title = input.title;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.due_date !== undefined) updateData.due_date = input.due_date;
  if (input.is_completed !== undefined) updateData.is_completed = input.is_completed;
  if (input.goal_id !== undefined) updateData.goal_id = input.goal_id;

  const { data, error } = await supabase
    .from('actions')
    .update(updateData)
    .eq('id', actionId)
    .eq('user_id', session.session.user.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating action:', error);
    throw error;
  }

  if (!data) {
    throw new Error('Action not found or unauthorized');
  }

  return data;
}

/**
 * Delete an action
 */
export async function deleteAction(actionId: string): Promise<void> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const { error } = await supabase
    .from('actions')
    .delete()
    .eq('id', actionId)
    .eq('user_id', session.session.user.id);

  if (error) {
    console.error('Error deleting action:', error);
    throw error;
  }
}

/**
 * Toggle action completion status
 */
export async function toggleActionCompletion(
  actionId: string,
  isCompleted: boolean
): Promise<void> {
  await updateAction(actionId, { is_completed: isCompleted });
}
