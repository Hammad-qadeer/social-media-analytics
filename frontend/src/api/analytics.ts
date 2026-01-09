import { apiClient } from './client';
import type { DashboardData, TrendsData, OptimalTimesData, PostMetrics } from '../types/analytics';

export const analyticsApi = {
    async getDashboard(): Promise<DashboardData> {
        const { data } = await apiClient.get('/api/analytics/dashboard');
        return data;
    },

    async getTrends(params: {
        period: '7d' | '30d' | '90d';
        granularity: 'hourly' | 'daily' | 'weekly';
        metric: 'engagement' | 'likes' | 'comments' | 'shares' | 'clicks' | 'impressions';
    }): Promise<TrendsData> {
        const { data } = await apiClient.get('/api/analytics/trends', { params });
        return data;
    },

    async getOptimalTimes(): Promise<OptimalTimesData> {
        const { data } = await apiClient.get('/api/analytics/optimal-times');
        return data;
    },

    async getPostAnalytics(postId: string): Promise<PostMetrics> {
        const { data } = await apiClient.get(`/api/posts/${postId}/analytics`);
        return data;
    },
};
