import { Locator, Page } from 'rebrowser-playwright';
/**
 * Wait for network idle state specifically
 * Optimized for post-navigation or post-action network settling
 *
 * @param page Playwright page instance
 * @param options Configuration options
 * @returns Result with completion status and timing
 */
export declare function waitForNetworkIdle(page: Page, options?: {
    timeoutMs?: number;
    logFn?: (msg: string) => void;
}): Promise<{
    idle: boolean;
    timeMs: number;
}>;
/**
 * Wait for page to be truly ready (network idle + DOM ready)
 * Much faster than waitForLoadState with fixed timeouts
 *
 * FIXED: Properly wait for network idle state with adequate timeout
 */
export declare function waitForPageReady(page: Page, options?: {
    timeoutMs?: number;
    logFn?: (msg: string) => void;
}): Promise<{
    ready: boolean;
    timeMs: number;
}>;
/**
 * Smart element waiting with adaptive timeout
 * Checks element presence quickly, then extends timeout only if needed
 */
export declare function waitForElementSmart(page: Page, selector: string, options?: {
    initialTimeoutMs?: number;
    extendedTimeoutMs?: number;
    state?: 'attached' | 'detached' | 'visible' | 'hidden';
    logFn?: (msg: string) => void;
}): Promise<{
    found: boolean;
    timeMs: number;
    element: Locator | null;
}>;
//# sourceMappingURL=SmartWait.d.ts.map