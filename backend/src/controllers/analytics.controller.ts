import { Request, Response } from 'express';
import { Post } from '../models/Post';
import * as analyticsService from '../services/analytics.service';
import { cache } from '../utils/cache';

/**
 * Get analytics for a specific post
 * GET /api/posts/:id/analytics
 */
export const getPostAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const postId = req.params.id;

        // Check if post exists and user has access
        const post = await Post.findById(postId);
        if (!post) {
            res.status(404).json({ error: 'Post not found' });
            return;
        }

        // Check ownership (user's post or admin)
        if (req.user.role !== 'admin' && post.userId.toString() !== req.user.userId) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        // Get analytics
        const metrics = await analyticsService.getPostAnalytics(postId, req.user.userId);

        if (!metrics) {
            res.status(400).json({ error: 'Post must be published to view analytics' });
            return;
        }

        res.json({ metrics });
    } catch (error) {
        console.error('Get post analytics error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get optimal posting times for user
 * GET /api/analytics/optimal-times
 */
export const getOptimalTimes = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const cacheKey = `optimal-times:${req.user.userId}`;

        // Check cache first
        const cached = cache.get<unknown>(cacheKey);
        if (cached) {
            res.json({
                optimalTimes: cached,
                cached: true,
            });
            return;
        }

        // Calculate optimal times
        const optimalTimes = await analyticsService.getOptimalPostingTimes(req.user.userId);

        // Cache for 1 hour (3600 seconds)
        cache.set(cacheKey, optimalTimes, 3600);

        res.json({
            optimalTimes,
            cached: false,
        });
    } catch (error) {
        console.error('Get optimal times error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get engagement trends with time-series data
 * GET /api/analytics/trends?period=30d&granularity=daily&metric=engagement
 */
export const getTrends = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        // Parse and validate query params
        const period = (req.query.period as string) || '30d';
        const granularity = (req.query.granularity as string) || 'daily';
        const metric = (req.query.metric as string) || 'engagement';

        // Validate period
        if (!['7d', '30d', '90d'].includes(period)) {
            res.status(400).json({ error: 'Invalid period. Must be one of: 7d, 30d, 90d' });
            return;
        }

        // Validate granularity
        if (!['hourly', 'daily', 'weekly'].includes(granularity)) {
            res.status(400).json({ error: 'Invalid granularity. Must be one of: hourly, daily, weekly' });
            return;
        }

        // Validate metric
        if (!['engagement', 'likes', 'comments', 'shares', 'clicks', 'impressions'].includes(metric)) {
            res
                .status(400)
                .json({
                    error:
                        'Invalid metric. Must be one of: engagement, likes, comments, shares, clicks, impressions',
                });
            return;
        }

        const cacheKey = `trends:${req.user.userId}:${period}:${granularity}:${metric}`;

        // Check cache first
        const cached = cache.get<unknown>(cacheKey);
        if (cached) {
            res.json({
                ...cached,
                cached: true,
            });
            return;
        }

        // Calculate trends
        const trends = await analyticsService.getEngagementTrends(
            req.user.userId,
            period as '7d' | '30d' | '90d',
            granularity as 'hourly' | 'daily' | 'weekly',
            metric as 'engagement' | 'likes' | 'comments' | 'shares' | 'clicks' | 'impressions'
        );

        // Cache for 15 minutes (900 seconds)
        cache.set(cacheKey, trends, 900);

        res.json({
            ...trends,
            cached: false,
        });
    } catch (error) {
        console.error('Get trends error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

/**
 * Get dashboard overview with all key metrics
 * GET /api/analytics/dashboard
 */
export const getDashboard = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const cacheKey = `dashboard:${req.user.userId}`;

    // Check cache first
    const cached = cache.get<unknown>(cacheKey);
    if (cached) {
      res.json({
        ...cached,
        cached: true,
      });
      return;
    }

    // Get dashboard data
    const dashboard = await analyticsService.getDashboardOverview(req.user.userId);

    // Cache for 30 minutes (1800 seconds)
    cache.set(cacheKey, dashboard, 1800);

    res.json({
      ...dashboard,
      cached: false,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
