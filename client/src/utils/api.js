const API_BASE = '/api';

// In-memory GET response cache (30s TTL) + in-flight request deduplication
const CACHE_TTL_MS = 30_000;
const responseCache = new Map();
const inFlightRequests = new Map();

export function clearApiCache() {
  responseCache.clear();
  inFlightRequests.clear();
}

export const getStoredToken = () => localStorage.getItem('dwarkesh_token');

export const setStoredToken = (token) => {
  clearApiCache();
  if (token) localStorage.setItem('dwarkesh_token', token);
  else localStorage.removeItem('dwarkesh_token');
};

async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const token = getStoredToken();
  const cacheKey = `${token || 'anon'}:${path}`;

  // Serve cached GET responses immediately unless bypassed
  if (method === 'GET' && !options.skipCache) {
    const cached = responseCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }
    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey);
    }
  }

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const requestPromise = fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })
    .then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const err = new Error(data.message || `Request failed (${response.status})`);
        err.status = response.status;
        throw err;
      }
      if (method === 'GET') {
        responseCache.set(cacheKey, {
          data,
          expiresAt: Date.now() + CACHE_TTL_MS,
        });
      } else {
        // Invalidate stale GET cache after any mutation (POST / PUT / DELETE)
        responseCache.clear();
      }
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  if (method === 'GET' && !options.skipCache) {
    inFlightRequests.set(cacheKey, requestPromise);
  }

  return requestPromise;
}

export const authApi = {
  signup: (payload) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest('/auth/me', { skipCache: true }),
};

export const invoiceApi = {
  list: ({
    search = '',
    sort = 'newest',
    limit = '',
    summaryOnly = false,
    includeStats = true,
  } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
    if (limit) params.set('limit', String(limit));
    if (summaryOnly) params.set('summaryOnly', 'true');
    if (includeStats === false) params.set('includeStats', 'false');
    const qs = params.toString();
    return apiRequest(`/invoices${qs ? `?${qs}` : ''}`);
  },
  getNextNumber: () => apiRequest('/invoices/next-number'),
  getById: (id) => apiRequest(`/invoices/${id}`),
  create: (payload) =>
    apiRequest('/invoices', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const templateApi = {
  get: () => apiRequest('/template'),
  save: (payload) =>
    apiRequest('/template', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reset: () =>
    apiRequest('/template', {
      method: 'DELETE',
    }),
};

export const partyApi = {
  list: (search = '') => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiRequest(`/parties${qs}`);
  },
  save: (payload) =>
    apiRequest('/parties', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/parties/${id}`, {
      method: 'DELETE',
    }),
};
