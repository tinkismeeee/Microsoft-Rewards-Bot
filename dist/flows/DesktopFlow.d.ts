/**
 * Desktop Flow Module
 * Extracted from index.ts to improve maintainability and testability
 *
 * Handles desktop browser automation:
 * - Login and session management
 * - Daily set completion
 * - More promotions
 * - Punch cards
 * - Desktop searches
 */
import type { MicrosoftRewardsBot } from '../index';
import type { Account } from '../interface/Account';
export interface DesktopFlowResult {
    initialPoints: number;
    collectedPoints: number;
}
export declare class DesktopFlow {
    private bot;
    constructor(bot: MicrosoftRewardsBot);
    /**
     * Execute the full desktop automation flow for an account
     *
     * Performs the following tasks in sequence:
     * 1. Browser initialization with fingerprinting
     * 2. Microsoft account login with 2FA support
     * 3. Daily set completion
     * 4. More promotions (quizzes, polls, etc.)
     * 5. Punch cards
     * 6. Desktop searches
     *
     * @param account Account to process (email, password, totp, proxy)
     * @returns Promise resolving to points collected during the flow
     * @throws {Error} If critical operation fails (login, browser init)
     *
     * @example
     * ```typescript
     * const flow = new DesktopFlow(bot)
     * const result = await flow.run(account)
     * // result.collectedPoints contains points earned
     * ```
     */
    run(account: Account): Promise<DesktopFlowResult>;
}
//# sourceMappingURL=DesktopFlow.d.ts.map