/**
 * React hook for managing visions with Supabase
 */
import { useState, useEffect } from 'react';
import { fetchVisions, type CreateVisionInput, type UpdateVisionInput } from '../lib/api';
import type { Vision } from '../types';

export function useVisions() {
  const [visions, setVisions] = useState<Vision[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load visions on mount
  useEffect(() => {
    loadVisions();
  }, []);

  const loadVisions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchVisions();
      setVisions(data);
    } catch (err) {
      console.error('Error loading visions:', err);
      setError(err instanceof Error ? err : new Error('Failed to load visions'));
    } finally {
      setIsLoading(false);
    }
  };

  const refresh = () => {
    return loadVisions();
  };

  return {
    visions,
    isLoading,
    error,
    refresh,
  };
}
