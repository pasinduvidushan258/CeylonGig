import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../features/identity/services/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [activeMode, setActiveMode] = useState('BUYER'); // 'BUYER' | 'SELLER'
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('accessToken')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    setActiveMode('BUYER');
  }, []);

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const res = await authApi.getProfile();
      setUser(res.data);
      return res.data;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      return;
    }

    let cancelled = false;
    authApi
      .getProfile()
      .then((res) => {
        if (!cancelled) {
          setUser(res.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const updateAuthSession = useCallback(
    async (authData) => {
      if (authData?.accessToken) {
        localStorage.setItem('accessToken', authData.accessToken);
      }
      if (authData?.refreshToken) {
        localStorage.setItem('refreshToken', authData.refreshToken);
      }
      await fetchUser();
    },
    [fetchUser]
  );

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    await updateAuthSession(res.data);
    return res.data;
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Clear local session even if server logout fails
    } finally {
      clearSession();
    }
  };

  const switchMode = () => {
    if (user?.roles?.includes('SELLER')) {
      setActiveMode((prev) => (prev === 'BUYER' ? 'SELLER' : 'BUYER'));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        activeMode,
        switchMode,
        login,
        logout,
        updateAuthSession,
        clearSession,
        refreshUser: fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
