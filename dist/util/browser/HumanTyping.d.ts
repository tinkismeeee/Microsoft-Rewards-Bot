/**
 * Human-Like Typing Module for Login & Bot Operations
 *
 * CRITICAL: Microsoft detects .fill() as instant bot signature
 * This module provides gradual character-by-character typing with natural variance
 *
 * DIFFERENCES from account-creation/HumanBehavior:
 * - Login typing is FASTER (humans type passwords quickly from muscle memory)
 * - No typo simulation (users rarely make typos in saved credentials)
 * - Shorter delays (login is familiar action, not form-filling)
 *
 * IMPORTANT: Keep separate from account-creation to avoid coupling
 */
import type { Locator } from 'rebrowser-playwright';
export declare class HumanTyping {
    /**
     * Type text naturally into field (FAST login typing)
     *
     * CRITICAL: Use this instead of .fill() for ALL text inputs
     *
     * @param locator Playwright locator (input field)
     * @param text Text to type
     * @param speed Typing speed multiplier (1.0 = normal, 0.5 = slow, 2.0 = fast)
     * @returns Promise<void>
     *
     * @example
     * await HumanTyping.type(page.locator('#email'), 'user@example.com', 1.2) // Fast typing
     */
    static type(locator: Locator, text: string, speed?: number): Promise<void>;
    /**
     * Type email address (optimized for email format)
     *
     * PATTERN: Humans type emails in 3 parts: [name] @ [domain]
     *
     * CRITICAL FIX: Previous version called type() for domain which cleared the field,
     * erasing the localPart. Now we use typeAppend() to preserve existing content.
     *
     * @param locator Playwright locator (email input)
     * @param email Email address
     * @returns Promise<void>
     */
    static typeEmail(locator: Locator, email: string): Promise<void>;
    /**
     * Type text without clearing the field first (append to existing content)
     *
     * CRITICAL: Use this when you want to ADD to existing text, not replace it
     *
     * @param locator Playwright locator (input field)
     * @param text Text to append
     * @param speed Typing speed multiplier (1.0 = normal, 0.5 = slow, 2.0 = fast)
     * @returns Promise<void>
     */
    private static typeAppend;
    /**
     * Type password (FAST - humans type passwords from muscle memory)
     *
     * PATTERN: Password typing is FASTEST (no reading, pure muscle memory)
     *
     * @param locator Playwright locator (password input)
     * @param password Password string
     * @returns Promise<void>
     */
    static typePassword(locator: Locator, password: string): Promise<void>;
    /**
     * Type TOTP code (6-digit code from authenticator)
     *
     * PATTERN: TOTP typed VERY FAST (user reading from phone, focus)
     *
     * @param locator Playwright locator (TOTP input)
     * @param code 6-digit TOTP code
     * @returns Promise<void>
     */
    static typeTotp(locator: Locator, code: string): Promise<void>;
    /**
     * Human-like delay with natural variance
     *
     * @param minMs Minimum delay (ms)
     * @param maxMs Maximum delay (ms)
     * @returns Promise<void>
     */
    private static delay;
}
//# sourceMappingURL=HumanTyping.d.ts.map