import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { User } from './src/models/User';
import { Post } from './src/models/Post';
import { Engagement } from './src/models/Engagement';
import { calculateMetadata } from './src/utils/metadata';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/social-analytics';
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12');

// Sample post content for different platforms
const postContents = [
    "Excited to announce our new product launch! 🚀 #innovation #tech",
    "Tips for increasing engagement on social media 💡 Share your thoughts!",
    "Behind the scenes of our latest campaign 📸 #marketing",
    "Customer success story: How we helped XYZ Corp grow 200% 📈",
    "Join us for our webinar next week! Limited seats available 🎯",
    "Monday motivation: Success is not final, failure is not fatal ✨",
    "New blog post: 10 strategies for social media success 📝 Link in bio",
    "Thank you for 10K followers! 🎉 Here's what's coming next...",
    "Product update: We've listened to your feedback 🔧 #customersfirst",
    "Industry insights: The future of digital marketing 🌐",
    "Quick poll: What content do you want to see more of? 🤔",
    "Throwback to our first office! Look how far we've come 📍",
    "Employee spotlight: Meet Sarah from our design team 👋",
    "Weekend vibes! What are your plans? ☀️ #weekendmode",
    "Just launched our mobile app! Download now 📱 #appstore",
    "Case study: How we achieved 500% ROI for our client 💰",
    "Sustainability matters! Our commitment to green practices 🌱",
    "Webinar recap: Key takeaways and recordings 🎥",
    "Flash sale alert! 48 hours only 🔥 #limitedoffer",
    "Company culture: Why we love what we do ❤️ #teamwork",
    "Industry report: Top trends for 2026 📊 Download free",
    "Customer testimonial: Hear what they have to say 💬",
    "Hiring! Join our team as a Social Media Manager 🚀",
    "New partnership announcement with Brand XYZ 🤝",
    "Tutorial: Step-by-step guide to maximize ROI 📚",
    "Live Q&A session tomorrow at 3 PM! Drop your questions 🎤",
    "Milestone achieved: 1 million impressions this month! 🎊",
    "Product demo: See our platform in action 🖥️ #demo",
    "Expert interview: Insights from industry leaders 🎙️",
    "Giveaway alert! RT to win amazing prizes 🎁",
    "Data-driven decisions: Why analytics matter 📈 #data",
    "Success tip: Consistency is key to growth 🔑",
    "Behind the product: Our development process 💻",
    "Customer appreciation post: Thank you for your support! 🙏",
    "Infographic: Social media statistics you need to know 📉",
    "Team building event highlights! 🎯 #companyculture",
    "Product feature deep dive: Advanced analytics 🔍",
    "Thought leadership: The evolution of content marketing 📖",
    "User-generated content showcase! Tag us in your posts 📷",
    "Platform update: New features now live! ✨ #productupdate",
    "Industry event recap: What we learned at the conference 🎪",
    "Coffee chat with our CEO: AMA edition ☕",
    "Myth busting: Common misconceptions about social media 🎭",
    "Weekly roundup: Top posts from this week 📅",
    "Collaboration announcement: Exciting things coming 🚀",
    "How-to guide: Optimize your social media profiles 🛠️",
    "Inspirational quote of the day from industry leaders 💭",
    "Product comparison: Why choose us? 🏆 #competitive",
    "Community spotlight: Featuring our amazing users 🌟",
    "Year in review: Our biggest achievements 🎆 #2025recap",
];

