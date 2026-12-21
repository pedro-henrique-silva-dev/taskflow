const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://backend-eta-five-38.vercel.app/api').replace(
  /\/$/,
  '',
);
const TOKEN_KEY = 'taskflow.token';

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const token = getToken();

  const requestHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
      window.dispatchEvent(new CustomEvent('taskflow:unauthorized'));
    }
    const error = new Error(data?.error?.message || 'Não foi possível concluir a requisição.');
    error.status = response.status;
    error.details = data?.error?.details || null;
    throw error;
  }

  return data;
}
