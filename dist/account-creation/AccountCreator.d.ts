import type { BrowserContext } from 'rebrowser-playwright';
import { CreatedAccount } from './types';
export declare class AccountCreator {
    private page;
    private human;
    private dataGenerator;
    private referralUrl?;
    private recoveryEmail?;
    private autoAccept;
    private rl;
    private rlClosed;
    constructor(referralUrl?: string, recoveryEmail?: string, autoAccept?: boolean);
    private humanDelay;
    /**
     * Helper: Check if email domain is a Microsoft-managed domain
     * Extracted to avoid duplication and improve maintainability
     */
    private isMicrosoftDomain;
    /**
     * UTILITY: Find first visible element from list of selectors
     * Reserved for future use - simplifies selector fallback logic
     *
     * Usage example:
     * const element = await this.findFirstVisible(['selector1', 'selector2'], 'CONTEXT')
     * if (element) await element.click()
     */
    /**
     * UTILITY: Retry an async operation with HUMAN-LIKE random delays
     * IMPROVED: Avoid exponential backoff (too predictable = bot pattern)
     */
    private retryOperation;
    /**
     * IMPROVED: Fluent UI-compatible interaction method
     * Uses focus + Enter (keyboard) which works better than mouse clicks for Fluent UI components
     * Falls back to direct click if focus fails
     *
     * @param locator - Playwright locator for the element
     * @param context - Context name for logging
     * @returns Promise<void>
     */
    private fluentUIClick;
    /**
     * CRITICAL: Wait for dropdown to be fully closed before continuing
     * IMPROVED: Detect Fluent UI dropdown states reliably
     */
    private waitForDropdownClosed;
    /**
     * CRITICAL: Verify input value after filling
     */
    private verifyInputValue;
    /**
     * CRITICAL: Verify no errors are displayed on the page
     * Returns true if no errors found, false if errors present
     */
    private verifyNoErrors;
    /**
     * CRITICAL: Verify page transition was successful
     * Checks that new elements appeared AND old elements disappeared
     * Reserved for future use - can be called for complex page transitions
     *
     * Usage example:
     * const success = await this.verifyPageTransition(
     *   'EMAIL_TO_PASSWORD',
     *   ['input[type="password"]'],
     *   ['input[type="email"]']
     * )
     * if (!success) return null
     */
    /**
     * CRITICAL: Verify that a click action was successful
     * Checks that something changed after the click (URL, visible elements, etc.)
     * Reserved for future use - can be called for complex click verifications
     *
     * Usage example:
     * await button.click()
     * const success = await this.verifyClickSuccess('BUTTON_CLICK', true, ['div.new-content'])
     * if (!success) return null
     */
    private askQuestion;
    /**
     * CRITICAL: Wait for page to be completely stable before continuing
     * Checks for loading spinners, network activity, URL stability, and JS execution
     */
    private waitForPageStable;
    /**
     * CRITICAL: Wait for Microsoft account creation to complete
     * This happens AFTER CAPTCHA and can take several seconds
     */
    private waitForAccountCreation;
    /**
     * CRITICAL: Verify that an element exists, is visible, and is interactable
     */
    private verifyElementReady;
    create(context: BrowserContext): Promise<CreatedAccount | null>;
    private navigateToSignup;
    /**
     * CRITICAL: Handle cookie banner by rejecting all
     * Includes logic to refresh page if rejection clears necessary UI elements
     */
    private handleCookies;
    private clickCreateAccount;
    private generateAndFillEmail;
    private handleEmailErrors;
    private handleReservedDomain;
    private handleEmailTaken;
    private clickNext;
    private fillPassword;
    private extractEmail;
    private fillBirthdate;
    /**
     * EXTRACTED: Fill day dropdown (reusable for both orders)
     */
    private fillDayDropdown;
    /**
     * EXTRACTED: Fill month dropdown (reusable for both orders)
     */
    private fillMonthDropdown;
    /**
     * EXTRACTED: Fill year input (always last)
     */
    private fillYearInput;
    private fillNames;
    /**
     * CRITICAL: Check if checkbox is checked (Fluent UI compatible)
     * Uses 3 methods because Playwright's isChecked() doesn't work with Fluent UI
     */
    private isCheckboxChecked;
    private uncheckMarketingOptIn;
    private waitForCaptcha;
    private waitForCaptchaSolved;
    private handlePostCreationQuestions;
    private handlePasskeyPrompt;
    private verifyAccountActive;
    private dismissCookieBanner;
    private handleGetStartedPopup;
    private ensureRewardsEnrollment;
    private saveAccount;
    close(): Promise<void>;
    /**
     * Setup recovery email for the account
     */
    private setupRecoveryEmail;
    /**
     * Ask user for recovery email (interactive)
     */
    private askRecoveryEmail;
    /**
     * Ask user if they want 2FA setup
     */
    private ask2FASetup;
    /**
     * Setup 2FA with TOTP
     */
    private setup2FA;
}
//# sourceMappingURL=AccountCreator.d.ts.map