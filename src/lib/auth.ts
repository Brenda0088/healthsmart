import { apiRequest } from "./queryClient";

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export function getAuthToken(): string | null {
  return localStorage.getItem("auth_token");
}

export function setAuthToken(token: string): void {
  localStorage.setItem("auth_token", token);
}

export function removeAuthToken(): void {
  localStorage.removeItem("auth_token");
}

export function getAuthUser(): User | null {
  const userStr = localStorage.getItem("auth_user");
  return userStr ? JSON.parse(userStr) : null;
}

export function setAuthUser(user: User): void {
  localStorage.setItem("auth_user", JSON.stringify(user));
}

export function removeAuthUser(): void {
  localStorage.removeItem("auth_user");
}

export function isAuthenticated(): boolean {
  return !!(getAuthToken() && getAuthUser());
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await apiRequest("POST", "/api/login", { email, password });
  const data = await response.json();
  
  setAuthToken(data.token);
  setAuthUser(data.user);
  
  return data;
}

export async function register(userData: {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<AuthResponse> {
  const response = await apiRequest("POST", "/api/register", userData);
  const data = await response.json();
  
  setAuthToken(data.token);
  setAuthUser(data.user);
  
  return data;
}

export function logout(): void {
  removeAuthToken();
  removeAuthUser();
  window.location.href = "/login";
}

// Add auth header to requests
export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
