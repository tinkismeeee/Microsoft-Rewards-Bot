"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalScheduler = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const Logger_1 = require("../util/notifications/Logger");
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
class InternalScheduler {
    constructor(config, taskCallback) {
        this.cronJob = null;
        this.isRunning = false;
        this.lastRunTime = null;
        this.lastCronExpression = null;
        this.config = config;
        this.taskCallback = taskCallback;
    }
    /**
     * Start the scheduler if enabled in config
     * @returns true if scheduler started successfully, false otherwise
     */
    start() {
        const scheduleConfig = this.config.scheduling;
        // Validation checks
        if (!scheduleConfig?.enabled) {
            (0, Logger_1.log)('main', 'SCHEDULER', 'Internal scheduler disabled (scheduling.enabled = false)');
            return false;
        }
        // Get schedule from simple time format (e.g., "09:00") or fallback to cron format (supports jitter)
        const { cronExpr, displayTime, jitterApplied } = this.buildSchedule(scheduleConfig);
        if (!cronExpr) {
            (0, Logger_1.log)('main', 'SCHEDULER', 'Invalid schedule format. Use time in HH:MM format (e.g., "09:00" for 9 AM)', 'error');
            return false;
        }
        // Validate cron expression
        if (!node_cron_1.default.validate(cronExpr)) {
            (0, Logger_1.log)('main', 'SCHEDULER', `Invalid schedule: "${cronExpr}"`, 'error');
            return false;
        }
        try {
            const timezone = this.detectTimezone();
            this.cronJob = node_cron_1.default.schedule(cronExpr, async () => {
                await this.runScheduledTask();
            }, {
                scheduled: true,
                timezone
            });
            this.lastCronExpression = cronExpr;
            const timeLabel = displayTime || this.extractTimeFromCron(cronExpr);
            const jitterLabel = jitterApplied ? ` (jitter applied: ${jitterApplied} min)` : '';
            (0, Logger_1.log)('main', 'SCHEDULER', '✓ Internal scheduler started', 'log', 'green');
            (0, Logger_1.log)('main', 'SCHEDULER', `  Daily run time: ${timeLabel}${jitterLabel}`, 'log', 'cyan');
            (0, Logger_1.log)('main', 'SCHEDULER', `  Timezone: ${timezone}`, 'log', 'cyan');
            (0, Logger_1.log)('main', 'SCHEDULER', `  Next run: ${this.getNextRunTime()}`, 'log', 'cyan');
            return true;
        }
        catch (error) {
            (0, Logger_1.log)('main', 'SCHEDULER', `Failed to start scheduler: ${error instanceof Error ? error.message : String(error)}`, 'error');
            return false;
        }
    }
    /**
     * Parse schedule from config - supports simple time format (HH:MM) or cron expression
     * @returns Cron expression string
     */
    buildSchedule(scheduleConfig) {
        // Priority 1: Simple time format (e.g., "09:00")
        if (scheduleConfig.time) {
            const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(scheduleConfig.time.trim());
            if (timeMatch) {
                const hours = parseInt(timeMatch[1], 10);
                const minutes = parseInt(timeMatch[2], 10);
                if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
                    const jitter = this.applyJitter(hours, minutes, scheduleConfig.jitter);
                    const cronExpr = `${jitter.minute} ${jitter.hour} * * *`;
                    const display = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
                    return { cronExpr, displayTime: display, jitterApplied: jitter.offsetMinutes };
                }
            }
            return { cronExpr: null, displayTime: '', jitterApplied: 0 };
        }
        // Priority 2: COMPATIBILITY format (cron.schedule field, pre-v2.58)
        if (scheduleConfig.cron?.schedule) {
            return { cronExpr: scheduleConfig.cron.schedule, displayTime: this.extractTimeFromCron(scheduleConfig.cron.schedule), jitterApplied: 0 };
        }
        // Default: 9 AM daily
        const jitter = this.applyJitter(9, 0, scheduleConfig.jitter);
        return { cronExpr: `${jitter.minute} ${jitter.hour} * * *`, displayTime: '09:00', jitterApplied: jitter.offsetMinutes };
    }
    applyJitter(hour, minute, jitter) {
        const enabled = jitter?.enabled === true;
        const before = Number.isFinite(jitter?.minMinutesBefore) ? Number(jitter.minMinutesBefore) : 20;
        const after = Number.isFinite(jitter?.maxMinutesAfter) ? Number(jitter.maxMinutesAfter) : 30;
        if (!enabled || (before === 0 && after === 0)) {
            return { hour, minute, offsetMinutes: 0 };
        }
        const minOffset = -Math.abs(before);
        const maxOffset = Math.abs(after);
        const offset = this.getRandomInt(minOffset, maxOffset);
        let totalMinutes = hour * 60 + minute + offset;
        const minutesInDay = 24 * 60;
        while (totalMinutes < 0)
            totalMinutes += minutesInDay;
        while (totalMinutes >= minutesInDay)
            totalMinutes -= minutesInDay;
        const jitteredHour = Math.floor(totalMinutes / 60);
        const jitteredMinute = totalMinutes % 60;
        return { hour: jitteredHour, minute: jitteredMinute, offsetMinutes: offset };
    }
    getRandomInt(minInclusive, maxInclusive) {
        const min = Math.ceil(minInclusive);
        const max = Math.floor(maxInclusive);
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    /**
     * Extract readable time from cron expression (for display purposes)
     */
    extractTimeFromCron(cronExpr) {
        const parts = cronExpr.split(' ');
        if (parts.length >= 2) {
            const minute = parts[0];
            const hour = parts[1];
            if (minute && hour && minute !== '*' && hour !== '*') {
                return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
            }
        }
        return cronExpr;
    }
    /**
     * Execute the scheduled task with overlap protection and retry logic
     */
    async runScheduledTask() {
        // Overlap protection
        if (this.isRunning) {
            (0, Logger_1.log)('main', 'SCHEDULER', 'Skipping scheduled run: previous task still running', 'warn');
            return;
        }
        const maxRetries = this.config.crashRecovery?.maxRestarts ?? 1;
        let attempts = 0;
        while (attempts <= maxRetries) {
            try {
                this.isRunning = true;
                this.lastRunTime = new Date();
                (0, Logger_1.log)('main', 'SCHEDULER', '⏰ Scheduled run triggered', 'log', 'cyan');
                await this.taskCallback();
                (0, Logger_1.log)('main', 'SCHEDULER', '✓ Scheduled run completed successfully', 'log', 'green');
                (0, Logger_1.log)('main', 'SCHEDULER', `  Next run: ${this.getNextRunTime()}`, 'log', 'cyan');
                this.rescheduleWithJitter();
                return; // Success - exit retry loop
            }
            catch (error) {
                attempts++;
                const errorMsg = error instanceof Error ? error.message : String(error);
                (0, Logger_1.log)('main', 'SCHEDULER', `Scheduled run failed (attempt ${attempts}/${maxRetries + 1}): ${errorMsg}`, 'error');
                if (attempts <= maxRetries) {
                    const backoff = (this.config.crashRecovery?.backoffBaseMs ?? 2000) * attempts;
                    (0, Logger_1.log)('main', 'SCHEDULER', `Retrying in ${backoff}ms...`, 'warn');
                    await new Promise(resolve => setTimeout(resolve, backoff));
                }
                else {
                    (0, Logger_1.log)('main', 'SCHEDULER', `Max retries (${maxRetries + 1}) exceeded. Waiting for next scheduled run.`, 'error');
                }
            }
            finally {
                this.isRunning = false;
            }
        }
        // If we exit the loop without success, still reschedule jitter for the next day
        this.rescheduleWithJitter();
    }
    /**
     * Stop the scheduler gracefully
     */
    stop() {
        if (this.cronJob) {
            this.cronJob.stop();
            (0, Logger_1.log)('main', 'SCHEDULER', 'Scheduler stopped', 'warn');
            this.cronJob = null;
        }
    }
    rescheduleWithJitter() {
        const scheduleConfig = this.config.scheduling;
        // Only apply jitter for simple time-based schedules
        if (!scheduleConfig?.enabled || !scheduleConfig.time)
            return;
        const { cronExpr, displayTime, jitterApplied } = this.buildSchedule(scheduleConfig);
        if (!cronExpr || !node_cron_1.default.validate(cronExpr)) {
            (0, Logger_1.log)('main', 'SCHEDULER', 'Jitter reschedule skipped due to invalid schedule', 'warn');
            return;
        }
        if (this.cronJob) {
            this.cronJob.stop();
        }
        const timezone = this.detectTimezone();
        this.cronJob = node_cron_1.default.schedule(cronExpr, async () => {
            await this.runScheduledTask();
        }, {
            scheduled: true,
            timezone
        });
        this.lastCronExpression = cronExpr;
        const timeLabel = displayTime || this.extractTimeFromCron(cronExpr);
        const jitterLabel = jitterApplied ? ` (jitter applied: ${jitterApplied} min)` : '';
        (0, Logger_1.log)('main', 'SCHEDULER', `Jitter rescheduled next run at ${timeLabel}${jitterLabel}. Next run: ${this.getNextRunTime()}`, 'log', 'cyan');
    }
    /**
     * Get the next scheduled run time
     */
    getNextRunTime() {
        if (!this.cronJob)
            return 'unknown';
        try {
            const scheduleConfig = this.config.scheduling;
            const timezone = this.detectTimezone();
            // Get the cron schedule being used
            const cronSchedule = this.lastCronExpression
                ?? (scheduleConfig?.time ? this.buildSchedule(scheduleConfig).cronExpr : undefined)
                ?? scheduleConfig?.cron?.schedule
                ?? '0 9 * * *';
            // Calculate next run based on cron expression
            const now = new Date();
            const parts = cronSchedule.split(' ');
            if (parts.length !== 5) {
                return 'invalid schedule format';
            }
            // Simple next-run calculation for daily schedules
            const [minute, hour] = parts;
            if (!minute || !hour || minute === '*' || hour === '*') {
                return 'varies (see schedule configuration)';
            }
            const targetHour = parseInt(hour, 10);
            const targetMinute = parseInt(minute, 10);
            if (isNaN(targetHour) || isNaN(targetMinute)) {
                return 'complex schedule';
            }
            const next = new Date(now);
            next.setHours(targetHour, targetMinute, 0, 0);
            // If time already passed today, move to tomorrow
            if (next <= now) {
                next.setDate(next.getDate() + 1);
            }
            return next.toLocaleString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZone: timezone
            });
        }
        catch {
            return 'unable to calculate';
        }
    }
    /**
     * Detect system timezone
     */
    detectTimezone() {
        try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        }
        catch {
            return 'UTC';
        }
    }
    /**
     * Check if scheduler is active
     */
    isActive() {
        return this.cronJob !== null;
    }
    /**
     * Get scheduler status for monitoring
     */
    getStatus() {
        return {
            active: this.isActive(),
            isRunning: this.isRunning,
            lastRun: this.lastRunTime ? this.lastRunTime.toLocaleString() : null,
            nextRun: this.getNextRunTime()
        };
    }
    /**
     * Trigger an immediate run (useful for manual triggers or dashboard)
     */
    async triggerNow() {
        (0, Logger_1.log)('main', 'SCHEDULER', 'Manual trigger requested', 'log', 'cyan');
        await this.runScheduledTask();
    }
}
exports.InternalScheduler = InternalScheduler;
//# sourceMappingURL=InternalScheduler.js.map