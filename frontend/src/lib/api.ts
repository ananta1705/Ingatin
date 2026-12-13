const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

export const TOKEN_STORAGE_KEY = 'ingatin_access_token';
export const UNAUTHORIZED_EVENT = 'ingatin:unauthorized';

export class ApiError extends Error {
  status: number;
  messages: string[];

  constructor(status: number, message: string, messages: string[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.messages = messages;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken(): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuthRedirect?: boolean;
}

interface BackendErrorPayload {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, skipAuthRedirect, ...rest } = options;
  const token = getStoredToken();

  const headers = new Headers(customHeaders);
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let message = 'Terjadi kesalahan pada server';
    let messages: string[] = [];

    try {
      const errorData = (await response.json()) as BackendErrorPayload;
      if (Array.isArray(errorData.message)) {
        messages = errorData.message;
        message = errorData.message[0] ?? message;
      } else if (typeof errorData.message === 'string') {
        message = errorData.message;
        messages = [errorData.message];
      }
    } catch {
      // Abaikan jika respons error bukan JSON
    }

    // Jika token kedaluwarsa atau tidak valid pada request privat, bersihkan token dan beri tahu AuthProvider
    if (
      response.status === 401 &&
      !skipAuthRedirect &&
      typeof window !== 'undefined'
    ) {
      clearStoredToken();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    throw new ApiError(response.status, message, messages);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
