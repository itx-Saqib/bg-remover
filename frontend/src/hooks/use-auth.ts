import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { clearAllLocalHistory } from "./use-history";

export type User = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
};

export type AuthState = {
  user: User | null;
  loading: boolean;
};

// Global in-memory auth state store for standard React synchronization
let globalState: AuthState = { user: null, loading: true };
const stateListeners = new Set<(state: AuthState) => void>();

type AuthChangeListener = () => void;
const authChangeListeners = new Set<AuthChangeListener>();

/**
 * Register a listener for auth changes
 */
export const onAuthChange = (listener: AuthChangeListener) => {
  authChangeListeners.add(listener);
  return {
    unsubscribe: () => {
      authChangeListeners.delete(listener);
    },
  };
};

// Trigger all reactive invalidations
const triggerAuthChange = () => {
  authChangeListeners.forEach((l) => l());
};

// Update global state and notify all hook instances
const updateState = (newState: Partial<AuthState>) => {
  globalState = { ...globalState, ...newState };
  stateListeners.forEach((l) => l(globalState));
};

// Fetch profile from backend API
export const fetchProfile = async () => {
  try {
    const data = await api.get<any>("/api/user/profile");
    if (data && data.user) {
      const mappedUser: User = {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.fullName,
        role: data.user.role,
        isVerified: data.user.isVerified || false,
        createdAt: data.user.createdAt,
      };
      updateState({ user: mappedUser, loading: false });
    } else {
      updateState({ user: null, loading: false });
    }
  } catch (error) {
    updateState({ user: null, loading: false });
  }
};

// Execute boot setup once on script load
let isFetchingProfile = false;
const checkSessionOnBoot = () => {
  if (isFetchingProfile) return;
  isFetchingProfile = true;
  fetchProfile();
};

/**
 * Clean Auth validation getter helper for routing gates (beforeLoad)
 */
export const getSessionUser = async (): Promise<User | null> => {
  try {
    const data = await api.get<any>("/api/user/profile");
    if (data && data.user) {
      return {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.fullName,
        role: data.user.role,
        isVerified: data.user.isVerified || false,
        createdAt: data.user.createdAt,
      };
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Custom hook to consume and react to active user authentication state
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>(globalState);

  useEffect(() => {
    // Add component listener to global state updates
    const listener = (updatedState: AuthState) => {
      setState(updatedState);
    };
    stateListeners.add(listener);

    // If it is initial load and not loading yet, trigger boot check
    if (globalState.loading && !isFetchingProfile) {
      checkSessionOnBoot();
    }

    return () => {
      stateListeners.delete(listener);
    };
  }, []);

  /**
   * Action: Sign in using email and password
   */
  const signInWithPassword = async (credentials: { email: string; password?: string }) => {
    try {
      const data = await api.post<any>("/api/auth/login", credentials);
      if (data && data.user) {
        const mappedUser: User = {
          id: data.user.id,
          email: data.user.email,
          full_name: data.user.fullName,
          role: data.user.role,
          isVerified: data.user.isVerified || false,
          createdAt: data.user.createdAt,
        };
        // Persist token in localStorage for dual compatibility with frontend workflows
        if (data.accessToken) {
          localStorage.setItem("authToken", data.accessToken);
        }
        updateState({ user: mappedUser, loading: false });
        triggerAuthChange();
      }
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  /**
   * Action: Sign up using fullName, email, and password
   */
  const signUp = async (fields: { fullName: string; email: string; password?: string }) => {
    try {
      const data = await api.post<any>("/api/auth/register", fields);
      if (data && data.user) {
        const mappedUser: User = {
          id: data.user.id,
          email: data.user.email,
          full_name: data.user.fullName,
          role: data.user.role,
          isVerified: data.user.isVerified || false,
          createdAt: data.user.createdAt,
        };
        // Persist token in localStorage for dual compatibility with frontend workflows
        if (data.accessToken) {
          localStorage.setItem("authToken", data.accessToken);
        }
        updateState({ user: mappedUser, loading: false });
        triggerAuthChange();
      }
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  /**
   * Action: Sign out the user session
   */
  const signOut = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      console.warn("Sign out remote call returned error, proceeding locally", err);
    } finally {
      localStorage.removeItem("authToken");
      clearAllLocalHistory();
      updateState({ user: null, loading: false });
      triggerAuthChange();
    }
  };

  /**
   * Action: Request password reset link
   */
  const resetPasswordForEmail = async (email: string) => {
    try {
      await api.post("/api/auth/forgot-password", { email });
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  /**
   * Action: Reset credentials using recovery token
   */
  const updateUserPassword = async (pw: string, token: string) => {
    try {
      await api.post("/api/auth/reset-password", { password: pw, token });
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  return {
    user: state.user,
    loading: state.loading,
    signInWithPassword,
    signUp,
    signOut,
    resetPasswordForEmail,
    updateUserPassword,
  };
}
