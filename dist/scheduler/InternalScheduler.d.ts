import type { Config } from '../interface/Config';
/**
 * Internal Scheduler for automatic bot execution
 * Uses node-cron internally but provides simple time-based scheduling
 *
 * Features:
 * - Simple time-based scheduling (e.g., "09:00" = daily at 9 AM)
 * - Automatic timezone detection (uses your computer/server timezone)
 * - Overlap protection (prevents concurrent runs)
 * - Error recovery with retries
 * - Clean shutdown handling
 * - Cross-platform (Windows, Linux, Mac)
 */
export declare class InternalScheduler {
    private cronJob;
    private config;
    private taskCallback;
    private isRunning;
    private lastRunTime;
    private lastCronExpression;
    constructor(config: Config, taskCallback: () => Promise<void>);
    /**
     * Start the scheduler if enabled in config
     * @returns true if scheduler started successfully, false otherwise
     */
    start(): boolean;
    /**
     * Parse schedule from config - supports simple time format (HH:MM) or cron expression
     * @returns Cron expression string
     */
    private buildSchedule;
    private applyJitter;
    private getRandomInt;
    /**
     * Extract readable time from cron expression (for display purposes)
     */
    private extractTimeFromCron;
    /**
     * Execute the scheduled task with overlap protection and retry logic
     */
    private runScheduledTask;
    /**
     * Stop the scheduler gracefully
     */
    stop(): void;
    private rescheduleWithJitter;
    /**
     * Get the next scheduled run time
     */
    private getNextRunTime;
    /**
     * Detect system timezone
     */
    private detectTimezone;
    /**
     * Check if scheduler is active
     */
    isActive(): boolean;
    /**
     * Get scheduler status for monitoring
     */
    getStatus(): {
        active: boolean;
        isRunning: boolean;
        lastRun: string | null;
        nextRun: string;
    };
    /**
     * Trigger an immediate run (useful for manual triggers or dashboard)
     */
    triggerNow(): Promise<void>;
}
//# sourceMappingURL=InternalScheduler.d.ts.map