import { Page } from 'rebrowser-playwright';
import { Workers } from '../Workers';
/**
 * FreeRewards Activity Handler
 *
 * Automatically redeems 0-point gift cards and rewards from https://rewards.bing.com/redeem
 *
 * **IMPORTANT REQUIREMENTS:**
 * - Account MUST have a phone number configured (`phoneNumber` field in accounts.jsonc)
 * - Without a phone number, Microsoft blocks reward redemption (no value in executing this task)
 *
 * **ANTI-DETECTION MEASURES:**
 * - Aggressive humanization (mouse gestures, scrolling, random delays)
 * - Smart waiting for Cloudflare Turnstile CAPTCHA completion
 * - Natural browsing patterns to avoid automation detection
 *
 * **WORKFLOW:**
 * 1. Navigate to https://rewards.bing.com/redeem
 * 2. Scan page for rewards with 0 points cost (class-based detection for multi-locale support)
 * 3. Click the reward card to view details
 * 4. Click "Redeem" button on product detail page
 * 5. Wait for Cloudflare Turnstile CAPTCHA to complete (user must solve if detected)
 * 6. Confirm redemption on checkout page
 * 7. Verify success and return to redeem page for next reward
 *
 * **CLOUDFLARE TURNSTILE CAPTCHA HANDLING:**
 * - Automatic detection of CAPTCHA presence (#turnstile-widget)
 * - Extended timeout (up to 60s) for user to manually solve CAPTCHA
 * - Aggressive humanization during wait (scrolling, mouse moves)
 * - Configurable via `humanization.enabled` in config
 *
 * @class FreeRewards
 * @extends Workers
 */
export declare class FreeRewards extends Workers {
    /**
     * Main entry point for free rewards redemption
     *
     * @param page Playwright page instance (must be on rewards.bing.com)
     * @returns Promise resolving when all free rewards are redeemed
     * @throws {Error} If critical operation fails (navigation, page closed)
     */
    doFreeRewards(page: Page): Promise<void>;
    /**
     * Navigate to rewards redemption page with retry logic
     *
     * @param page Playwright page instance
     * @returns Promise resolving when navigation completes
     */
    private navigateToRedeemPage;
    /**
     * Find all rewards with 0 points cost on the page
     *
     * Uses class-based detection to support multiple locales (language-agnostic)
     * Targets: <div mee-paragraph="para4" class="ng-binding c-paragraph-4">0&nbsp;points</div>
     *
     * @param page Playwright page instance
     * @returns Array of reward elements (clickable cards)
     */
    private findFreeRewards;
    /**
     * Redeem a single free reward
     *
     * @param page Playwright page instance
     * @param reward Reward metadata (selector, title)
     * @returns Promise resolving when redemption completes
     */
    private redeemSingleReward;
    /**
     * Click reward card to open detail page
     *
     * @param page Playwright page instance
     * @param reward Reward metadata
     */
    private clickRewardCard;
    /**
     * Click "Redeem" button on product detail page
     *
     * Button structure (language-agnostic, class-based detection):
     * <a href="/redeem/checkout?productId=..." class="btn btn-primary card-button-height...">
     *   <span class="pull-left margin-right-15">REDEEM REWARD TEXT</span>
     *   <span class="pull-left win-icon mee-icon-ChevronRight margin-top-1"></span>
     * </a>
     */
    private clickRedeemButton;
    /**
     * Wait for Cloudflare Turnstile CAPTCHA completion
     *
     * **STRATEGY:**
     * - Detect CAPTCHA presence (#turnstile-widget iframe)
     * - Wait up to 60s for user to manually solve CAPTCHA
     * - Apply aggressive humanization (scrolling, mouse moves) during wait
     * - Check for CAPTCHA disappearance (indicates completion)
     *
     * **USER EXPERIENCE:**
     * - If CAPTCHA detected: bot pauses execution, logs warning, waits for user
     * - User must solve CAPTCHA manually in browser window
     * - Once solved, bot continues automatically
     *
     * @param page Playwright page instance
     */
    private waitForCaptchaCompletion;
    /**
     * Confirm redemption on checkout page
     *
     * Button structure (class-based):
     * <button id="redeem-checkout-review-confirm" class="btn-primary card-button-height...">
     *   <span class="pull-left margin-right-15">CONFIRM REWARD TEXT</span>
     *   <span class="pull-left win-icon mee-icon-ChevronRight margin-top-1"></span>
     * </button>
     */
    private confirmRedemption;
    /**
     * Verify redemption success
     *
     * Checks for success indicators:
     * - Success message on page
     * - URL change to confirmation page
     * - Absence of error messages
     */
    private verifyRedemptionSuccess;
}
//# sourceMappingURL=FreeRewards.d.ts.map