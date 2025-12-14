/**
 * Shared utilities for Desktop and Mobile flows
 * Extracts common patterns to reduce code duplication
 */
import type { MicrosoftRewardsBot } from '../index';
/**
 * Handle compromised/security check mode for an account
 * Sends security alert webhook, saves session, and keeps browser open for manual review
 *
 * @param bot Bot instance
 * @param account Email of affected account
 * @param reason Reason for security check (e.g., 'recovery-email-mismatch', '2fa-required')
 * @param isMobile Whether this is mobile flow (affects logging context)
 * @returns Object with keepBrowserOpen flag (always true for compromised mode)
 *
 * @example
 * const result = await handleCompromisedMode(bot, 'user@example.com', 'recovery-mismatch', false)
 * if (result.keepBrowserOpen) return { initialPoints: 0, collectedPoints: 0 }
 */
export declare function handleCompromisedMode(bot: MicrosoftRewardsBot, account: string, reason: string, isMobile: boolean): Promise<{
    keepBrowserOpen: boolean;
}>;
//# sourceMappingURL=FlowUtils.d.ts.map