import mongoose, { Document, Schema } from 'mongoose';

export interface IPost extends Document {
    userId: mongoose.Types.ObjectId;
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

const postSchema = new Schema<IPost>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        content: {
            type: String,
            required: true,
            maxlength: 1000,
        },
        platform: {
            type: String,
            enum: ['facebook', 'twitter', 'instagram', 'linkedin'],
            required: true,
            index: true,
        },
        status: {
            type: String,
            enum: ['draft', 'scheduled', 'published'],
            default: 'draft',
            index: true,
        },
        scheduledAt: {
            type: Date,
            index: true,
        },
        publishedAt: {
            type: Date,
            index: true,
        },
        metadata: {
            hashtags: {
                type: [String],
                default: [],
            },
            wordCount: {
                type: Number,
                default: 0,
            },
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes as specified in requirements
postSchema.index({ userId: 1, status: 1, createdAt: -1 });
postSchema.index({ userId: 1, platform: 1 });
postSchema.index({ status: 1, scheduledAt: 1 });
postSchema.index({ status: 1, publishedAt: -1 });

// Index createdAt for general sorting
postSchema.index({ createdAt: -1 });

export const Post = mongoose.model<IPost>('Post', postSchema);
