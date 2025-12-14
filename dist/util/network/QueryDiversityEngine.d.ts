import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
type HttpClient = Pick<typeof axios, 'request'> | {
    request: (config: AxiosRequestConfig) => Promise<AxiosResponse>;
};
export interface QueryDiversityConfig {
    sources: Array<'google-trends' | 'reddit' | 'news' | 'wikipedia' | 'local-fallback'>;
    deduplicate: boolean;
    mixStrategies: boolean;
    maxQueriesPerSource: number;
    cacheMinutes: number;
}
/**
 * QueryDiversityEngine fetches search queries from multiple sources to avoid patterns.
 * Supports Google Trends, Reddit, News APIs, Wikipedia, and local fallbacks.
 */
export declare class QueryDiversityEngine {
    private config;
    private cache;
    private util;
    private logger?;
    private httpClient;
    constructor(config?: Partial<QueryDiversityConfig>, logger?: (source: string, message: string, level?: 'info' | 'warn' | 'error') => void, httpClient?: HttpClient);
    private log;
    /**
     * Generic HTTP fetch with error handling and timeout
     */
    private fetchHttp;
    /**
     * Fetch diverse queries from configured sources
     */
    fetchQueries(count: number): Promise<string[]>;
    /**
     * Fetch from a specific source with caching
     */
    private getFromSource;
    /**
     * Fetch from Google Trends (existing logic can be reused)
     */
    private fetchGoogleTrends;
    /**
     * Fetch from Reddit (top posts from popular subreddits)
     */
    private fetchReddit;
    /**
     * Fetch from News API (requires API key - fallback to headlines scraping)
     */
    private fetchNews;
    /**
     * Fallback news scraper (BBC/CNN headlines)
     */
    private fetchNewsFallback;
    /**
     * Fetch from Wikipedia (featured articles / trending topics)
     */
    private fetchWikipedia;
    /**
     * Local fallback queries (curated list)
     */
    private getLocalFallback;
    /**
     * Interleave queries from different sources for diversity
     * Uses a simple round-robin approach based on order of sources in config
     */
    private interleaveQueries;
    /**
     * Clear cache (call between runs)
     */
    clearCache(): void;
    /**
     * Clean expired entries from cache automatically
     */
    private cleanExpiredCache;
}
export {};
//# sourceMappingURL=QueryDiversityEngine.d.ts.map