interface CacheEntry {
    value: unknown;
    expiresAt: number;
}

class CacheManager {
    private cache: Map<string, CacheEntry> = new Map();

    /**
     * Set a value in cache with TTL (time to live)
     * @param key Cache key
     * @param value Value to cache
     * @param ttlSeconds TTL in seconds
     */
    set(key: string, value: unknown, ttlSeconds: number): void {
        const expiresAt = Date.now() + ttlSeconds * 1000;
        this.cache.set(key, { value, expiresAt });
    }

    /**
     * Get a value from cache
     * @param key Cache key
     * @returns Cached value or null if expired/not found
     */
    get<T>(key: string): T | null {
        const entry = this.cache.get(key);

        if (!entry) {
            return null;
        }

        // Check if expired
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return null;
        }

        return entry.value as T;
    }

    /**
     * Invalidate cache entries
     * @param pattern Optional pattern to match keys (simple string matching)
     */
    invalidate(pattern?: string): void {
        if (!pattern) {
            // Clear all
            this.cache.clear();
            return;
        }

        // Clear keys matching pattern
        const keysToDelete: string[] = [];
        for (const key of this.cache.keys()) {
            if (key.includes(pattern)) {
                keysToDelete.push(key);
            }
        }

        keysToDelete.forEach(key => this.cache.delete(key));
    }

    /**
     * Get cache size
     */
    size(): number {
        return this.cache.size;
    }
}

// Export singleton instance
export const cache = new CacheManager();
