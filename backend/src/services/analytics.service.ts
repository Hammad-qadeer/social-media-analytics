import mongoose from 'mongoose';
import { Post } from '../models/Post';
import { Engagement } from '../models/Engagement';

interface PostMetrics {
    postId: string;
    totalEngagement: number;
    totalImpressions: number;
    totalClicks: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    engagementRate: number;
    clickThroughRate: number;
    avgEngagementPerHour: number;
    performanceScore: number;
    hoursSincePublished: number;
}

interface OptimalTimeSlot {
    dayOfWeek: number;
    hourOfDay: number;
    averageEngagement: number;
    confidenceScore: number;
    sampleSize: number;
}

/**
 * Calculate analytics for a specific post
 */
export const getPostAnalytics = async (postId: string, userId: string): Promise<PostMetrics | null> => {
    // Get post
    const post = await Post.findById(postId);
    if (!post) {
        return null;
    }

    // Check if post is published
    if (post.status !== 'published' || !post.publishedAt) {
        return null;
    }

    // Aggregate all engagement for this post
    const engagements = await Engagement.find({ postId }).lean();

    if (engagements.length === 0) {
        // No engagement data yet
        return {
            postId,
            totalEngagement: 0,
            totalImpressions: 0,
            totalClicks: 0,
            totalLikes: 0,
            totalComments: 0,
            totalShares: 0,
            engagementRate: 0,
            clickThroughRate: 0,
            avgEngagementPerHour: 0,
            performanceScore: 0,
            hoursSincePublished: 0,
        };
    }

    // Calculate totals
    let totalLikes = 0;
    let totalComments = 0;
    let totalShares = 0;
    let totalClicks = 0;
    let totalImpressions = 0;

    for (const eng of engagements) {
        totalLikes += eng.metrics.likes;
        totalComments += eng.metrics.comments;
        totalShares += eng.metrics.shares;
        totalClicks += eng.metrics.clicks;
        totalImpressions += eng.metrics.impressions;
    }

    const totalEngagement = totalLikes + totalComments + totalShares;

    // Calculate rates
    const engagementRate = totalImpressions > 0 ? (totalEngagement / totalImpressions) * 100 : 0;
    const clickThroughRate = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    // Calculate hours since published
    const now = new Date();
    const hoursSincePublished = (now.getTime() - post.publishedAt.getTime()) / (1000 * 60 * 60);
    const avgEngagementPerHour = hoursSincePublished > 0 ? totalEngagement / hoursSincePublished : 0;

    // Calculate performance score (weighted formula)
    // engagementRate * 0.4 + CTR * 0.3 + (shares/engagement) * 0.3
    const sharesRatio = totalEngagement > 0 ? (totalShares / totalEngagement) * 100 : 0;
    const performanceScore = engagementRate * 0.4 + clickThroughRate * 0.3 + sharesRatio * 0.3;

    return {
        postId,
        totalEngagement,
        totalImpressions,
        totalClicks,
        totalLikes,
        totalComments,
        totalShares,
        engagementRate: Number(engagementRate.toFixed(2)),
        clickThroughRate: Number(clickThroughRate.toFixed(2)),
        avgEngagementPerHour: Number(avgEngagementPerHour.toFixed(2)),
        performanceScore: Number(performanceScore.toFixed(2)),
        hoursSincePublished: Number(hoursSincePublished.toFixed(2)),
    };
};

/**
 * Calculate optimal posting times with weighted recent data and outlier filtering
 */
