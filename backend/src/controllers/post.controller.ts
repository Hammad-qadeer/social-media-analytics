import { Request, Response } from 'express';
import { Post } from '../models/Post';
import { calculateMetadata } from '../utils/metadata';
import { CreatePostInput, UpdatePostInput } from '../validators/post.validator';

export const create = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const { content, platform, status, scheduledAt } = req.body as CreatePostInput;

        // Calculate metadata
        const metadata = calculateMetadata(content);

        // Prepare post data
        const postData: any = {
            userId: req.user.userId,
            content,
            platform,
            status: status || 'draft', // Default to draft if not provided
            scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
            metadata,
        };

        // Set publishedAt if status is published
        if (status === 'published') {
            postData.publishedAt = new Date();
        }

        // Create post
        const post = await Post.create(postData);

        res.status(201).json({
            message: 'Post created successfully',
            post,
        });
    } catch (error) {
        console.error('Create post error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getAll = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        // Parse query parameters
        const page = parseInt(req.query.page as string) || 1;
        const limit = Math.min(parseInt(req.query.limit as string) || 10, 100); // Max 100
        const { status, platform, startDate, endDate, search, sortBy, order } = req.query;

        // Build query
        const query: Record<string, unknown> = {};

        // Users see only their posts, admin sees all
        if (req.user.role !== 'admin') {
            query.userId = req.user.userId;
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by platform
        if (platform) {
            query.platform = platform;
        }

        // Filter by date range
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) {
                (query.createdAt as Record<string, unknown>).$gte = new Date(startDate as string);
            }
            if (endDate) {
                (query.createdAt as Record<string, unknown>).$lte = new Date(endDate as string);
            }
        }

        // Search in content
        if (search) {
            query.content = { $regex: search, $options: 'i' }; // Case-insensitive
        }

        // Build sort
        const sortField = (sortBy as string) || 'createdAt';
        const sortOrder = order === 'asc' ? 1 : -1;
        const sort: Record<string, 1 | -1> = { [sortField]: sortOrder };

        // Execute query with pagination
        const skip = (page - 1) * limit;
        const [posts, total] = await Promise.all([
            Post.find(query).sort(sort).skip(skip).limit(limit).lean(),
            Post.countDocuments(query),
        ]);

        res.json({
            posts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get posts error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getById = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }

        // Check ownership (already done by middleware, but double-check)
        if (req.user.role !== 'admin' && post.userId.toString() !== req.user.userId) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        res.json({ post });
    } catch (error) {
        console.error('Get post error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const update = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }

        // Check ownership
        if (req.user.role !== 'admin' && post.userId.toString() !== req.user.userId) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        // CRITICAL: Block updates if post is published
        if (post.status === 'published') {
            res.status(400).json({ error: 'Cannot update published posts' });
            return;
        }

        const updateData = req.body as UpdatePostInput;

        // Update fields
        if (updateData.content !== undefined) {
            post.content = updateData.content;
            // Recalculate metadata if content changed
            post.metadata = calculateMetadata(updateData.content);
        }
        if (updateData.platform !== undefined) {
            post.platform = updateData.platform;
        }
        if (updateData.status !== undefined) {
            post.status = updateData.status;
            // Set publishedAt if status changed to published
            if (updateData.status === 'published' && !post.publishedAt) {
                post.publishedAt = new Date();
            }
        }
        if (updateData.scheduledAt !== undefined) {
            post.scheduledAt = new Date(updateData.scheduledAt);
        }

        await post.save();

        res.json({
            message: 'Post updated successfully',
            post,
        });
    } catch (error) {
        console.error('Update post error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deletePost = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }

        // Check ownership
        if (req.user.role !== 'admin' && post.userId.toString() !== req.user.userId) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        // CRITICAL: Block deletion if post is published
        if (post.status === 'published') {
            res.status(400).json({ error: 'Cannot delete published posts' });
            return;
        }

        await Post.findByIdAndDelete(req.params.id);

        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error('Delete post error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
