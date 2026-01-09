import mongoose, { Document, Schema } from 'mongoose';

export interface IEngagement extends Document {
    postId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    timestamp: Date;
    platform: string;
    metrics: {
        likes: number;
        comments: number;
        shares: number;
        clicks: number;
        impressions: number;
    };
    hourOfDay: number; // 0-23
    dayOfWeek: number; // 0-6 (0=Sunday)
}

const engagementSchema = new Schema<IEngagement>(
    {
        postId: {
            type: Schema.Types.ObjectId,
            ref: 'Post',
            required: true,
            index: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        timestamp: {
            type: Date,
            required: true,
            default: Date.now,
            index: true,
        },
        platform: {
            type: String,
            required: true,
        },
        metrics: {
            likes: { type: Number, default: 0 },
            comments: { type: Number, default: 0 },
            shares: { type: Number, default: 0 },
            clicks: { type: Number, default: 0 },
            impressions: { type: Number, default: 0 },
        },
        hourOfDay: {
            type: Number,
            required: true,
            min: 0,
            max: 23,
            index: true,
        },
        dayOfWeek: {
            type: Number,
            required: true,
            min: 0,
            max: 6,
            index: true,
        },
    },
    {
        timestamps: false, // We manage timestamp manually
    }
);

// Compound indexes as specified
engagementSchema.index({ postId: 1, timestamp: -1 });
engagementSchema.index({ userId: 1, timestamp: -1 });
engagementSchema.index({ userId: 1, dayOfWeek: 1, hourOfDay: 1 });

// TTL index - documents expire after 90 days (7776000 seconds)
engagementSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });

export const Engagement = mongoose.model<IEngagement>('Engagement', engagementSchema);