export const getOptimalPostingTimes = async (userId: string): Promise<OptimalTimeSlot[]> => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get all engagements from last 30 days for this user
    const engagements = await Engagement.find({
        userId,
        timestamp: { $gte: thirtyDaysAgo },
    }).lean();

    if (engagements.length === 0) {
        return [];
    }

    // Step 1: Calculate average engagement per post to identify outliers
    const postEngagementMap = new Map<string, number>();

    for (const eng of engagements) {
        const postIdStr = eng.postId.toString();
        const engagement = eng.metrics.likes + eng.metrics.comments + eng.metrics.shares;
        postEngagementMap.set(postIdStr, (postEngagementMap.get(postIdStr) || 0) + engagement);
    }

    // Calculate average and threshold (3x average)
    const totalPostEngagement = Array.from(postEngagementMap.values()).reduce((sum, val) => sum + val, 0);
    const avgPostEngagement = totalPostEngagement / postEngagementMap.size;
    const outlierThreshold = avgPostEngagement * 3;

    // Step 2: Filter out outliers
    const outlierPostIds = new Set<string>();
    for (const [postId, engagement] of postEngagementMap.entries()) {
        if (engagement > outlierThreshold) {
            outlierPostIds.add(postId);
        }
    }

    const filteredEngagements = engagements.filter((eng) => !outlierPostIds.has(eng.postId.toString()));

    if (filteredEngagements.length === 0) {
        return [];
    }

    // Step 3: Group by time slot (dayOfWeek + hourOfDay) with weighting
    interface SlotData {
        totalWeightedEngagement: number;
        totalWeight: number;
        sampleSize: number;
    }

    const slotsMap = new Map<string, SlotData>();

    for (const eng of filteredEngagements) {
        const key = `${eng.dayOfWeek}-${eng.hourOfDay}`;
        const engagement = eng.metrics.likes + eng.metrics.comments + eng.metrics.shares;

        // Apply time-based weighting (last 7 days = 2x, else 1x)
        const weight = eng.timestamp >= sevenDaysAgo ? 2 : 1;

        if (!slotsMap.has(key)) {
            slotsMap.set(key, {
                totalWeightedEngagement: 0,
                totalWeight: 0,
                sampleSize: 0,
            });
        }

        const slot = slotsMap.get(key)!;
        slot.totalWeightedEngagement += engagement * weight;
        slot.totalWeight += weight;
        slot.sampleSize++;
    }

    // Step 4: Calculate averages and confidence scores
    const slots: OptimalTimeSlot[] = [];
    let maxEngagement = 0;

    // First pass: calculate averages and find max
    for (const [key, data] of slotsMap.entries()) {
        const [dayOfWeek, hourOfDay] = key.split('-').map(Number);
        const averageEngagement = data.totalWeightedEngagement / data.totalWeight;

        if (averageEngagement > maxEngagement) {
            maxEngagement = averageEngagement;
        }

        slots.push({
            dayOfWeek,
            hourOfDay,
            averageEngagement,
            confidenceScore: 0, // Will calculate in second pass
            sampleSize: data.sampleSize,
        });
    }

    // Second pass: calculate confidence scores
    for (const slot of slots) {
        // Confidence = min(1, sampleSize/10) * (avgEngagement/maxEngagement)
        const sampleConfidence = Math.min(1, slot.sampleSize / 10);
        const engagementRatio = maxEngagement > 0 ? slot.averageEngagement / maxEngagement : 0;
        slot.confidenceScore = Number((sampleConfidence * engagementRatio).toFixed(2));
        slot.averageEngagement = Number(slot.averageEngagement.toFixed(2));
    }

    // Step 5: Sort by average engagement and return top 5
    return slots.sort((a, b) => b.averageEngagement - a.averageEngagement).slice(0, 5);
};

/**
 * Get engagement trends over time with moving averages and growth metrics
 * OPTIMIZED: Uses MongoDB aggregation pipeline for better performance
 */
