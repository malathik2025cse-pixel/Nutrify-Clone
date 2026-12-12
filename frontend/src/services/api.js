import axios from 'axios';

// Relative /api paths work both in Vite dev (proxy) and single-service Express production.
// Set VITE_API_BASE_URL only if deploying the frontend separately from the backend.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export const TOKEN_STORAGE_KEY = 'nutrify_jwt_token';
export const USER_PROFILE_CACHE_KEY = 'nutrify_user_profile_cache';

export function safeGetStorage(key) {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

export function safeSetStorage(key, value) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore restricted storage environments
  }
}

export function safeRemoveStorage(key) {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore restricted storage environments
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

let onUnauthorizedCallback = null;

export function registerUnauthorizedHandler(cb) {
  onUnauthorizedCallback = cb;
}

api.interceptors.request.use(
  (config) => {
    const token = safeGetStorage(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const msg = error.response?.data?.message || error.response?.data || '';

    // Only treat token-related 401s as expired/invalid session
    if (
      status === 401 &&
      (msg === 'Unauthorized User' || msg === 'Invalid token')
    ) {
      safeRemoveStorage(TOKEN_STORAGE_KEY);
      if (typeof onUnauthorizedCallback === 'function') {
        onUnauthorizedCallback();
      }
    }

    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.response) {
    const data = error.response.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data?.message) return data.message;
    if (error.response.status === 429) {
      return 'Too many requests. Please wait 5 minutes and try again.';
    }
  }
  if (error.message) return error.message;
  return fallback;
}

export default api;
