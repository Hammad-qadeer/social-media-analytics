import type { User } from '../types/auth';

export const storage = {
    getAccessToken(): string | null {
        return localStorage.getItem('accessToken');
    },

    setAccessToken(token: string): void {
        localStorage.setItem('accessToken', token);
    },

    getRefreshToken(): string | null {
        return localStorage.getItem('refreshToken');
    },

    setRefreshToken(token: string): void {
        localStorage.setItem('refreshToken', token);
    },

    getUser(): User | null {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    setUser(user: User): void {
        localStorage.setItem('user', JSON.stringify(user));
    },

    clear(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    },
};
