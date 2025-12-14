"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginStateDetector = exports.LoginState = void 0;
/**
 * Login flow states for better tracking and debugging
 */
var LoginState;
(function (LoginState) {
    LoginState["Unknown"] = "UNKNOWN";
    LoginState["InitialLoad"] = "INITIAL_LOAD";
    LoginState["EmailPage"] = "EMAIL_PAGE";
    LoginState["EmailSubmitted"] = "EMAIL_SUBMITTED";
    LoginState["PasswordPage"] = "PASSWORD_PAGE";
    LoginState["PasswordSubmitted"] = "PASSWORD_SUBMITTED";
    LoginState["TwoFactorRequired"] = "2FA_REQUIRED";
    LoginState["TwoFactorSubmitted"] = "2FA_SUBMITTED";
    LoginState["PasskeyPrompt"] = "PASSKEY_PROMPT";
    LoginState["RecoveryCheck"] = "RECOVERY_CHECK";
    LoginState["LoggedIn"] = "LOGGED_IN";
    LoginState["Blocked"] = "BLOCKED";
    LoginState["Error"] = "ERROR";
})(LoginState || (exports.LoginState = LoginState = {}));
/**
 * LoginStateDetector: Intelligent detection of current login flow state
 * Helps avoid assumptions and provides clear visibility of where we are
 */
class LoginStateDetector {
    /**
     * Detect current state of login flow based on page URL and DOM
     */
    static async detectState(page) {
        const url = page.url();
        const indicators = [];
        // State 1: Already logged in (rewards portal)
        if (url.includes('rewards.bing.com') || url.includes('rewards.microsoft.com')) {
            // STRICT CHECK: Must have actual portal elements, not just domain
            const hasPortal = await page.locator('html[data-role-name*="RewardsPortal"], #dashboard, main[data-bi-name="dashboard"], #more-activities')
                .first()
                .isVisible({ timeout: 2000 })
                .catch(() => false);
            if (hasPortal) {
                indicators.push('Rewards portal detected');
                return { state: LoginState.LoggedIn, confidence: 'high', url, indicators };
            }
            // On rewards domain but no portal = still loading or redirecting to login
            // Do NOT assume logged in just because of domain
            indicators.push('On rewards domain but portal not detected');
            // Check if actually redirecting to login
            const isRedirectingToLogin = url.includes('login.live.com') ||
                url.includes('login.microsoftonline.com') ||
                await page.locator('input[type="email"], input[name="loginfmt"]')
                    .first()
                    .isVisible({ timeout: 500 })
                    .catch(() => false);
            if (isRedirectingToLogin) {
                indicators.push('Redirecting to login');
                return { state: LoginState.EmailPage, confidence: 'medium', url, indicators };
            }
            // Unknown state - not logged in, not login page
            return { state: LoginState.Unknown, confidence: 'low', url, indicators };
        }
        // State 2: Microsoft login pages
        if (url.includes('login.live.com') || url.includes('login.microsoftonline.com')) {
            // Check for email input
            const hasEmailInput = await page.locator('input[type="email"], input[name="loginfmt"]')
                .first()
                .isVisible({ timeout: 800 })
                .catch(() => false);
            if (hasEmailInput) {
                indicators.push('Email input field detected');
                return { state: LoginState.EmailPage, confidence: 'high', url, indicators };
            }
            // Check for password input
            const hasPasswordInput = await page.locator('input[type="password"], input[name="passwd"]')
                .first()
                .isVisible({ timeout: 800 })
                .catch(() => false);
            if (hasPasswordInput) {
                indicators.push('Password input field detected');
                return { state: LoginState.PasswordPage, confidence: 'high', url, indicators };
            }
            // Check for 2FA/OTP input
            const hasTotpInput = await page.locator('input[name="otc"], input[autocomplete="one-time-code"]')
                .first()
                .isVisible({ timeout: 800 })
                .catch(() => false);
            if (hasTotpInput) {
                indicators.push('2FA/TOTP input field detected');
                return { state: LoginState.TwoFactorRequired, confidence: 'high', url, indicators };
            }
            // Check for passkey/Windows Hello prompts
            const hasPasskeyPrompt = await page.locator('[data-testid="title"]')
                .first()
                .textContent()
                .then((text) => /sign in faster|passkey|fingerprint|windows hello/i.test(text || ''))
                .catch(() => false);
            if (hasPasskeyPrompt) {
                indicators.push('Passkey/Windows Hello prompt detected');
                return { state: LoginState.PasskeyPrompt, confidence: 'high', url, indicators };
            }
            // Check for blocked/error messages
            const hasBlockedMessage = await page.locator('[data-testid="title"], h1')
                .first()
                .textContent()
                .then((text) => /can[''`]?t sign you in|blocked|locked/i.test(text || ''))
                .catch(() => false);
            if (hasBlockedMessage) {
                indicators.push('Account blocked/error message detected');
                return { state: LoginState.Blocked, confidence: 'high', url, indicators };
            }
            // Generic login page
            indicators.push('On Microsoft login domain, state unclear');
            return { state: LoginState.Unknown, confidence: 'low', url, indicators };
        }
        // State 3: OAuth flow (mobile token)
        if (url.includes('/oauth20_authorize.srf') || url.includes('/oauth20_desktop.srf')) {
            indicators.push('OAuth flow detected');
            return { state: LoginState.EmailSubmitted, confidence: 'medium', url, indicators };
        }
        // Unknown state
        indicators.push('Unknown page');
        return { state: LoginState.Unknown, confidence: 'low', url, indicators };
    }
    /**
     * Wait for state transition with timeout
     * Returns true if expected state reached, false if timeout
     */
    static async waitForState(page, expectedState, timeoutMs = 10000) {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            const detection = await LoginStateDetector.detectState(page);
            if (detection.state === expectedState) {
                return true;
            }
            // Fast polling for quick transitions
            await new Promise(resolve => setTimeout(resolve, 200));
        }
        return false;
    }
    /**
     * Wait for any of multiple states (whichever comes first)
     */
    static async waitForAnyState(page, expectedStates, timeoutMs = 10000) {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            const detection = await LoginStateDetector.detectState(page);
            if (expectedStates.includes(detection.state)) {
                return detection.state;
            }
            await new Promise(resolve => setTimeout(resolve, 200));
        }
        return null;
    }
}
exports.LoginStateDetector = LoginStateDetector;
//# sourceMappingURL=LoginStateDetector.js.map