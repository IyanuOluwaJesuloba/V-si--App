/**
 * Supabase API functions for Vision Board operations
 */
import { supabase } from '../supabase';
import type { Vision } from '../../types';

export type CreateVisionInput = {
  title: string;
  description?: string;
  image_url?: string;
  image_path?: string;
  color?: string;
  is_favorite?: boolean;
  is_primary?: boolean;
  active_tracks?: string[]; // TrackId array
};

export type UpdateVisionInput = Partial<CreateVisionInput>;

/**
 * Fetch the primary vision for the authenticated user
 */
export async function fetchPrimaryVision(): Promise<Vision | null> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const { data, error } = await supabase
    .from('visions')
    .select('*')
    .eq('user_id', session.session.user.id)
    .eq('is_primary', true)
    .single();

  if (error) {
    // Not found is okay - user hasn't created their primary vision yet
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching primary vision:', error);
    throw error;
  }

  if (!data) {
    return null;
  }

  // Map database columns to app types
  return {
    id: data.id,
    userId: data.user_id,
    title: data.title,
    statement: data.title, // For backward compatibility
    isPrimary: data.is_primary,
    activeTracks: data.active_tracks || [],
    tracks: data.active_tracks || [], // For backward compatibility
    entryPoint: 'know', // Default for now
    image_url: data.image_url,
    image_path: data.image_path,
    coverImageUrl: data.image_url,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

/**
 * Fetch all visions for the authenticated user (kept for backward compatibility)
 */
export async function fetchVisions(): Promise<Vision[]> {
  const primaryVision = await fetchPrimaryVision();
  return primaryVision ? [primaryVision] : [];
}

/**
 * Create a new vision for the authenticated user
 * Note: First vision is automatically set as primary
 */
export async function createVision(input: CreateVisionInput): Promise<Vision> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  // Check if user already has a primary vision
  const existingPrimary = await fetchPrimaryVision();
  if (existingPrimary && input.is_primary !== false) {
    throw new Error('You already have a primary vision. Please edit your existing vision or delete it first.');
  }

  const { data, error } = await supabase
    .from('visions')
    .insert({
      user_id: session.session.user.id,
      title: input.title,
      description: input.description,
      image_url: input.image_url,
      image_path: input.image_path,
      color: input.color || '#1E2614', // Deep olive green
      is_favorite: input.is_favorite || false,
      is_primary: input.is_primary !== undefined ? input.is_primary : true, // Default to primary
      active_tracks: input.active_tracks || ['wisdom', 'relationships', 'purpose', 'health', 'wealth', 'growth', 'contribution', 'adventure'],
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating vision:', error);
    throw error;
  }

  return {
    id: data.id,
    userId: data.user_id,
    title: data.title,
    statement: data.title,
    isPrimary: data.is_primary,
    activeTracks: data.active_tracks,
    tracks: data.active_tracks,
    entryPoint: 'know',
    image_url: data.image_url,
    image_path: data.image_path,
    coverImageUrl: data.image_url,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

/**
 * Update an existing vision
 */
export async function updateVision(
  visionId: string,
  input: UpdateVisionInput
): Promise<Vision> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const updateData: Record<string, any> = {};
  if (input.title !== undefined) updateData.title = input.title;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.image_url !== undefined) updateData.image_url = input.image_url;
  if (input.image_path !== undefined) updateData.image_path = input.image_path;
  if (input.color !== undefined) updateData.color = input.color;
  if (input.is_favorite !== undefined) updateData.is_favorite = input.is_favorite;
  if (input.active_tracks !== undefined) updateData.active_tracks = input.active_tracks;

  const { data, error } = await supabase
    .from('visions')
    .update(updateData)
    .eq('id', visionId)
    .eq('user_id', session.session.user.id) // Ensure user owns this vision
    .select()
    .single();

  if (error) {
    console.error('Error updating vision:', error);
    throw error;
  }

  if (!data) {
    throw new Error('Vision not found or unauthorized');
  }

  return {
    id: data.id,
    userId: data.user_id,
    title: data.title,
    statement: data.title,
    isPrimary: data.is_primary,
    activeTracks: data.active_tracks,
    tracks: data.active_tracks,
    entryPoint: 'know',
    image_url: data.image_url,
    image_path: data.image_path,
    coverImageUrl: data.image_url,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

/**
 * Delete a vision
 */
export async function deleteVision(visionId: string): Promise<void> {
  const { data: session } = await supabase.auth.getSession();
  
  if (!session?.session?.user) {
    throw new Error('Not authenticated');
  }

  const { error } = await supabase
    .from('visions')
    .delete()
    .eq('id', visionId)
    .eq('user_id', session.session.user.id); // Ensure user owns this vision

  if (error) {
    console.error('Error deleting vision:', error);
    throw error;
  }
}

/**
 * Toggle favorite status of a vision
 */
export async function toggleVisionFavorite(
  visionId: string,
  isFavorite: boolean
): Promise<void> {
  await updateVision(visionId, { is_favorite: isFavorite });
}

/**
 * Update which tracks are active for a vision
 */
export async function updateActiveTracks(
  visionId: string,
  trackIds: string[]
): Promise<Vision> {
  return await updateVision(visionId, { active_tracks: trackIds });
}
