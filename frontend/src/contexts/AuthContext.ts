
import { createContext } from "react";

import type {
  User,
  LoginCredentials,
} from "../types/auth";


export interface AuthContextValue {
  user: User | null;

  isAuthenticated: boolean;
  isLoading: boolean;
  isSuperuser: boolean;
  sessionError: string | null;

  login: (
    credentials: LoginCredentials,
  ) => Promise<void>;

  logout: () => Promise<void>;

  refreshUser: () => Promise<void>;
}


export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined,
  );
