
import api, {
  initializeCsrf,
  setCsrfToken,
} from "./api";

import type {
  User,
  LoginCredentials,
  LoginResponse,
  CurrentUserResponse,
  LogoutResponse,
} from "../types/auth";

export async function login(
  credentials: LoginCredentials,
): Promise<User> {
  await initializeCsrf();

  const response = await api.post<LoginResponse>(
    "auth/login/",
    credentials,
  );

  setCsrfToken(response.data.csrf_token);

  return response.data.user;
}

export async function logout(): Promise<void> {
  await initializeCsrf();

  await api.post<LogoutResponse>(
    "auth/logout/",
  );

  setCsrfToken(null);
}

export async function getCurrentUser(): Promise<User> {
  const response =
    await api.get<CurrentUserResponse>(
      "auth/me/",
    );

  return response.data.user;
}
