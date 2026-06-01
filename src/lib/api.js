const API_BASE = import.meta.env.VITE_API_BASE || '';

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = localStorage.getItem('bb_token');
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // Some error responses or 204s may have empty bodies; handle gracefully
  const text = await response.text();
  let result = {};
  if (text) {
    try {
      result = JSON.parse(text);
    } catch (e) {
      // If parsing fails, and response is OK, return raw text; otherwise throw generic error
      if (response.ok) return { text };
      throw { error: 'Invalid JSON response from server' };
    }
  }

  if (!response.ok) {
    throw result;
  }

  return result;
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) }),
};
