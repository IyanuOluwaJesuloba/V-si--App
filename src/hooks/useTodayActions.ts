/**
 * React hook for managing today's actions with Supabase
 */
import { useState, useEffect } from 'react';
import { fetchTodayActions, toggleActionCompletion } from '../lib/api';

export function useTodayActions() {
  const [actions, setActions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load today's actions on mount
  useEffect(() => {
    loadActions();
  }, []);

  const loadActions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchTodayActions();
      setActions(data);
    } catch (err) {
      console.error('Error loading today actions:', err);
      setError(err instanceof Error ? err : new Error('Failed to load actions'));
    } finally {
      setIsLoading(false);
    }
  };

  const completeAction = async (actionId: string, isCompleted: boolean) => {
    try {
      await toggleActionCompletion(actionId, isCompleted);
      // Optimistically update local state
      setActions(prev =>
        prev.map(action =>
          action.id === actionId
            ? { ...action, is_completed: isCompleted }
            : action
        )
      );
    } catch (err) {
      console.error('Error completing action:', err);
      throw err;
    }
  };

  const refresh = () => {
    return loadActions();
  };

  return {
    actions,
    isLoading,
    error,
    completeAction,
    refresh,
  };
}
