import { apiClient } from './client';
import type { LoginRequest, RegisterRequest, AuthResponse, RefreshResponse } from '../types/auth';

export const authApi = {
    async login(credentials: LoginRequest): Promise<AuthResponse> {
        const { data } = await apiClient.post('/api/auth/login', credentials);
        return data;
    },

    async register(credentials: RegisterRequest): Promise<AuthResponse> {
        const { data } = await apiClient.post('/api/auth/register', credentials);
        return data;
    },

    async refresh(refreshToken: string): Promise<RefreshResponse> {
        const { data } = await apiClient.post('/api/auth/refresh', { refreshToken });
        return data;
    },

    async logout(): Promise<void> {
        await apiClient.post('/api/auth/logout');
    },
};
