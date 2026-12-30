const API_BASE = '/api';

export const getStoredToken = () => localStorage.getItem('dwarkesh_token');

export const setStoredToken = (token) => {
  if (token) localStorage.setItem('dwarkesh_token', token);
  else localStorage.removeItem('dwarkesh_token');
};

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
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
  me: () => apiRequest('/auth/me'),
};

export const invoiceApi = {
  list: ({ search = '', sort = 'newest' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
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
