import type { Page } from 'playwright';
/**
 * Login flow states for better tracking and debugging
 */
export declare enum LoginState {
    Unknown = "UNKNOWN",
    InitialLoad = "INITIAL_LOAD",
    EmailPage = "EMAIL_PAGE",
    EmailSubmitted = "EMAIL_SUBMITTED",
    PasswordPage = "PASSWORD_PAGE",
    PasswordSubmitted = "PASSWORD_SUBMITTED",
    TwoFactorRequired = "2FA_REQUIRED",
    TwoFactorSubmitted = "2FA_SUBMITTED",
    PasskeyPrompt = "PASSKEY_PROMPT",
    RecoveryCheck = "RECOVERY_CHECK",
    LoggedIn = "LOGGED_IN",
    Blocked = "BLOCKED",
    Error = "ERROR"
}
/**
 * Result of login state detection
 */
export interface LoginStateDetection {
    state: LoginState;
    confidence: 'high' | 'medium' | 'low';
    url: string;
    indicators: string[];
}
/**
 * LoginStateDetector: Intelligent detection of current login flow state
 * Helps avoid assumptions and provides clear visibility of where we are
 */
export declare class LoginStateDetector {
    /**
     * Detect current state of login flow based on page URL and DOM
     */
    static detectState(page: Page): Promise<LoginStateDetection>;
    /**
     * Wait for state transition with timeout
     * Returns true if expected state reached, false if timeout
     */
    static waitForState(page: Page, expectedState: LoginState, timeoutMs?: number): Promise<boolean>;
    /**
     * Wait for any of multiple states (whichever comes first)
     */
    static waitForAnyState(page: Page, expectedStates: LoginState[], timeoutMs?: number): Promise<LoginState | null>;
}
//# sourceMappingURL=LoginStateDetector.d.ts.map