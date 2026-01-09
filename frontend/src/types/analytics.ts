export interface DashboardData {
    summary: {
        totalPosts: number;
        publishedPosts: number;
        draftPosts: number;
        totalEngagement: number;
        avgEngagementRate: number;
        avgClickThroughRate: number;
        totalImpressions: number;
        totalClicks: number;
    };
    topPosts: Array<{
        postId: string;
        content: string;
        platform: string;
        publishedAt: Date;
        totalEngagement: number;
        engagementRate: number;
        performanceScore: number;
    }>;
    platformBreakdown: Array<{
        platform: string;
        totalPosts: number;
        totalEngagement: number;
        avgEngagementRate: number;
    }>;
    recentActivity: Array<{
        postId: string;
        content: string;
        platform: string;
        status: string;
        createdAt: Date;
        publishedAt?: Date;
    }>;
    engagement7Days: {
        total: number;
        average: number;
        change: number;
    };
    cached?: boolean;
}

export interface TrendsData {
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
    cached?: boolean;
}

export interface OptimalTime {
    dayOfWeek: number;
    hourOfDay: number;
    averageEngagement: number;
    confidenceScore: number;
    sampleSize: number;
}

export interface OptimalTimesData {
    optimalTimes: OptimalTime[];
    cached?: boolean;
}

export interface PostMetrics {
    metrics: {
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
    };
}
