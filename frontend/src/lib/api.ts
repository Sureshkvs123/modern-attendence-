// In production builds served by Express/Nginx, default to same-origin '/api'
// so deploying on HTTPS, custom domains, or any port works with zero extra config.
// In local Vite dev mode, connect to backend port 4000 on localhost or LAN Wi-Fi IP.
const defaultApiBase = import.meta.env.PROD
  ? '/api'
  : typeof window !== 'undefined' && window.location.hostname
    ? `${window.location.protocol}//${window.location.hostname}:4000/api`
    : 'http://localhost:4000/api';

const API_BASE = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || defaultApiBase
).replace(/\/+$/, '');

const AUTH_TOKEN_KEY = 'worktrack_auth_token';
export const UNAUTHORIZED_EVENT = 'worktrack:unauthorized';

function notifyUnauthorized(): void {
  setAccessToken(null);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
  }
}

export function getAccessToken(): string | null {
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null): void {
  try {
    if (token) {
      window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage unavailability
  }
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly payload: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    payload: Record<string, unknown> = {}
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.payload = payload;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  auth?: boolean;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, auth = true, headers: extraHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    ...(extraHeaders as Record<string, string> | undefined),
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Cannot reach the WorkTrack API server. Ensure the backend is running and VITE_API_BASE_URL is correct.'
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401 && auth) {
      notifyUnauthorized();
    }
    const errObj = data?.error as Record<string, unknown> | undefined;
    throw new ApiError(
      response.status,
      typeof errObj?.code === 'string' ? errObj.code : 'REQUEST_FAILED',
      typeof errObj?.message === 'string'
        ? errObj.message
        : typeof data?.message === 'string'
          ? data.message
          : `Request failed with status ${response.status}.`,
      errObj ?? (data ?? {})
    );
  }

  return data as T;
}

export async function apiDownloadBlob(path: string): Promise<{ blob: Blob; fileName: string | null }> {
  const headers: Record<string, string> = {};
  const token = getAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
      method: 'GET',
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Cannot reach the WorkTrack API server. Ensure the backend is running.'
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      notifyUnauthorized();
    }
    const contentType = response.headers.get('content-type') ?? '';
    const data = contentType.includes('application/json') ? await response.json() : null;
    const errObj = data?.error as Record<string, unknown> | undefined;
    throw new ApiError(
      response.status,
      typeof errObj?.code === 'string' ? errObj.code : 'DOWNLOAD_FAILED',
      typeof errObj?.message === 'string'
        ? errObj.message
        : `Download failed with status ${response.status}.`
    );
  }

  const disp = response.headers.get('content-disposition') ?? '';
  const match = disp.match(/filename="?([^";]+)"?/i);
  const blob = await response.blob();
  return { blob, fileName: match?.[1] ?? null };
}

export function getApiBaseUrl(): string {
  return API_BASE;
}
