import cron from 'node-cron';
import { Post } from '../models/Post';
import { Engagement } from '../models/Engagement';
import {
    getHourOfDay,
    getDayOfWeek,
    getTimeMultiplier,
    getPostAgeMultiplier,
    generateRandomMetrics,
} from '../utils/engagement';

// Engagement simulator - runs every 30 seconds
export const startEngagementSimulator = (): void => {
    // Run every 30 seconds: */30 * * * * *
    cron.schedule('*/30 * * * * *', async () => {
        try {
            console.log('🔄 Engagement simulator running...');

            // Find all published posts
            const publishedPosts = await Post.find({ status: 'published', publishedAt: { $exists: true } })
                .select('_id userId platform publishedAt')
                .lean();

            if (publishedPosts.length === 0) {
                console.log('No published posts found for engagement simulation');
                return;
            }

            const now = new Date();
            const hour = getHourOfDay(now);
            const dayOfWeek = getDayOfWeek(now);

            // Generate engagement for each published post
            for (const post of publishedPosts) {
                // Calculate multipliers
                const timeMultiplier = getTimeMultiplier(hour, dayOfWeek);
                const ageMultiplier = getPostAgeMultiplier(post.publishedAt!);
                const combinedMultiplier = timeMultiplier * ageMultiplier;

                // Generate random metrics
                const metrics = generateRandomMetrics(combinedMultiplier);

                // Create engagement record
                await Engagement.create({
                    postId: post._id,
                    userId: post.userId,
                    timestamp: now,
                    platform: post.platform,
                    metrics,
                    hourOfDay: hour,
                    dayOfWeek,
                });

                console.log(
                    `Generated engagement for post ${post._id}: likes=${metrics.likes}, comments=${metrics.comments}, shares=${metrics.shares}, clicks=${metrics.clicks}, impressions=${metrics.impressions}`
                );
            }

            console.log(`✅ Generated engagement for ${publishedPosts.length} posts`);
        } catch (error) {
            console.error('❌ Engagement simulator error:', error);
        }
    });

    console.log('✅ Engagement simulator started (runs every 30 seconds)');
};
