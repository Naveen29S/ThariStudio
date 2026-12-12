const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  getUsers: () => request('/users'),
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  resetDemo: () => request('/demo/reset', { method: 'POST' }),

  getAvatar: (userId) => request(`/avatar/${userId}`),
  updateAvatar: (userId, payload) =>
    request(`/avatar/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  analyzeAvatarPhoto: (userId, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request(`/avatar/${userId}/analyze-photo`, {
      method: 'POST',
      body: fd,
    });
  },

  getMeasurements: (userId) => request(`/measurements/${userId}`),
  createMeasurement: (userId, payload) =>
    request(`/measurements/${userId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  updateMeasurement: (measurementId, payload) =>
    request(`/measurements/item/${measurementId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  deleteMeasurement: (measurementId) =>
    request(`/measurements/item/${measurementId}`, {
      method: 'DELETE',
    }),

  getOrders: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.viewer_tailor_id) qs.set('viewer_tailor_id', params.viewer_tailor_id);
    if (params.customer_id) qs.set('customer_id', params.customer_id);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/orders${suffix}`);
  },
  createOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  acceptOrder: (orderId, tailorId) =>
    request(`/orders/${orderId}/accept`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tailor_id: tailorId }),
    }),
  getTechPack: (orderId) => request(`/orders/${orderId}/tech-pack`),
  uploadStageGate: (orderId, gateStage, file) => {
    const fd = new FormData();
    fd.append('gate_stage', gateStage);
    fd.append('file', file);
    return request(`/orders/${orderId}/stage-gates`, {
      method: 'POST',
      body: fd,
    });
  },
  getLoyaltyVault: (userId) => request(`/loyalty/${userId}`),
};
