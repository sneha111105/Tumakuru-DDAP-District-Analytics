import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useGetMe, getGetMeQueryKey, setAuthTokenGetter } from '@workspace/api-client-react';
import type { User, TokenResponse } from '@workspace/api-client-react';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (data: TokenResponse) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('access_token'));

  // Configure custom fetch to automatically include the token in Authorization headers
  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem('access_token'));
  }, []);

  // Force dark mode on mount based on requirements
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const { data: user, isLoading: isUserLoading, isError } = useGetMe({
    query: {
      enabled: !!token,
      queryKey: getGetMeQueryKey(),
      retry: false,
    }
  });

  useEffect(() => {
    if (isError) {
      logout();
    }
  }, [isError]);

  const login = (data: TokenResponse) => {
    localStorage.setItem('access_token', data.access_token);
    setToken(data.access_token);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    setToken(null);
  };

  const isLoading = token ? isUserLoading : false;

  return (
    <AuthContext.Provider value={{ user: user || null, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