const platforms = ['facebook', 'twitter', 'instagram', 'linkedin'];

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...\n');

        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Post.deleteMany({});
        await Engagement.deleteMany({});
        console.log('✅ Existing data cleared\n');

        // Create Users
        console.log('👥 Creating users...');
        const hashedPassword = await bcrypt.hash('Demo123!', BCRYPT_ROUNDS);

        const adminUser = await User.create({
            email: 'admin@demo.com',
            password: hashedPassword,
            role: 'admin',
        });
        console.log('✅ Admin user created: admin@demo.com');

        const regularUser = await User.create({
            email: 'user@demo.com',
            password: hashedPassword,
            role: 'user',
        });
        console.log('✅ Regular user created: user@demo.com\n');

        // Create Posts (50 published posts)
        console.log('📝 Creating 50 published posts...');
        const posts = [];
        const now = new Date();

        for (let i = 0; i < 50; i++) {
            // Spread posts over last 30 days
            const daysAgo = Math.floor(Math.random() * 30);
            const hoursAgo = Math.floor(Math.random() * 24);
            const publishedAt = new Date(now.getTime() - (daysAgo * 24 + hoursAgo) * 60 * 60 * 1000);

            const content = postContents[i % postContents.length];
            const platform = platforms[Math.floor(Math.random() * platforms.length)];
            const userId = Math.random() > 0.3 ? regularUser._id : adminUser._id; // 70% regular, 30% admin

            const post = await Post.create({
                userId,
                content,
                platform,
                status: 'published',
                publishedAt,
                metadata: calculateMetadata(content),
                createdAt: publishedAt,
                updatedAt: publishedAt,
            });

            posts.push(post);
        }
        console.log(`✅ Created ${posts.length} published posts\n`);

        // Create Engagement Data (5000+ records)
        console.log('📊 Generating 5000+ engagement records...');
        const engagements = [];
        const targetEngagements = 5000;

        // Distribute engagements across all posts
        for (const post of posts) {
            const postAge = (now.getTime() - post.publishedAt!.getTime()) / (1000 * 60 * 60); // hours

            // Older posts get more engagement records (accumulated over time)
            const baseCount = Math.max(50, Math.floor(postAge / 2));
            const variance = Math.floor(Math.random() * 50);
            const engagementCount = baseCount + variance;

            for (let i = 0; i < engagementCount; i++) {
                // Random time between post publish and now
                const timeSincePublish = Math.random() * postAge * 60 * 60 * 1000;
                const timestamp = new Date(post.publishedAt!.getTime() + timeSincePublish);

                const hourOfDay = timestamp.getHours();
                const dayOfWeek = timestamp.getDay();

                // Generate engagement with realistic variations
                const getTimeMultiplier = (hour: number) => {
                    if (hour >= 9 && hour <= 17) return 1.5;
                    if (hour >= 18 && hour <= 22) return 1.3;
                    return 0.7;
                };

                const baseMultiplier = getTimeMultiplier(hourOfDay);
                const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.2 : 1.0;
                const totalMultiplier = baseMultiplier * weekendMultiplier;

                const engagement = {
                    postId: post._id,
                    userId: post.userId,
                    timestamp,
                    platform: post.platform,
                    metrics: {
                        likes: Math.floor(Math.random() * 150 * totalMultiplier),
                        comments: Math.floor(Math.random() * 50 * totalMultiplier),
                        shares: Math.floor(Math.random() * 30 * totalMultiplier),
                        clicks: Math.floor(Math.random() * 300 * totalMultiplier),
                        impressions: Math.floor(500 + Math.random() * 2000 * totalMultiplier),
                    },
                    hourOfDay,
                    dayOfWeek,
                };

                engagements.push(engagement);
            }
        }

        // Insert engagements in batches
        const batchSize = 1000;
        for (let i = 0; i < engagements.length; i += batchSize) {
            const batch = engagements.slice(i, i + batchSize);
            await Engagement.insertMany(batch);
            console.log(`  ✓ Inserted ${Math.min(i + batchSize, engagements.length)} / ${engagements.length} engagements`);
        }

        console.log(`✅ Created ${engagements.length} engagement records\n`);

        // Summary
        console.log('📈 Seeding Summary:');
        console.log('==================');
        console.log(`👥 Users: 2 (1 admin, 1 regular)`);
        console.log(`📝 Posts: ${posts.length} (published)`);
        console.log(`📊 Engagements: ${engagements.length}`);
        console.log(`🗓️  Date Range: Last 30 days`);
        console.log(`🌐 Platforms: ${[...new Set(posts.map(p => p.platform))].join(', ')}\n`);

        console.log('🔐 Demo Credentials:');
        console.log('====================');
        console.log('Admin:');
        console.log('  Email: admin@demo.com');
        console.log('  Password: Demo123!\n');
        console.log('Regular User:');
        console.log('  Email: user@demo.com');
        console.log('  Password: Demo123!\n');

        console.log('✅ Database seeding completed successfully! 🎉\n');

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('👋 Disconnected from MongoDB');
    }
}

// Run seeding
seedDatabase();
