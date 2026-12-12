import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  registerUnauthorizedHandler,
  safeGetStorage,
  safeRemoveStorage,
  safeSetStorage,
  TOKEN_STORAGE_KEY,
  USER_PROFILE_CACHE_KEY,
} from '../services/api';
import { fetchCurrentUser, loginUser, registerUser } from '../services/authService';
import { decodeJwtPayload, isTokenExpired } from '../utils/jwt';

export const AuthContext = createContext(null);

function readCachedProfile(email) {
  try {
    const raw = safeGetStorage(USER_PROFILE_CACHE_KEY);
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
    const raw = safeGetStorage(USER_PROFILE_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[profile.email] = {
      name: profile.name,
      Age: profile.Age,
      height: profile.height,
      weight: profile.weight,
      role: profile.role,
    };
    safeSetStorage(USER_PROFILE_CACHE_KEY, JSON.stringify(map));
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

function getInitialAuthState() {
  const storedToken = safeGetStorage(TOKEN_STORAGE_KEY);
  const hydrated = hydrateUserFromToken(storedToken);
  if (storedToken && !hydrated) {
    safeRemoveStorage(TOKEN_STORAGE_KEY);
    return { token: null, user: null };
  }
  return { token: storedToken, user: hydrated };
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(getInitialAuthState);
  const { token, user } = authState;

  const logout = useCallback(() => {
    safeRemoveStorage(TOKEN_STORAGE_KEY);
    setAuthState({ token: null, user: null });
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      logout();
    });
  }, [logout]);

  useEffect(() => {
    if (!token || !user || user.name) return;
    let active = true;
    fetchCurrentUser()
      .then((profile) => {
        if (!active || !profile?.email) return;
        writeCachedProfile(profile);
        setAuthState((prev) =>
          prev.token ? { ...prev, user: { ...prev.user, ...profile } } : prev
        );
      })
      .catch(() => {
        // Optional hydration; ignore if endpoint is unavailable
      });
    return () => {
      active = false;
    };
  }, [token, user]);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    safeSetStorage(TOKEN_STORAGE_KEY, data.token);
    const hydrated = hydrateUserFromToken(data.token);
    if (!hydrated) {
      safeRemoveStorage(TOKEN_STORAGE_KEY);
      throw new Error('Received an invalid authentication token from server.');
    }
    const mergedUser = data.user ? { ...hydrated, ...data.user } : hydrated;
    if (data.user) {
      writeCachedProfile(mergedUser);
    }
    setAuthState({ token: data.token, user: mergedUser });
    return { message: data.message, user: mergedUser };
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
