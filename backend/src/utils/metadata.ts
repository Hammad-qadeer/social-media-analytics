// Utility function to extract hashtags from content
export const extractHashtags = (content: string): string[] => {
    const hashtagRegex = /#[\w]+/g;
    const matches = content.match(hashtagRegex);
    return matches ? matches.map((tag) => tag.toLowerCase()) : [];
};

// Utility function to count words
export const countWords = (content: string): number => {
    return content.trim().split(/\s+/).filter((word) => word.length > 0).length;
};

// Calculate post metadata
export const calculateMetadata = (content: string): { hashtags: string[]; wordCount: number } => {
    return {
        hashtags: extractHashtags(content),
        wordCount: countWords(content),
    };
};
