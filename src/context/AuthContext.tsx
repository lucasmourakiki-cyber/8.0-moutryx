import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserRole } from '../types';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId: string;
  phone?: string;
  avatarUrl?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  permissions?: string[];
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  permissions: string[];
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  can: (permission: string) => boolean;
  hasRole: (roleOrRoles: UserRole | UserRole[]) => boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    companyId?: string;
    phone?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  clearError: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const TOKEN_STORAGE_KEY = 'moutryx_active_session_token';

export function getStoredClientToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredClientToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

export function getAuthHeaders(extraHeaders?: Record<string, string>): Record<string, string> {
  const token = getStoredClientToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
  return headers;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(getStoredClientToken());
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  // Check current session from backend using both HttpOnly credentials and Authorization header fallback
  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const activeToken = getStoredClientToken();
    const reqHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (activeToken) {
      reqHeaders['Authorization'] = `Bearer ${activeToken}`;
    }

    try {
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        headers: reqHeaders,
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          const userWithPerms: AuthUser = {
            ...data.user,
            permissions: data.permissions || [],
          };
          setUser(userWithPerms);
          setPermissions(data.permissions || []);
          if (data.token) {
            setToken(data.token);
            setStoredClientToken(data.token);
          }
        } else {
          setUser(null);
          setToken(null);
          setPermissions([]);
          setStoredClientToken(null);
        }
      } else {
        setUser(null);
        setToken(null);
        setPermissions([]);
        setStoredClientToken(null);
      }
    } catch (err) {
      console.warn('Servidor de autenticação indisponível ou offline:', err);
      setUser(null);
      setToken(null);
      setPermissions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Client-side permission helper for UI conditional rendering (backend remains the non-bypassable authority)
  const can = useCallback((permission: string): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    return permissions.includes(permission);
  }, [user, permissions]);

  // Client-side role checking helper
  const hasRole = useCallback((roleOrRoles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    const allowed = Array.isArray(roleOrRoles) ? roleOrRoles : [roleOrRoles];
    return allowed.includes(user.role);
  }, [user]);

  // Login handler
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        const msg = data.error || 'Credenciais inválidas. Verifique seu e-mail e senha.';
        setError(msg);
        return { success: false, error: msg };
      }

      const userWithPerms: AuthUser = {
        ...data.user,
        permissions: data.permissions || [],
      };
      setUser(userWithPerms);
      setPermissions(data.permissions || []);
      if (data.token) {
        setToken(data.token);
        setStoredClientToken(data.token);
      }
      return { success: true };
    } catch (err: any) {
      const msg = 'Erro de conexão com o servidor de autenticação.';
      setError(msg);
      return { success: false, error: msg };
    }
  };

  // Register handler
  const register = async (data: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    companyId?: string;
    phone?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    setError(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });

      const resData = await res.json();

      if (!res.ok || !resData.success) {
        const msg = resData.error || 'Erro ao realizar cadastro.';
        setError(msg);
        return { success: false, error: msg };
      }

      const userWithPerms: AuthUser = {
        ...resData.user,
        permissions: resData.permissions || [],
      };
      setUser(userWithPerms);
      setPermissions(resData.permissions || []);
      if (resData.token) {
        setToken(resData.token);
        setStoredClientToken(resData.token);
      }
      return { success: true };
    } catch (err: any) {
      const msg = 'Erro ao comunicar com o servidor de autenticação.';
      setError(msg);
      return { success: false, error: msg };
    }
  };

  // Logout handler
  const logout = async (): Promise<void> => {
    const activeToken = token || getStoredClientToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (activeToken) {
      headers['Authorization'] = `Bearer ${activeToken}`;
    }

    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers,
        credentials: 'include',
      });
    } catch (err) {
      console.warn('Erro durante logout:', err);
    } finally {
      setStoredClientToken(null);
      setToken(null);
      setUser(null);
      setPermissions([]);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        permissions,
        isAuthenticated: !!user,
        isLoading,
        error,
        can,
        hasRole,
        login,
        register,
        logout,
        clearError,
        refreshUser: checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};
