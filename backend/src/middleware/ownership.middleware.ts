import { Request, Response, NextFunction } from 'express';
import { Post } from '../models/Post';

export const checkPostOwnership = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const postId = req.params.id;
        const post = await Post.findById(postId);

        if (!post) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }

        // Admin can access all posts
        if (req.user.role === 'admin') {
            next();
            return;
        }

        // Check if user owns the post
        if (post.userId.toString() !== req.user.userId) {
            res.status(403).json({ error: 'You do not have permission to access this post' });
            return;
        }

        next();
    } catch (error) {
        console.error('Ownership check error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
