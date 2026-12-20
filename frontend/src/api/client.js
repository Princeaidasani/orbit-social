import { session } from '../utils/session.js';

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Full address of a file served by the API, such as a post image. */
export const assetUrl = (path) => `${BASE_URL}${path}`;

/** fetch with the base address, the login token, and one kind of error for every failure. */
export async function request(path, { method = 'GET', body, query, signal } = {}) {
  const params = Object.entries(query ?? {}).filter(([, value]) => value != null);
  const url = `${BASE_URL}/api${path}${params.length ? `?${new URLSearchParams(params)}` : ''}`;
  const token = session.read()?.token;
  const isForm = body instanceof FormData;

  let response;
  try {
    response = await fetch(url, {
      method,
      signal,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        // The browser sets the content type of a form itself, because it includes a boundary.
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
      },
      body: isForm || !body ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) session.expire();
    throw new ApiError(data?.message ?? 'Something went wrong. Try again.', response.status, data?.fields);
  }
  return data;
}
