import { apiRequest, clearToken, setToken } from './apiClient.js';

export async function login({ email, password }) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  setToken(data.token);
  return data.user;
}

export async function register({ name, email, password }) {
  const data = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });
  setToken(data.token);
  return data.user;
}

export async function getMe() {
  const data = await apiRequest('/auth/me');
  return data.user;
}

export async function logout() {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch {
    // Mesmo que a requisição falhe (ex.: token expirado), descartamos o token local.
  } finally {
    clearToken();
  }
}