export const getEngagementTrends = async (
    userId: string,
    period: '7d' | '30d' | '90d',
    granularity: 'hourly' | 'daily' | 'weekly',
    metric: 'engagement' | 'likes' | 'comments' | 'shares' | 'clicks' | 'impressions'
): Promise<{
    period: string;
    granularity: string;
    metric: string;
    data: Array<{
        timestamp: string;
        value: number;
        movingAvg7d?: number;
        movingAvg30d?: number;
    }>;
    summary: {
        total: number;
        average: number;
        peak: number;
        currentPeriod: number;
        previousPeriod: number;
        growth: number;
    };
}> => {
    const now = new Date();

    // Calculate period duration in milliseconds
    const periodDays = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const periodDuration = periodDays * 24 * 60 * 60 * 1000;

    // Get current period range
    const currentStart = new Date(now.getTime() - periodDuration);
    const currentEnd = now;

    // Get previous period range (for growth calculation)
    const previousStart = new Date(currentStart.getTime() - periodDuration);
    const previousEnd = currentStart;

    // Build metric calculation expression for aggregation
    const metricExpression =
        metric === 'engagement'
            ? { $add: ['$metrics.likes', '$metrics.comments', '$metrics.shares'] }
            : metric === 'likes'
                ? '$metrics.likes'
                : metric === 'comments'
                    ? '$metrics.comments'
                    : metric === 'shares'
                        ? '$metrics.shares'
                        : metric === 'clicks'
                            ? '$metrics.clicks'
                            : '$metrics.impressions';

    // Build date format expression based on granularity
    let dateFormat: string;
    let dateExpression: any;

    if (granularity === 'hourly') {
        dateFormat = '%Y-%m-%dT%H:00:00';
        dateExpression = { $dateToString: { format: dateFormat, date: '$timestamp' } };
    } else if (granularity === 'daily') {
        dateFormat = '%Y-%m-%d';
        dateExpression = { $dateToString: { format: dateFormat, date: '$timestamp' } };
    } else {
        // Weekly: Get Sunday of the week
        dateExpression = {
            $dateToString: {
                format: '%Y-%m-%d',
                date: {
                    $dateFromParts: {
                        year: { $year: '$timestamp' },
                        month: { $month: '$timestamp' },
                        day: {
                            $subtract: [
                                { $dayOfMonth: '$timestamp' },
                                { $dayOfWeek: '$timestamp' }
                            ]
                        }
                    }
                }
            }
        };
    }

    // MongoDB Aggregation Pipeline for Current Period
    const currentAggregation = await Engagement.aggregate([
        // Stage 1: Filter by user and date range
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                timestamp: { $gte: currentStart, $lte: currentEnd }
            }
        },
        // Stage 2: Add calculated fields
        {
            $addFields: {
                metricValue: metricExpression,
                timeKey: dateExpression
            }
        },
        // Stage 3: Group by time key and sum values
        {
            $group: {
                _id: '$timeKey',
                value: { $sum: '$metricValue' }
            }
        },
        // Stage 4: Sort by timestamp
        {
            $sort: { _id: 1 }
        }
    ]);

    // MongoDB Aggregation for Previous Period (for growth calculation)
    const previousAggregation = await Engagement.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                timestamp: { $gte: previousStart, $lt: previousEnd }
            }
        },
        {
            $addFields: {
                metricValue: metricExpression
            }
        },
        {
            $group: {
                _id: null,
                total: { $sum: '$metricValue' }
            }
        }
    ]);

    // Convert aggregation results to map
    const aggregatedMap = new Map<string, number>();
    for (const item of currentAggregation) {
        aggregatedMap.set(item._id, item.value);
    }

    // Helper to get week start (Sunday)
    const getWeekStart = (date: Date): Date => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day;
        return new Date(d.setDate(diff));
    };

    // Helper to get time key (for gap filling)
    const getTimeKey = (date: Date): string => {
        switch (granularity) {
            case 'hourly':
                return date.toISOString().slice(0, 13) + ':00:00';
            case 'daily':
                return date.toISOString().slice(0, 10);
            case 'weekly':
                return getWeekStart(date).toISOString().slice(0, 10);
            default:
                return date.toISOString().slice(0, 10);
        }
    };

    // Generate all time slots in range (gap filling)
    const allSlots: string[] = [];
    let current = new Date(currentStart);

    while (current <= currentEnd) {
        allSlots.push(getTimeKey(current));

        // Increment based on granularity
        if (granularity === 'hourly') {
            current = new Date(current.getTime() + 60 * 60 * 1000);
        } else if (granularity === 'daily') {
            current = new Date(current.getTime() + 24 * 60 * 60 * 1000);
        } else {
            // weekly
            current = new Date(current.getTime() + 7 * 24 * 60 * 60 * 1000);
        }
    }

    // Remove duplicates and sort
    const uniqueSlots = Array.from(new Set(allSlots)).sort();

    // Build time-series data with gap-filled values
    const timeSeriesData: Array<{
        timestamp: string;
        value: number;
        movingAvg7d?: number;
        movingAvg30d?: number;
    }> = uniqueSlots.map((timestamp) => ({
        timestamp,
        value: aggregatedMap.get(timestamp) || 0,
    }));

    // Calculate moving averages
    for (let i = 0; i < timeSeriesData.length; i++) {
        // 7-period moving average (always calculate)
        const start7 = Math.max(0, i - 6);
        const window7 = timeSeriesData.slice(start7, i + 1);
        const avg7 = window7.reduce((sum, d) => sum + d.value, 0) / window7.length;
        timeSeriesData[i].movingAvg7d = Number(avg7.toFixed(2));

        // 30-period moving average (only for 30d+ periods with daily granularity)
        if (periodDays >= 30 && granularity === 'daily') {
            const start30 = Math.max(0, i - 29);
            const window30 = timeSeriesData.slice(start30, i + 1);
            const avg30 = window30.reduce((sum, d) => sum + d.value, 0) / window30.length;
            timeSeriesData[i].movingAvg30d = Number(avg30.toFixed(2));
        }
    }

    // Calculate summary stats
    const currentTotal = timeSeriesData.reduce((sum, d) => sum + d.value, 0);
    const average = timeSeriesData.length > 0 ? currentTotal / timeSeriesData.length : 0;
    const peak = Math.max(...timeSeriesData.map((d) => d.value), 0);

    // Get previous period total from aggregation
    const previousTotal = previousAggregation.length > 0 ? previousAggregation[0].total : 0;

    // Calculate growth percentage
    const growth =
        previousTotal > 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : 0;

    return {
        period,
        granularity,
        metric,
        data: timeSeriesData,
        summary: {
            total: currentTotal,
            average: Number(average.toFixed(2)),
            peak,
            currentPeriod: currentTotal,
            previousPeriod: previousTotal,
            growth: Number(growth.toFixed(2)),
        },
    };
};

