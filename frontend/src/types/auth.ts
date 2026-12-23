
export type UserRole =
  | "admin"
  | "director"
  | "deputy"
  | "academic_manager"
  | "teacher";

export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  is_superuser: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  csrf_token: string;
}

export interface CurrentUserResponse {
  user: User;
}

export interface LogoutResponse {
  detail: string;
}
