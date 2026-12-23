
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import type { ReactNode } from "react";

import axios from "axios";

import { AuthContext } from "./AuthContext";

import {
  login as loginRequest,
  logout as logoutRequest,
  getCurrentUser,
} from "../services/auth";

import type {
  User,
  LoginCredentials,
} from "../types/auth";


// ============================================================
// TYPES
// ============================================================

interface AuthProviderProps {
  children: ReactNode;
}


// ============================================================
// ERROR HANDLING
// ============================================================

function getSessionError(error: unknown): string | null {
  if (
    axios.isAxiosError(error) &&
    error.response?.status === 401
  ) {
    return null;
  }

  return "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.";
}


// ============================================================
// AUTHENTICATION PROVIDER
// ============================================================

export default function AuthProvider({
  children,
}: AuthProviderProps) {

  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [sessionError, setSessionError] =
    useState<string | null>(null);


  // ==========================================================
  // INITIAL SESSION CHECK
  // ==========================================================

  useEffect(() => {
    let cancelled = false;

    async function initializeSession() {
      try {
        const currentUser = await getCurrentUser();

        if (!cancelled) {
          setUser(currentUser);
          setSessionError(null);
        }

      } catch (error) {
        if (!cancelled) {
          setUser(null);
          setSessionError(getSessionError(error));
        }

      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void initializeSession();

    return () => {
      cancelled = true;
    };
  }, []);


  // ==========================================================
  // REFRESH CURRENT USER
  // ==========================================================

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    setSessionError(null);

    try {
      const currentUser = await getCurrentUser();

      setUser(currentUser);

    } catch (error) {
      setUser(null);
      setSessionError(getSessionError(error));

    } finally {
      setIsLoading(false);
    }
  }, []);


  // ==========================================================
  // LOGIN
  // ==========================================================

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const authenticatedUser =
        await loginRequest(credentials);

      setUser(authenticatedUser);
      setSessionError(null);
    },
    [],
  );


  // ==========================================================
  // LOGOUT
  // ==========================================================

  const logout = useCallback(async () => {
    await logoutRequest();

    setUser(null);
    setSessionError(null);
  }, []);


  // ==========================================================
  // CONTEXT VALUE
  // ==========================================================

  const value = useMemo(
    () => ({
      user,
      isLoading,
      sessionError,

      isAuthenticated: user !== null,

      isSuperuser:
        user?.is_superuser ?? false,

      login,
      logout,
      refreshUser,
    }),
    [
      user,
      isLoading,
      sessionError,
      login,
      logout,
      refreshUser,
    ],
  );


  // ==========================================================
  // PROVIDER
  // ==========================================================

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}