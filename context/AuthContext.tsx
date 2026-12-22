import React, { createContext, useContext, useState, useCallback } from 'react';
import { User } from '../types';

const AUTH_STORAGE_KEY = 'veiculoshub_auth_user_v1';

const DEMO_USERS: Record<string, User> = {
  'ana@veiculoshub.com.br': {
    id: 'u1',
    name: 'Ana Silva',
    email: 'ana@veiculoshub.com.br',
    role: 'manager',
    roleLabel: 'Gerente de Vendas',
    initials: 'AS',
  },
  'joao@veiculoshub.com.br': {
    id: 'u2',
    name: 'João Mendes',
    email: 'joao@veiculoshub.com.br',
    role: 'salesperson',
    roleLabel: 'Consultor de Vendas',
    initials: 'JM',
  },
  'admin@veiculoshub.com.br': {
    id: 'u3',
    name: 'Administrador',
    email: 'admin@veiculoshub.com.br',
    role: 'admin',
    roleLabel: 'Administrador',
    initials: 'AD',
  },
};

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const readStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return DEMO_USERS['ana@veiculoshub.com.br'];
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => readStoredUser());

  const login = useCallback((email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password.trim()) {
      return { ok: false, error: 'Informe e-mail e senha.' };
    }
    const found = DEMO_USERS[normalized];
    if (!found) {
      return {
        ok: false,
        error: 'Usuário não encontrado. Use ana@veiculoshub.com.br, joao@veiculoshub.com.br ou admin@veiculoshub.com.br.',
      };
    }
    setUser(found);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(found));
    } catch {
      // ignore storage quota errors
    }
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
};
