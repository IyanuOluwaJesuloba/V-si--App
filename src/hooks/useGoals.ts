/**
 * React hook for managing goals with Supabase
 */
import { useState, useEffect } from 'react';
import { fetchGoals, toggleGoalCompletion, type CreateGoalInput } from '../lib/api';

export function useGoals(visionId?: string) {
  const [goals, setGoals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Load goals on mount
  useEffect(() => {
    loadGoals();
  }, [visionId]);

  const loadGoals = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await fetchGoals(visionId);
      setGoals(data);
    } catch (err) {
      console.error('Error loading goals:', err);
      setError(err instanceof Error ? err : new Error('Failed to load goals'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCompletion = async (goalId: string, isCompleted: boolean) => {
    try {
      await toggleGoalCompletion(goalId, isCompleted);
      // Optimistically update local state
      setGoals(prev =>
        prev.map(goal =>
          goal.id === goalId
            ? { ...goal, is_completed: isCompleted }
            : goal
        )
      );
    } catch (err) {
      console.error('Error toggling goal completion:', err);
      throw err;
    }
  };

  const refresh = () => {
    return loadGoals();
  };

  return {
    goals,
    isLoading,
    error,
    toggleCompletion,
    refresh,
  };
}
