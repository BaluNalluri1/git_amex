import { ApiError, type GoLink } from './types';

// The go-link redirect endpoint (GET /:slug) lives on the backend origin
// itself, not behind the /api proxy — that mirrors how "go/<slug>" would
// resolve directly against this service in a real deployment.
export const BACKEND_ORIGIN = import.meta.env.VITE_BACKEND_ORIGIN || 'http://localhost:4000';

export function goLinkUrl(slug: string): string {
  return `${BACKEND_ORIGIN}/${slug}`;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(body.error || 'Request failed', res.status, body.details || []);
  }

  return body as T;
}

export function listLinks(query: string): Promise<{ links: GoLink[] }> {
  const qs = query ? `?q=${encodeURIComponent(query)}` : '';
  return request(`/links${qs}`);
}

export function createLink(input: {
  slug: string;
  destination_url: string;
  description?: string;
}): Promise<{ link: GoLink }> {
  return request('/links', { method: 'POST', body: JSON.stringify(input) });
}

export function deleteLink(slug: string): Promise<void> {
  return request(`/links/${encodeURIComponent(slug)}`, { method: 'DELETE' });
}
