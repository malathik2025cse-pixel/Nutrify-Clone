import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  registerUnauthorizedHandler,
  TOKEN_STORAGE_KEY,
  USER_PROFILE_CACHE_KEY,
} from '../services/api';
import { loginUser, registerUser } from '../services/authService';
import { decodeJwtPayload, isTokenExpired } from '../utils/jwt';

export const AuthContext = createContext(null);

function readCachedProfile(email) {
  try {
    const raw = localStorage.getItem(USER_PROFILE_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return email && map[email] ? map[email] : null;
  } catch {
    return null;
  }
}

function writeCachedProfile(profile) {
  if (!profile?.email) return;
  try {
    const raw = localStorage.getItem(USER_PROFILE_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[profile.email] = {
      name: profile.name,
      Age: profile.Age,
      height: profile.height,
      weight: profile.weight,
      role: profile.role,
    };
    localStorage.setItem(USER_PROFILE_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function hydrateUserFromToken(token) {
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  if (!payload || !payload.id || isTokenExpired(payload)) {
    return null;
  }
  const cached = readCachedProfile(payload.email);
  return {
    id: payload.id,
    email: payload.email,
    role: payload.role || 'user',
    ...(cached || {}),
  };
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => hydrateUserFromToken(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      logout();
    });
  }, [logout]);

  useEffect(() => {
    if (token && !user) {
      logout();
    }
  }, [token, user, logout]);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    const hydrated = hydrateUserFromToken(data.token);
    if (!hydrated) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      throw new Error('Received an invalid authentication token from server.');
    }
    setToken(data.token);
    setUser(hydrated);
    return { message: data.message, user: hydrated };
  }, []);

  const register = useCallback(async (formData) => {
    const data = await registerUser(formData);
    writeCachedProfile({
      email: formData.email.trim().toLowerCase(),
      name: formData.name.trim(),
      Age: Number(formData.Age),
      height: Number(formData.height),
      weight: Number(formData.weight),
      role: formData.role || 'user',
    });
    return data;
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
