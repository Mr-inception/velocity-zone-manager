import axios from "axios";
import client, { API_URL } from "./client";

export interface User {
  id: number;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export async function signup(email: string, password: string): Promise<AuthResponse> {
  const res = await client.post<AuthResponse>("/auth/signup", { email, password });
  return res.data;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await client.post<AuthResponse>("/auth/login", { email, password });
  return res.data;
}

export function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded));
    if (typeof payload.exp === "number" && Date.now() >= payload.exp * 1000) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getAuthErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const apiError = err.response?.data?.error;
    if (typeof apiError === "string" && apiError) {
      return apiError;
    }
    if (err.request && !err.response) {
      return `Cannot reach the API server at ${API_URL}. Make sure the backend is running and reachable.`;
    }
  }
  return fallback;
}