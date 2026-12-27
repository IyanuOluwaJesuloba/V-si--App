/**
 * Supabase auth context — Stage 2
 * Real authentication with Supabase backend.
 * The rest of the app only depends on this interface, not the implementation.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { User, AuthState } from '../types';

type AuthContextValue = AuthState & {
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function supabaseUserToAppUser(session: Session | null): User | null {
  if (!session?.user) return null;
  
  return {
    id: session.user.id,
    email: session.user.email || '',
    displayName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
    createdAt: session.user.created_at,
    membershipTier: 'free', // Default tier, can be expanded later
    avatarUrl: session.user.user_metadata?.avatar_url,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check active session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(supabaseUserToAppUser(session));
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(supabaseUserToAppUser(session));
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    setIsLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      setIsLoading(false);
      throw error;
    }
    
    setUser(supabaseUserToAppUser(data.session));
    setIsLoading(false);
  };

  const signInWithGoogle = async () => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    
    if (error) {
      setIsLoading(false);
      throw error;
    }
    
    // Session will be set by onAuthStateChange listener
    setIsLoading(false);
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    setIsLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: displayName,
        },
      },
    });
    
    if (error) {
      setIsLoading(false);
      throw error;
    }
    
    // For new sign-ups, clear any old onboarding state
    // This ensures they start fresh with the entry-point selection
    if (data.session) {
      try {
        await AsyncStorage.multiRemove([
          '@visio:onboarding_completed',
          '@visio:entry_point_selected',
          '@visio:discovery_progress',
        ]);
        console.log('=== ONBOARDING STATE CLEARED FOR NEW USER ===');
      } catch (err) {
        console.error('Failed to clear onboarding state:', err);
      }
    }
    
    setUser(supabaseUserToAppUser(data.session));
    setIsLoading(false);
  };

  const signOut = async () => {
    setIsLoading(true);
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      setIsLoading(false);
      throw error;
    }
    
    setUser(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: user !== null,
        signInWithEmail,
        signInWithGoogle,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
