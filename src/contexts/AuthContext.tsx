// src/contexts/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
  role: "siswa" | "admin" | "perusahaan" | "guru";
  is_active: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User; message?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ✅ Setup Axios instance dengan config yang benar
export const api = axios.create({
  baseURL: 'http://localhost:8000',
  withCredentials: true, // PENTING untuk cookies
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // Laravel butuh ini
  },
});

// ✅ Request interceptor untuk token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response interceptor untuk handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // ✅ Check auth status ketika component mount
  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (savedToken && savedUser) {
        try {
          const response = await api.get('/api/me');
          console.log('🔍 Me response:', response.data);
          
          if (response.data.success) {
            setUser(response.data.data);
            setToken(savedToken);
            localStorage.setItem('user', JSON.stringify(response.data.data));
          }
        } catch (error: any) {
          console.error("❌ Auth check failed:", error.response?.data || error.message);
          // Auto logout jika token invalid
          setToken(null);
          setUser(null);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
      }
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; user?: User; message?: string }> => {
    try {
      console.log("🔐 Attempting login...", { email });

      // ✅ STEP 1: Get CSRF cookie dengan retry mechanism
      console.log("🍪 Getting CSRF cookie...");
      
      let csrfAttempts = 0;
      const maxAttempts = 3;
      
      while (csrfAttempts < maxAttempts) {
        try {
          await api.get('/sanctum/csrf-cookie', {
            withCredentials: true,
            headers: {
              'Accept': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
            }
          });
          console.log("✅ CSRF cookie obtained");
          break;
        } catch (csrfError: any) {
          csrfAttempts++;
          console.warn(`⚠️ CSRF attempt ${csrfAttempts} failed:`, csrfError.message);
          
          if (csrfAttempts >= maxAttempts) {
            throw new Error('Gagal mendapatkan CSRF token. Silakan refresh halaman.');
          }
          
          // Wait 500ms before retry
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      // ✅ STEP 2: Small delay untuk memastikan cookie tersimpan
      await new Promise(resolve => setTimeout(resolve, 100));

      // ✅ STEP 3: Now do the actual login
      console.log("📤 Sending login request...");
      const response = await api.post("/api/login", { 
        email, 
        password 
      }, {
        withCredentials: true,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        }
      });
      
      console.log("📥 Login response:", response.data);

      if (response.data.success) {
        const { user: userData, token: authToken } = response.data;

        console.log("✅ Login successful!", { user: userData, token: authToken });

        // Update state dan localStorage
        setUser(userData);
        setToken(authToken);
        localStorage.setItem("token", authToken);
        localStorage.setItem("user", JSON.stringify(userData));

        return { success: true, user: userData };
      } else {
        return { success: false, message: response.data.message || 'Login gagal' };
      }
    } catch (error: any) {
      console.error("❌ Login error:", error.response?.data || error);
      
      // Handle different error types
      let message = "Login gagal";
      
      if (error.response?.status === 419) {
        message = 'CSRF token mismatch. Silakan refresh halaman dan coba lagi.';
      } else if (error.response?.status === 422) {
        message = error.response.data.message || 'Email atau password salah';
      } else if (error.response?.status === 401) {
        message = 'Email atau password salah';
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message === 'Network Error') {
        message = 'Tidak dapat terhubung ke server';
      } else if (error.message) {
        message = error.message;
      }
      
      return { success: false, message };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      console.log("🚪 Logging out...");
      await api.post("/api/logout");
    } catch (error: any) {
      console.error("❌ Logout error:", error.response?.data || error.message);
    } finally {
      // Always clear auth state
      setUser(null);
      setToken(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = '/login';
    }
  };

  const value: AuthContextType = {
    user,
    token,
    loading,
    login,
    logout,
    isAuthenticated: !!user && !!token,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};