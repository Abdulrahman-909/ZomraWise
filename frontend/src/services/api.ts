
import axios from "axios";

let csrfToken: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

export const api = axios.create({
  baseURL: "/api/",
  timeout: 15000,
  withCredentials: true,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const method = config.method?.toUpperCase();

  const safeMethods = [
    "GET",
    "HEAD",
    "OPTIONS",
    "TRACE",
  ];

  if (
    method &&
    !safeMethods.includes(method) &&
    csrfToken
  ) {
    config.headers.set(
      "X-CSRFToken",
      csrfToken,
    );
  }

  return config;
});

export async function initializeCsrf(): Promise<string> {
  const response = await api.get<{
    csrf_token: string;
  }>("auth/csrf/");

  setCsrfToken(response.data.csrf_token);

  return response.data.csrf_token;
}

export default api;
