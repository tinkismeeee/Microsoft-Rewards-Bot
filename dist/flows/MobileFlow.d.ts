/**
 * Mobile Flow Module
 * Extracted from index.ts to improve maintainability and testability
 *
 * Handles mobile browser automation:
 * - Login and session management
 * - OAuth token acquisition
 * - Daily check-in
 * - Read to earn
 * - Mobile searches
 * - Mobile retry logic
 */
import type { MicrosoftRewardsBot } from '../index';
import type { Account } from '../interface/Account';
import { MobileRetryTracker } from '../util/state/MobileRetryTracker';
export interface MobileFlowResult {
    initialPoints: number;
    collectedPoints: number;
}
export declare class MobileFlow {
    private bot;
    constructor(bot: MicrosoftRewardsBot);
    /**
     * Execute the full mobile automation flow for an account
     *
     * Performs the following tasks in sequence:
     * 1. Mobile browser initialization with mobile user agent
     * 2. Microsoft account login
     * 3. OAuth token acquisition for mobile API access
     * 4. Daily check-in via mobile API
     * 5. Read to earn articles
     * 6. Mobile searches with retry logic
     *
     * @param account Account to process (email, password, totp, proxy)
     * @param retryTracker Retry tracker for mobile search failures (auto-created if not provided)
     * @returns Promise resolving to points collected during mobile flow
     * @throws {Error} If critical operation fails (login, OAuth)
     *
     * @example
     * ```typescript
     * const flow = new MobileFlow(bot)
     * const result = await flow.run(account)
     * // result.collectedPoints contains mobile points earned
     * ```
     */
    run(account: Account, retryTracker?: MobileRetryTracker): Promise<MobileFlowResult>;
}
//# sourceMappingURL=MobileFlow.d.ts.map