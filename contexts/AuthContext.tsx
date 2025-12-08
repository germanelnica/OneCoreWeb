'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { apiClient, LoginRequest, LoginResponse } from '@/lib/api';

interface AuthContextType {
  isAuthenticated: boolean;
  role: string | null;
  login: (request: LoginRequest) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  const clearRefreshTimer = useCallback(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
  }, []);

  const logout = useCallback(() => {
    clearRefreshTimer();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('expiresAt');
      localStorage.removeItem('role');
    }
    setIsAuthenticated(false);
    setRole(null);
  }, [clearRefreshTimer]);

  const handleRefreshToken = useCallback(async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (!token) return;

      const response = await apiClient.refreshToken(token);
      apiClient.setToken(response.token, response.expiresAt, response.role);
      setRole(response.role);
      return true;
    } catch (error) {
      console.error('Error refreshing token:', error);
      logout();
      return false;
    }
  }, [logout]);

  const setupTokenRefresh = useCallback(() => {
    // Clear existing timer
    clearRefreshTimer();

    const expiresAt = apiClient.getExpiresAt();
    if (!expiresAt) return;

    const expirationTime = new Date(expiresAt).getTime();
    const now = Date.now();
    const timeUntilExpiration = expirationTime - now;
    
    // Ask user 1 minute before expiration
    const timeUntilPrompt = timeUntilExpiration - 60000; // 1 minute before

    if (timeUntilPrompt > 0) {
      const timer = setTimeout(async () => {
        const shouldRefresh = window.confirm(
          'Tu sesión está por expirar. ¿Deseas renovar tu sesión?'
        );
        
        if (shouldRefresh) {
          const success = await handleRefreshToken();
          if (success) {
            setupTokenRefresh();
          }
        } else {
          // User declined, logout after expiration
          const remainingTime = expirationTime - Date.now();
          if (remainingTime > 0) {
            setTimeout(() => {
              logout();
            }, remainingTime);
          } else {
            logout();
          }
        }
      }, timeUntilPrompt);

      refreshTimerRef.current = timer;
    } else if (timeUntilExpiration > 0) {
      // Less than 1 minute left, ask immediately
      const shouldRefresh = window.confirm(
        'Tu sesión está por expirar. ¿Deseas renovar tu sesión?'
      );
      
      if (shouldRefresh) {
        handleRefreshToken().then((success) => {
          if (success) {
            setupTokenRefresh();
          }
        });
      } else {
        const remainingTime = expirationTime - Date.now();
        if (remainingTime > 0) {
          setTimeout(() => {
            logout();
          }, remainingTime);
        } else {
          logout();
        }
      }
    }
  }, [clearRefreshTimer, handleRefreshToken, logout]);

  useEffect(() => {
    // Check if user is already authenticated
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const storedRole = typeof window !== 'undefined' ? localStorage.getItem('role') : null;
    
    if (token) {
      setIsAuthenticated(true);
      setRole(storedRole);
      setupTokenRefresh();
    }

    // Cleanup on unmount
    return () => {
      clearRefreshTimer();
    };
  }, []); // Empty dependency array - only run on mount

  const login = useCallback(async (request: LoginRequest) => {
    const response = await apiClient.login(request);
    apiClient.setToken(response.token, response.expiresAt, response.role);
    setIsAuthenticated(true);
    setRole(response.role);
    setupTokenRefresh();
  }, [setupTokenRefresh]);

  const refreshToken = useCallback(async () => {
    const success = await handleRefreshToken();
    if (success) {
      setupTokenRefresh();
    }
  }, [handleRefreshToken, setupTokenRefresh]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        role,
        login,
        logout,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

