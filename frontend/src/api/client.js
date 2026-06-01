const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    let message = res.statusText;
    if (data.detail) {
      if (typeof data.detail === 'string') message = data.detail;
      else if (Array.isArray(data.detail))
        message = data.detail.map((d) => d.msg || JSON.stringify(d)).join(', ');
      else message = JSON.stringify(data.detail);
    }
    throw new Error(message);
  }
  return data;
}

export const api = {
  health: () => request('/api/v1/health'),

  products: {
    list: () => request('/api/v1/products'),
    get: (id) => request(`/api/v1/products/${id}`),
    create: (body) => request('/api/v1/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/api/v1/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id) => request(`/api/v1/products/${id}`, { method: 'DELETE' }),
  },

  customers: {
    list: () => request('/api/v1/customers'),
    get: (id) => request(`/api/v1/customers/${id}`),
    create: (body) => request('/api/v1/customers', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/api/v1/customers/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id) => request(`/api/v1/customers/${id}`, { method: 'DELETE' }),
  },

  orders: {
    list: () => request('/api/v1/orders'),
    get: (id) => request(`/api/v1/orders/${id}`),
    create: (body) => request('/api/v1/orders', { method: 'POST', body: JSON.stringify(body) }),
  },
};
