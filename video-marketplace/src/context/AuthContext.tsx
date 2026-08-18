import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSupabaseConnected: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, username: string, fullName: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'streamvibe_current_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const isSupabaseConnected = isSupabaseConfigured();

  useEffect(() => {
    if (!isSupabaseConnected) {
      setIsLoading(false);
      return;
    }

    // Check active Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchOrCreateProfile(session.user);
      } else {
        setIsLoading(false);
      }
    });

    // Supabase Auth listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await fetchOrCreateProfile(session.user);
      } else {
        setCurrentUser(null);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isSupabaseConnected]);

  const fetchOrCreateProfile = async (user: any) => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profile && !error) {
        const userObj: UserProfile = {
          id: profile.id,
          username: profile.username || user.email?.split('@')[0] || 'creator',
          full_name: profile.full_name || profile.username || 'Creator',
          avatar_url: profile.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile.id}`,
          banner_url: profile.banner_url,
          bio: profile.bio || 'Creator on StreamVibe',
          subscribers_count: profile.subscribers_count || 0,
          created_at: profile.created_at || new Date().toISOString(),
        };
        setCurrentUser(userObj);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userObj));
      } else {
        // Fallback profile object
        const fallback: UserProfile = {
          id: user.id,
          username: user.user_metadata?.username || user.email?.split('@')[0] || 'creator',
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Creator',
          avatar_url: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.id}`,
          subscribers_count: 0,
          created_at: new Date().toISOString(),
        };
        setCurrentUser(fallback);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(fallback));
      }
    } catch (err) {
      console.warn('Error fetching profile:', err);
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConnected) {
      const localUser: UserProfile = {
        id: `user-${Date.now()}`,
        username: email.split('@')[0],
        full_name: email.split('@')[0],
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
        subscribers_count: 0,
        created_at: new Date().toISOString(),
        bio: 'Creator on StreamVibe',
      };
      setCurrentUser(localUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(localUser));
      return {};
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to sign in' };
    }
  };

  const signUp = async (email: string, password: string, username: string, fullName: string) => {
    if (!isSupabaseConnected) {
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        username: username.trim() || email.split('@')[0],
        full_name: fullName.trim() || username || 'New Creator',
        avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
        subscribers_count: 0,
        created_at: new Date().toISOString(),
        bio: 'Creator on StreamVibe',
      };
      setCurrentUser(newUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
      return {};
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username.trim(),
            full_name: fullName.trim(),
            avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
          }
        }
      });
      if (error) return { error: error.message };
      return {};
    } catch (err: any) {
      return { error: err.message || 'Failed to sign up' };
    }
  };

  const signOut = async () => {
    if (isSupabaseConnected) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));

    if (isSupabaseConnected) {
      await supabase
        .from('profiles')
        .update(updates)
        .eq('id', currentUser.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        isLoading,
        isSupabaseConnected,
        signIn,
        signUp,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
