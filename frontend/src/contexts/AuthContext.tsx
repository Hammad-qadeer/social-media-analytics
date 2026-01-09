import React, { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authApi } from '../api/auth';
import { storage } from '../utils/storage';
import type { User, LoginRequest, RegisterRequest } from '../types/auth';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    register: (credentials: RegisterRequest) => Promise<void>;
    logout: () => Promise<void>;
    isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is already logged in
        const storedUser = storage.getUser();
        const token = storage.getAccessToken();

        if (storedUser && token) {
            setUser(storedUser);
        }

        setLoading(false);
    }, []);

    const login = async (credentials: LoginRequest) => {
        const data = await authApi.login(credentials);

        storage.setAccessToken(data.accessToken);
        storage.setRefreshToken(data.refreshToken);
        storage.setUser(data.user);

        setUser(data.user);
    };

    const register = async (credentials: RegisterRequest) => {
        const data = await authApi.register(credentials);

        storage.setAccessToken(data.accessToken);
        storage.setRefreshToken(data.refreshToken);
        storage.setUser(data.user);

        setUser(data.user);
    };

    const logout = async () => {
        try {
            await authApi.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            storage.clear();
            setUser(null);
        }
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
