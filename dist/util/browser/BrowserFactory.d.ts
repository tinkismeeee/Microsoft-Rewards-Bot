/**
 * Browser Factory Utility
 * Eliminates code duplication between Desktop and Mobile flows
 * * Centralized browser instance creation and cleanup logic
 */
import type { BrowserContext } from 'patchright';
import type { MicrosoftRewardsBot } from '../../index';
import type { AccountProxy } from '../../interface/Account';
/**
 * Create a browser instance for the given account
 * IMPROVEMENT: Extracted from DesktopFlow and MobileFlow to eliminate duplication
 * * @param bot Bot instance
 * @param proxy Account proxy configuration
 * @param email Account email for session naming
 * @returns Browser context ready to use
 * * @example
 * const browser = await createBrowserInstance(bot, account.proxy, account.email)
 */
export declare function createBrowserInstance(bot: MicrosoftRewardsBot, proxy: AccountProxy, email: string): Promise<BrowserContext>;
/**
 * Safely close browser context with error handling
 * IMPROVEMENT: Extracted from DesktopFlow and MobileFlow to eliminate duplication
 * * @param bot Bot instance
 * @param browser Browser context to close
 * @param email Account email for logging
 * @param isMobile Whether this is a mobile browser context
 * * @example
 * await closeBrowserSafely(bot, browser, account.email, false)
 */
export declare function closeBrowserSafely(bot: MicrosoftRewardsBot, browser: BrowserContext, email: string, isMobile: boolean): Promise<void>;
//# sourceMappingURL=BrowserFactory.d.ts.map