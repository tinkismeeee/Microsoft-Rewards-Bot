import { Page } from 'rebrowser-playwright';
import { Workers } from '../Workers';
import { DashboardData } from '../../interface/DashboardData';
export declare class Search extends Workers {
    private bingHome;
    private searchPageURL;
    doSearch(page: Page, data: DashboardData): Promise<void>;
    private bingSearch;
    private getGoogleTrends;
    private extractJsonFromResponse;
    private getRelatedTerms;
    private randomScroll;
    private clickRandomLink;
    private closeTabs;
    private calculatePoints;
    private closeContinuePopup;
    /**
     * Calculate Jaccard similarity between two strings (word-level)
     * Used for semantic deduplication to avoid ban-pattern queries
     */
    private jaccardSimilarity;
    /**
     * Combined exact + semantic deduplication in single pass (performance optimized)
     * Filters both case-insensitive exact duplicates and semantically similar queries
     */
    private combinedDeduplication;
    /**
     * Semantic deduplication for string arrays (used for related terms)
     */
    private semanticDedupStrings;
}
//# sourceMappingURL=Search.d.ts.map