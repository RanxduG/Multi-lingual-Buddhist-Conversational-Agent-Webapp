const BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

async function request(method, path, body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body !== null) {
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  // DELETE returns { success: true }
  return res.json();
}

export const api = {
  // ---- Conversations ----
  getConversations() {
    return request('GET', '/api/conversations');
  },

  createConversation(title = null) {
    return request('POST', '/api/conversations', title ? { title } : {});
  },

  getConversation(id) {
    return request('GET', `/api/conversations/${id}`);
  },

  updateConversation(id, title) {
    return request('PUT', `/api/conversations/${id}`, { title });
  },

  deleteConversation(id) {
    return request('DELETE', `/api/conversations/${id}`);
  },
};

export { BASE_URL };
