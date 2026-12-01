import { apiFetch, parseResponse } from "./api";

interface AuthResponse {
  token: string;
  user?: {
    name?: string;
    email?: string;
  };
  name?: string;
}

interface UserResponse {
  name?: string;
  email?: string;
}

export async function login(email: string, password: string) {
  const response = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  return parseResponse<AuthResponse>(response);
}

export async function register(
  name: string,
  email: string,
  password: string
) {
  const response = await apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });

  return parseResponse<AuthResponse>(response);
}

export async function getCurrentUser(token: string) {
  const response = await apiFetch("/auth/me", {}, token);
  return parseResponse<UserResponse>(response);
}