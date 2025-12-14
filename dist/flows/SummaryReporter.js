"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SummaryReporter = void 0;
const ConclusionWebhook_1 = require("../util/notifications/ConclusionWebhook");
const Logger_1 = require("../util/notifications/Logger");
const Ntfy_1 = require("../util/notifications/Ntfy");
const JobState_1 = require("../util/state/JobState");
class SummaryReporter {
    constructor(config) {
        this.config = config;
        if (config.jobState?.enabled !== false) {
            this.jobState = new JobState_1.JobState(config);
        }
    }
    /**
     * Send comprehensive summary via webhook with complete statistics
     */
    async sendWebhookSummary(summary) {
        if (!this.config.webhook?.enabled && !this.config.conclusionWebhook?.enabled) {
            return;
        }
        try {
            const duration = Math.round((summary.endTime.getTime() - summary.startTime.getTime()) / 1000);
            const hours = Math.floor(duration / 3600);
            const minutes = Math.floor((duration % 3600) / 60);
            const seconds = duration % 60;
            const durationText = hours > 0
                ? `${hours}h ${minutes}m ${seconds}s`
                : minutes > 0
                    ? `${minutes}m ${seconds}s`
                    : `${seconds}s`;
            // Calculate global statistics
            const totalDesktop = summary.accounts.reduce((sum, acc) => sum + acc.desktopPoints, 0);
            const totalMobile = summary.accounts.reduce((sum, acc) => sum + acc.mobilePoints, 0);
            const totalInitial = summary.accounts.reduce((sum, acc) => sum + acc.initialPoints, 0);
            const totalFinal = summary.accounts.reduce((sum, acc) => sum + acc.finalPoints, 0);
            const bannedCount = summary.accounts.filter(acc => acc.banned).length;
            // Build clean, Discord-optimized description
            let description = `**⏱️ Duration:** ${durationText}\n`;
            description += `**💰 Total Earned:** ${summary.totalPoints} points\n`;
            description += `**🖥️ Desktop:** ${totalDesktop} pts | **📱 Mobile:** ${totalMobile} pts\n`;
            description += `**✅ Success:** ${summary.successCount}/${summary.accounts.length}`;
            if (summary.failureCount > 0) {
                description += ` | **❌ Failed:** ${summary.failureCount}`;
            }
            if (bannedCount > 0) {
                description += ` | **🚫 Banned:** ${bannedCount}`;
            }
            description += '\n\n**📊 Account Details**\n';
            const accountsWithErrors = [];
            for (const account of summary.accounts) {
                const status = account.banned ? '🚫' : (account.errors?.length ? '❌' : '✅');
                const emailShort = account.email.length > 35 ? account.email.substring(0, 32) + '...' : account.email;
                const durationSec = Math.round(account.runDuration / 1000);
                description += `\n${status} **${emailShort}**\n`;
                description += `• Points: **+${account.pointsEarned}** (🖥️ ${account.desktopPoints} | 📱 ${account.mobilePoints})\n`;
                description += `• Balance: ${account.initialPoints} → **${account.finalPoints}** pts\n`;
                description += `• Duration: ${durationSec}s\n`;
                // Collect accounts with errors for separate webhook
                if (this.hasAccountFailure(account)) {
                    accountsWithErrors.push(account);
                }
            }
            // Footer summary
            description += '\n**🌐 Total Balance**\n';
            description += `${totalInitial} → **${totalFinal}** pts (+${summary.totalPoints})`;
            const color = bannedCount > 0 ? 0xFF0000 : summary.failureCount > 0 ? 0xFFAA00 : 0x00FF00;
            // Send main summary webhook
            await (0, ConclusionWebhook_1.ConclusionWebhook)(this.config, '🎉 Daily Rewards Collection Complete', description, undefined, color);
            // Send separate error report if there are accounts with issues
            if (accountsWithErrors.length > 0) {
                await this.sendErrorReport(accountsWithErrors);
            }
        }
        catch (error) {
            (0, Logger_1.log)('main', 'SUMMARY', `Failed to send webhook: ${error instanceof Error ? error.message : String(error)}`, 'error');
        }
    }
    /**
     * Send separate webhook for accounts with errors or bans
     */
    async sendErrorReport(accounts) {
        try {
            let errorDescription = `**${accounts.length} account(s) encountered issues:**\n\n`;
            for (const account of accounts) {
                const status = account.banned ? '🚫 BANNED' : '❌ ERROR';
                const emailShort = account.email.length > 40 ? account.email.substring(0, 37) + '...' : account.email;
                errorDescription += `${status} **${emailShort}**\n`;
                errorDescription += `• Progress: ${account.pointsEarned} pts (🖥️ ${account.desktopPoints} | 📱 ${account.mobilePoints})\n`;
                // Error details
                if (account.banned) {
                    errorDescription += '• Status: Account Banned/Suspended\n';
                    if (account.errors?.length && account.errors[0]) {
                        errorDescription += `• Reason: ${account.errors[0]}\n`;
                    }
                }
                else if (account.errors?.length && account.errors[0]) {
                    errorDescription += `• Error: ${account.errors[0]}\n`;
                }
                errorDescription += '\n';
            }
            errorDescription += '**📋 Recommended Actions:**\n';
            errorDescription += '• Check account status manually\n';
            errorDescription += '• Review error messages above\n';
            errorDescription += '• Verify credentials if login failed\n';
            errorDescription += '• Consider proxy rotation if rate-limited';
            await (0, ConclusionWebhook_1.ConclusionWebhook)(this.config, '⚠️ Execution Errors & Warnings', errorDescription, undefined, 0xFF0000 // Red color for errors
            );
        }
        catch (error) {
            (0, Logger_1.log)('main', 'SUMMARY', `Failed to send error report webhook: ${error instanceof Error ? error.message : String(error)}`, 'error');
        }
    }
    /**
     * Send push notification via Ntfy
     */
    async sendPushNotification(summary) {
        if (!this.config.ntfy?.enabled) {
            return;
        }
        try {
            const message = `Collected ${summary.totalPoints} points across ${summary.accounts.length} account(s). Success: ${summary.successCount}, Failed: ${summary.failureCount}`;
            await (0, Ntfy_1.Ntfy)(message, summary.failureCount > 0 ? 'warn' : 'log');
        }
        catch (error) {
            (0, Logger_1.log)('main', 'SUMMARY', `Failed to send Ntfy notification: ${error instanceof Error ? error.message : String(error)}`, 'error');
        }
    }
    /**
     * Update job state with completion status
     */
    async updateJobState(summary) {
        if (!this.jobState) {
            return;
        }
        try {
            const day = summary.endTime.toISOString().split('T')?.[0];
            if (!day)
                return;
            for (const account of summary.accounts) {
                this.jobState.markAccountComplete(account.email, day, {
                    totalCollected: account.pointsEarned,
                    banned: account.banned ?? false,
                    errors: account.errors?.length ?? 0
                });
            }
        }
        catch (error) {
            (0, Logger_1.log)('main', 'SUMMARY', `Failed to update job state: ${error instanceof Error ? error.message : String(error)}`, 'error');
        }
    }
    /**
     * Generate and send comprehensive summary
     */
    async generateReport(summary) {
        (0, Logger_1.log)('main', 'SUMMARY', '═'.repeat(80));
        (0, Logger_1.log)('main', 'SUMMARY', '📊 EXECUTION SUMMARY');
        (0, Logger_1.log)('main', 'SUMMARY', '═'.repeat(80));
        const duration = Math.round((summary.endTime.getTime() - summary.startTime.getTime()) / 1000);
        (0, Logger_1.log)('main', 'SUMMARY', `⏱️  Duration: ${Math.floor(duration / 60)}m ${duration % 60}s`);
        (0, Logger_1.log)('main', 'SUMMARY', `📈 Total Points Collected: ${summary.totalPoints}`);
        (0, Logger_1.log)('main', 'SUMMARY', `✅ Successful Accounts: ${summary.successCount}/${summary.accounts.length}`);
        if (summary.failureCount > 0) {
            (0, Logger_1.log)('main', 'SUMMARY', `❌ Failed Accounts: ${summary.failureCount}`, 'warn');
        }
        (0, Logger_1.log)('main', 'SUMMARY', '─'.repeat(80));
        (0, Logger_1.log)('main', 'SUMMARY', 'Account Breakdown:');
        (0, Logger_1.log)('main', 'SUMMARY', '─'.repeat(80));
        for (const account of summary.accounts) {
            const status = this.hasAccountFailure(account) ? (account.banned ? '🚫 BANNED' : '❌ FAILED') : '✅ SUCCESS';
            const duration = Math.round(account.runDuration / 1000);
            (0, Logger_1.log)('main', 'SUMMARY', `${status} | ${account.email}`);
            (0, Logger_1.log)('main', 'SUMMARY', `   Points: ${account.pointsEarned} | Duration: ${duration}s`);
            if (account.banned) {
                (0, Logger_1.log)('main', 'SUMMARY', '   Status: Account flagged as banned/suspended', 'error');
            }
            else if (account.errors?.length) {
                (0, Logger_1.log)('main', 'SUMMARY', `   Error: ${account.errors[0]}`, 'error');
            }
        }
        (0, Logger_1.log)('main', 'SUMMARY', '═'.repeat(80));
        // Send notifications
        await Promise.all([
            this.sendWebhookSummary(summary),
            this.sendPushNotification(summary),
            this.updateJobState(summary)
        ]);
    }
    /**
     * Create summary data structure from account results
     */
    createSummary(accounts, startTime, endTime) {
        const totalPoints = accounts.reduce((sum, acc) => sum + acc.pointsEarned, 0);
        const failureCount = accounts.filter(acc => this.hasAccountFailure(acc)).length;
        const successCount = accounts.length - failureCount;
        return {
            accounts,
            startTime,
            endTime,
            totalPoints,
            successCount,
            failureCount
        };
    }
    hasAccountFailure(account) {
        return Boolean(account.errors?.length) || account.banned === true;
    }
}
exports.SummaryReporter = SummaryReporter;
//# sourceMappingURL=SummaryReporter.js.map