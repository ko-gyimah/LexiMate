import * as SecureStore from 'expo-secure-store';

import type {
  ApiErrorBody,
  AuthResponse,
  ScanDocument,
  ScanHistoryPage,
  SubscriptionStatus,
  User,
} from './types';

const AUTH_BASE_URL = process.env.EXPO_PUBLIC_AUTH_API_URL ?? 'http://localhost:8091';
const DOCUMENT_BASE_URL = process.env.EXPO_PUBLIC_DOCUMENT_API_URL ?? 'http://localhost:8092';
const PAYMENT_BASE_URL = process.env.EXPO_PUBLIC_PAYMENT_API_URL ?? 'http://localhost:8093';

export const TOKEN_KEY = 'leximate_token';

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.code = body.error;
    this.status = status;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST';
  body?: unknown;
  auth?: boolean;
};

async function request<T>(baseUrl: string, path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : undefined;

  if (!response.ok) {
    throw new ApiError(response.status, data ?? { error: 'unknown_error', message: 'Something went wrong' });
  }
  return data as T;
}

export const authApi = {
  register: (body: { email: string; password: string; displayName: string }) =>
    request<AuthResponse>(AUTH_BASE_URL, '/auth/register', { method: 'POST', body, auth: false }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>(AUTH_BASE_URL, '/auth/login', { method: 'POST', body, auth: false }),
  me: () => request<User>(AUTH_BASE_URL, '/auth/me'),
};

export const documentApi = {
  scan: (body: { imageBase64: string; targetLanguage: string }) =>
    request<ScanDocument>(DOCUMENT_BASE_URL, '/documents/scan', { method: 'POST', body }),
  history: (page = 0) =>
    request<ScanHistoryPage>(DOCUMENT_BASE_URL, `/documents?page=${page}&size=20`),
  get: (id: string) => request<ScanDocument>(DOCUMENT_BASE_URL, `/documents/${id}`),
};

export const paymentApi = {
  initialize: (body: { email: string; callbackUrl: string }) =>
    request<{ authorizationUrl: string; reference: string }>(
      PAYMENT_BASE_URL,
      '/payments/initialize',
      { method: 'POST', body }
    ),
  verify: (body: { reference: string }) =>
    request<SubscriptionStatus>(PAYMENT_BASE_URL, '/payments/verify', { method: 'POST', body }),
  subscription: () => request<SubscriptionStatus>(PAYMENT_BASE_URL, '/payments/subscription'),
};
