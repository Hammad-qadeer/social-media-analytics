// Get hour of day (0-23) from date
export const getHourOfDay = (date: Date): number => {
    return date.getHours();
};

// Get day of week (0-6, where 0=Sunday) from date
export const getDayOfWeek = (date: Date): number => {
    return date.getDay();
};

// Calculate time-of-day multiplier
export const getTimeMultiplier = (hour: number, dayOfWeek: number): number => {
    // Weekend multiplier (Saturday=6, Sunday=0)
    let weekendMultiplier = 1.0;
    if (dayOfWeek === 0) {
        // Sunday
        weekendMultiplier = 0.6 + Math.random() * 0.2; // 0.6-0.8x
    } else if (dayOfWeek === 6) {
        // Saturday
        weekendMultiplier = 0.6 + Math.random() * 0.1; // 0.6-0.7x
    } else {
        // Weekday
        weekendMultiplier = 1.0 + Math.random() * 0.2; // 1.0-1.2x
    }

    // Time of day multiplier
    let hourMultiplier = 1.0;
    if (hour >= 0 && hour < 9) {
        // Early morning: low activity
        hourMultiplier = 0.5 + Math.random() * 0.3; // 0.5-0.8x
    } else if (hour >= 9 && hour < 12) {
        // Morning peak
        hourMultiplier = 1.5 + Math.random() * 0.5; // 1.5-2.0x
    } else if (hour >= 12 && hour < 14) {
        // Lunch dip
        hourMultiplier = 1.2 + Math.random() * 0.3; // 1.2-1.5x
    } else if (hour >= 14 && hour < 17) {
        // Afternoon peak
        hourMultiplier = 1.5 + Math.random() * 0.5; // 1.5-2.0x
    } else if (hour >= 17 && hour < 20) {
        // Evening
        hourMultiplier = 1.0 + Math.random() * 0.3; // 1.0-1.3x
    } else {
        // Late night
        hourMultiplier = 0.7 + Math.random() * 0.3; // 0.7-1.0x
    }

    return hourMultiplier * weekendMultiplier;
};

// Calculate post age multiplier based on how long ago it was published
export const getPostAgeMultiplier = (publishedAt: Date): number => {
    const now = new Date();
    const ageInHours = (now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60);

    if (ageInHours < 24) {
        // Very fresh: < 24 hours
        return 2.0 + Math.random() * 1.0; // 2.0-3.0x
    } else if (ageInHours < 24 * 7) {
        // Fresh: 1-7 days
        return 1.2 + Math.random() * 0.3; // 1.2-1.5x
    } else if (ageInHours < 24 * 30) {
        // Normal: 7-30 days
        return 0.8 + Math.random() * 0.2; // 0.8-1.0x
    } else {
        // Old: > 30 days
        return 0.5 + Math.random() * 0.3; // 0.5-0.8x
    }
};

// Generate random engagement metrics with multipliers applied
export const generateRandomMetrics = (
    baseMultiplier: number
): {
    likes: number;
    comments: number;
    shares: number;
    clicks: number;
    impressions: number;
} => {
    // Base random ranges
    const baseLikes = 10 + Math.floor(Math.random() * 40); // 10-50
    const baseComments = 2 + Math.floor(Math.random() * 18); // 2-20
    const baseShares = 1 + Math.floor(Math.random() * 14); // 1-15
    const baseClicks = 20 + Math.floor(Math.random() * 80); // 20-100
    const baseImpressions = 200 + Math.floor(Math.random() * 800); // 200-1000

    // Apply multiplier
    return {
        likes: Math.max(0, Math.floor(baseLikes * baseMultiplier)),
        comments: Math.max(0, Math.floor(baseComments * baseMultiplier)),
        shares: Math.max(0, Math.floor(baseShares * baseMultiplier)),
        clicks: Math.max(0, Math.floor(baseClicks * baseMultiplier)),
        impressions: Math.max(100, Math.floor(baseImpressions * baseMultiplier)), // Min 100 impressions
    };
};
