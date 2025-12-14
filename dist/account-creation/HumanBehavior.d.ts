/**
 * Human Behavior Simulator for Account Creation
 *
 * CRITICAL: Microsoft detects bots by analyzing:
 * 1. Typing speed (instant .fill() = bot, gradual .type() = human)
 * 2. Mouse movements (no movement = bot, random moves = human)
 * 3. Pauses (fixed delays = bot, variable pauses = human)
 * 4. Click patterns (force clicks = bot, natural clicks = human)
 *
 * This module ensures account creation is INDISTINGUISHABLE from manual creation.
 */
import type { Page } from 'rebrowser-playwright';
export declare class HumanBehavior {
    private page;
    constructor(page: Page);
    /**
     * Human-like delay with natural variance
     * Unlike fixed delays, humans vary greatly in timing
     *
     * @param minMs Minimum delay
     * @param maxMs Maximum delay
     * @param context Description for logging (optional)
     */
    humanDelay(minMs: number, maxMs: number, context?: string): Promise<void>;
    /**
     * CRITICAL: Type text naturally like a human
     * NEVER use .fill() - it's instant and detectable
     *
     * @param locator Playwright locator (input field)
     * @param text Text to type
     * @param context Description for logging
     */
    humanType(locator: import('rebrowser-playwright').Locator, text: string, context: string): Promise<void>;
    /**
     * CRITICAL: Simulate micro mouse movements and scrolls
     * Real humans constantly move mouse and scroll while reading/thinking
     *
     * IMPROVED: Natural variance per session (not every gesture is identical)
     *
     * @param context Description for logging
     */
    microGestures(context: string): Promise<void>;
    /**
     * CRITICAL: Natural click with human behavior
     * NEVER use { force: true } - it bypasses visibility checks (bot pattern)
     *
     * @param locator Playwright locator (button/link)
     * @param context Description for logging
     * @param maxRetries Max click attempts (default: 3)
     * @returns true if click succeeded, false otherwise
     */
    humanClick(locator: import('rebrowser-playwright').Locator, context: string, maxRetries?: number): Promise<boolean>;
    /**
     * CRITICAL: Simulate human "reading" the page
     * Real humans pause to read content before interacting
     *
     * @param context Description for logging
     */
    readPage(context: string): Promise<void>;
    /**
     * CRITICAL: Simulate dropdown interaction (more complex than simple clicks)
     * Real humans: move mouse → hover → click → wait → select option
     *
     * @param buttonLocator Dropdown button locator
     * @param optionLocator Option to select locator
     * @param context Description for logging
     * @returns true if interaction succeeded, false otherwise
     */
    humanDropdownSelect(buttonLocator: import('rebrowser-playwright').Locator, optionLocator: import('rebrowser-playwright').Locator, context: string): Promise<boolean>;
}
//# sourceMappingURL=HumanBehavior.d.ts.map