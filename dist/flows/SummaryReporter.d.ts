/**
 * Summary Reporter Module
 * Extracted from index.ts to improve maintainability and testability
 *
 * Handles reporting and notifications:
 * - Points collection summaries
 * - Webhook notifications
 * - Ntfy push notifications
 * - Job state updates
 */
import type { Config } from '../interface/Config';
export interface AccountResult {
    email: string;
    pointsEarned: number;
    runDuration: number;
    initialPoints: number;
    finalPoints: number;
    desktopPoints: number;
    mobilePoints: number;
    errors?: string[];
    banned?: boolean;
}
export interface SummaryData {
    accounts: AccountResult[];
    startTime: Date;
    endTime: Date;
    totalPoints: number;
    successCount: number;
    failureCount: number;
}
export declare class SummaryReporter {
    private config;
    private jobState?;
    constructor(config: Config);
    /**
     * Send comprehensive summary via webhook with complete statistics
     */
    sendWebhookSummary(summary: SummaryData): Promise<void>;
    /**
     * Send separate webhook for accounts with errors or bans
     */
    private sendErrorReport;
    /**
     * Send push notification via Ntfy
     */
    sendPushNotification(summary: SummaryData): Promise<void>;
    /**
     * Update job state with completion status
     */
    updateJobState(summary: SummaryData): Promise<void>;
    /**
     * Generate and send comprehensive summary
     */
    generateReport(summary: SummaryData): Promise<void>;
    /**
     * Create summary data structure from account results
     */
    createSummary(accounts: AccountResult[], startTime: Date, endTime: Date): SummaryData;
    private hasAccountFailure;
}
//# sourceMappingURL=SummaryReporter.d.ts.map