export interface Post {
    _id: string;
    userId: string;
    content: string;
    platform: 'facebook' | 'twitter' | 'instagram' | 'linkedin';
    status: 'draft' | 'scheduled' | 'published';
    scheduledAt?: Date;
    publishedAt?: Date;
    metadata: {
        hashtags: string[];
        wordCount: number;
    };
    createdAt: Date;
    updatedAt: Date;
}

export interface CreatePostRequest {
    content: string;
    platform: 'facebook' | 'twitter' | 'instagram' | 'linkedin';
    status: 'draft' | 'published';
    scheduledAt?: string;
}

export interface PostsResponse {
    posts: Post[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}
