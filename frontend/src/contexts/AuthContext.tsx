import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextData {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

  useEffect(() => {
    // AUTH TEMPORARILY DISABLED - Skip token validation
    setLoading(false);

    // const loadStorageData = async () => {
    //   const storedToken = localStorage.getItem('@ContractApp:token');
    //   const storedRefreshToken = localStorage.getItem('@ContractApp:refreshToken');

    //   if (storedToken && storedRefreshToken) {
    //     try {
    //       axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    //       const response = await axios.get(`${API_URL}/auth/me`);
    //       setUser(response.data.user);
    //     } catch (error) {
    //       console.error('Erro ao carregar usuário:', error);
    //       localStorage.removeItem('@ContractApp:token');
    //       localStorage.removeItem('@ContractApp:refreshToken');
    //       delete axios.defaults.headers.common['Authorization'];
    //     }
    //   }
    //   setLoading(false);
    // };

    // loadStorageData();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      const { accessToken, refreshToken, user: userData } = response.data;

      localStorage.setItem('@ContractApp:token', accessToken);
      localStorage.setItem('@ContractApp:refreshToken', refreshToken);

      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

      setUser(userData);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error || 'Erro ao fazer login');
      }
      throw error;
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('@ContractApp:refreshToken');
      if (refreshToken) {
        await axios.post(`${API_URL}/auth/logout`, { refreshToken });
      }
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      localStorage.removeItem('@ContractApp:token');
      localStorage.removeItem('@ContractApp:refreshToken');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