/**
 * Get comprehensive dashboard overview with all key metrics
 */
export const getDashboardOverview = async (userId: string) => {
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    // Fetch all posts for user
    const allPosts = await Post.find({ userId }).lean();
    const publishedPosts = allPosts.filter((p) => p.status === 'published');
    const draftPosts = allPosts.filter((p) => p.status === 'draft');

    // Fetch engagements (last 90 days)
    const engagements = await Engagement.find({
        userId,
        timestamp: { $gte: ninetyDaysAgo },
    }).lean();

    // Calculate summary stats
    let totalEngagement = 0;
    let totalImpressions = 0;
    let totalClicks = 0;

    for (const eng of engagements) {
        totalEngagement += eng.metrics.likes + eng.metrics.comments + eng.metrics.shares;
        totalImpressions += eng.metrics.impressions;
        totalClicks += eng.metrics.clicks;
    }

    const avgEngagementRate =
        totalImpressions > 0 ? (totalEngagement / totalImpressions) * 100 : 0;
    const avgClickThroughRate = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

    // Calculate top posts by performance score
    const postMetricsMap = new Map();

    for (const eng of engagements) {
        const postIdStr = eng.postId.toString();
        if (!postMetricsMap.has(postIdStr)) {
            const post = publishedPosts.find((p) => p._id.toString() === postIdStr);
            if (!post) continue;

            postMetricsMap.set(postIdStr, {
                post,
                totalEngagement: 0,
                totalImpressions: 0,
                totalClicks: 0,
                totalLikes: 0,
                totalComments: 0,
                totalShares: 0,
            });
        }

        const metrics = postMetricsMap.get(postIdStr);
        metrics.totalLikes += eng.metrics.likes;
        metrics.totalComments += eng.metrics.comments;
        metrics.totalShares += eng.metrics.shares;
        metrics.totalClicks += eng.metrics.clicks;
        metrics.totalImpressions += eng.metrics.impressions;
        metrics.totalEngagement += eng.metrics.likes + eng.metrics.comments + eng.metrics.shares;
    }

    // Calculate performance scores and create top posts array
    const topPostsData = Array.from(postMetricsMap.values())
        .map((data) => {
            const engagementRate =
                data.totalImpressions > 0 ? (data.totalEngagement / data.totalImpressions) * 100 : 0;
            const clickThroughRate =
                data.totalImpressions > 0 ? (data.totalClicks / data.totalImpressions) * 100 : 0;
            const sharesRatio =
                data.totalEngagement > 0 ? (data.totalShares / data.totalEngagement) * 100 : 0;
            const performanceScore = engagementRate * 0.4 + clickThroughRate * 0.3 + sharesRatio * 0.3;

            return {
                postId: data.post._id.toString(),
                content: data.post.content.slice(0, 100),
                platform: data.post.platform,
                publishedAt: data.post.publishedAt,
                totalEngagement: data.totalEngagement,
                engagementRate: Number(engagementRate.toFixed(2)),
                performanceScore: Number(performanceScore.toFixed(2)),
            };
        })
        .sort((a, b) => b.performanceScore - a.performanceScore)
        .slice(0, 5);

    // Calculate platform breakdown
    const platformMap = new Map();

    for (const post of publishedPosts) {
        const platform = post.platform;
        if (!platformMap.has(platform)) {
            platformMap.set(platform, {
                totalPosts: 0,
                totalEngagement: 0,
                totalImpressions: 0,
            });
        }

        const data = platformMap.get(platform);
        data.totalPosts++;

        // Add engagement for this post
        const postMetrics = postMetricsMap.get(post._id.toString());
        if (postMetrics) {
            data.totalEngagement += postMetrics.totalEngagement;
            data.totalImpressions += postMetrics.totalImpressions;
        }
    }

    const platformBreakdown = Array.from(platformMap.entries()).map(([platform, data]) => ({
        platform,
        totalPosts: data.totalPosts,
        totalEngagement: data.totalEngagement,
        avgEngagementRate:
            data.totalImpressions > 0 ? Number(((data.totalEngagement / data.totalImpressions) * 100).toFixed(2)) : 0,
    }));

    // Get recent activity (last 10 posts)
    const recentActivity = allPosts
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 10)
        .map((post) => ({
            postId: post._id.toString(),
            content: post.content.slice(0, 50),
            platform: post.platform,
            status: post.status,
            createdAt: post.createdAt,
            publishedAt: post.publishedAt,
        }));

    // Calculate 7-day engagement trend
    const last7DaysEngagements = engagements.filter((e) => e.timestamp >= sevenDaysAgo);
    const previous7DaysEngagements = engagements.filter(
        (e) => e.timestamp >= fourteenDaysAgo && e.timestamp < sevenDaysAgo
    );

    const current7DaysTotal = last7DaysEngagements.reduce(
        (sum, e) => sum + e.metrics.likes + e.metrics.comments + e.metrics.shares,
        0
    );
    const previous7DaysTotal = previous7DaysEngagements.reduce(
        (sum, e) => sum + e.metrics.likes + e.metrics.comments + e.metrics.shares,
        0
    );

    const change7Days =
        previous7DaysTotal > 0 ? ((current7DaysTotal - previous7DaysTotal) / previous7DaysTotal) * 100 : 0;

    return {
        summary: {
            totalPosts: allPosts.length,
            publishedPosts: publishedPosts.length,
            draftPosts: draftPosts.length,
            totalEngagement,
            avgEngagementRate: Number(avgEngagementRate.toFixed(2)),
            avgClickThroughRate: Number(avgClickThroughRate.toFixed(2)),
            totalImpressions,
            totalClicks,
        },
        topPosts: topPostsData,
        platformBreakdown,
        recentActivity,
        engagement7Days: {
            total: current7DaysTotal,
            average: Number((current7DaysTotal / 7).toFixed(2)),
            change: Number(change7Days.toFixed(2)),
        },
    };
};
