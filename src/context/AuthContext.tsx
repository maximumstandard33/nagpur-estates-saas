import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { isDemoModeEnabled, setDemoModeEnabled } from '@/services/demo-storage';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  demoMode: boolean;
  isAuthorized: boolean;
  signIn: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  signUp: (email: string, password: string) => Promise<{ ok: true; needsConfirmation: boolean } | { ok: false; error: string }>;
  signOut: () => Promise<void>;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState<boolean>(() => isDemoModeEnabled());

  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setDemoMode(false);
        setDemoModeEnabled(false);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { ok: false as const, error: 'Supabase environment variables are not configured.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      return { ok: false as const, error: error.message };
    }
    setDemoMode(false);
    setDemoModeEnabled(false);
    return { ok: true as const };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { ok: false as const, error: 'Supabase environment variables are not configured.' };
    }
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) {
      return { ok: false as const, error: error.message };
    }
    const needsConfirmation = !data.session;
    if (!needsConfirmation) {
      setDemoMode(false);
      setDemoModeEnabled(false);
    }
    return { ok: true as const, needsConfirmation };
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setDemoMode(false);
    setDemoModeEnabled(false);
  }, []);

  const enterDemoMode = useCallback(() => {
    setDemoMode(true);
    setDemoModeEnabled(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    setDemoMode(false);
    setDemoModeEnabled(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        demoMode,
        isAuthorized: Boolean(user) || demoMode,
        signIn,
        signUp,
        signOut,
        enterDemoMode,
        exitDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
