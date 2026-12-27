// Central API client for the EcoCollect FastAPI backend.
// Base override: create frontend/.env with VITE_API_URL=http://<host>:8000
const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const API_BASE = BASE;
export const uploadsUrl = (path) => (path?.startsWith('http') ? path : `${BASE}${path || ''}`);

export function getToken() {
  return localStorage.getItem('ecocollect_token');
}

export async function req(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  const isForm = body instanceof FormData;
  if (!isForm) headers['Content-Type'] = 'application/json';
  const t = token ?? getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    const err = new Error('Backend unreachable — is the API running?');
    err.offline = true;
    throw err;
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const j = await res.json();
      if (typeof j?.detail === 'string') detail = j.detail;
      else if (Array.isArray(j?.detail)) detail = j.detail.map((d) => d.msg).join(', ');
    } catch { /* keep statusText */ }
    const err = new Error(detail);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  register: (d) => req('/api/auth/register', { method: 'POST', body: d }),
  login: (d) => req('/api/auth/login', { method: 'POST', body: d }),
  me: () => req('/api/users/me'),
  createPickup: (d) => req('/api/pickups', { method: 'POST', body: d }),
  myPickups: (status) => req(`/api/pickups/my${status ? `?status=${status}` : ''}`),
  allPickups: (status) => req(`/api/pickups${status ? `?status=${status}` : ''}`),
  available: () => req('/api/pickups/available'),
  accept: (id) => req(`/api/pickups/${id}/accept`, { method: 'PUT' }),
  complete: (id, actual_weight) => req(`/api/pickups/${id}/complete`, { method: 'PUT', body: { actual_weight } }),
  rewards: () => req('/api/rewards'),
  catalog: () => req('/api/rewards/catalog'),
  redeem: (points, description) => req('/api/rewards/redeem', { method: 'POST', body: { points, description } }),
  adminStats: () => req('/api/admin/stats'),
  adminUsers: (role, q) => {
    const p = new URLSearchParams();
    if (role && role !== 'all') p.set('role', role);
    if (q) p.set('q', q);
    const s = p.toString();
    return req(`/api/admin/users${s ? `?${s}` : ''}`);
  },
  manageUser: (id, d) => req(`/api/admin/users/${id}`, { method: 'PATCH', body: d }),
  adminPickups: (status) => req(`/api/admin/pickups${status ? `?status=${status}` : ''}`),
  dispatch: (d) => req('/api/admin/dispatch', { method: 'POST', body: d }),
  myNotifications: () => req('/api/notifications/my'),
  markRead: (id) => req(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  upload: (file) => {
    const f = new FormData();
    f.append('file', file);
    return req('/api/uploads', { method: 'POST', body: f });
  },
};
