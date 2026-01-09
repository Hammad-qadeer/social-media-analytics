import { z } from 'zod';

export const createPostSchema = z.object({
    content: z.string().min(1).max(1000),
    platform: z.enum(['facebook', 'twitter', 'instagram', 'linkedin'], {
        message: 'Invalid platform',
    }),
    status: z.enum(['draft', 'scheduled', 'published']).optional().default('draft'),
    scheduledAt: z.string().optional(),
});

export const updatePostSchema = z.object({
    content: z.string().min(1).max(1000).optional(),
    platform: z.enum(['facebook', 'twitter', 'instagram', 'linkedin']).optional(),
    status: z.enum(['draft', 'scheduled', 'published']).optional(),
    scheduledAt: z.string().datetime().optional(),
});

export const listPostsSchema = z.object({
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
    status: z.enum(['draft', 'scheduled', 'published']).optional(),
    platform: z.enum(['facebook', 'twitter', 'instagram', 'linkedin']).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    search: z.string().optional(),
    sortBy: z.enum(['createdAt', 'publishedAt', 'platform']).optional().default('createdAt'),
    order: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
export type ListPostsQuery = z.infer<typeof listPostsSchema>;

