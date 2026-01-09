import { apiClient } from './client';
import type { Post, CreatePostRequest, PostsResponse } from '../types/post';

export const postsApi = {
    async getPosts(params?: {
        page?: number;
        limit?: number;
        status?: string;
        platform?: string;
        search?: string;
    }): Promise<PostsResponse> {
        const { data } = await apiClient.get('/api/posts', { params });
        return data;
    },

    async getPost(id: string): Promise<Post> {
        const { data } = await apiClient.get(`/api/posts/${id}`);
        return data.post;
    },

    async createPost(post: CreatePostRequest): Promise<Post> {
        const { data } = await apiClient.post('/api/posts', post);
        return data.post;
    },

    async updatePost(id: string, post: Partial<CreatePostRequest>): Promise<Post> {
        const { data } = await apiClient.put(`/api/posts/${id}`, post);
        return data.post;
    },

    async deletePost(id: string): Promise<void> {
        await apiClient.delete(`/api/posts/${id}`);
    },
};
