"use strict";
/**
 * Browser Factory Utility
 * Eliminates code duplication between Desktop and Mobile flows
 * * Centralized browser instance creation and cleanup logic
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBrowserInstance = createBrowserInstance;
exports.closeBrowserSafely = closeBrowserSafely;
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
async function createBrowserInstance(bot, proxy, email) {
    const browserModule = await Promise.resolve().then(() => __importStar(require('../../browser/Browser')));
    const Browser = browserModule.default;
    const browserInstance = new Browser(bot);
    // @ts-ignore - Patchright context type compatibility
    return await browserInstance.createBrowser(proxy, email);
}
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
async function closeBrowserSafely(bot, browser, email, isMobile) {
    try {
        await bot.browser.func.closeBrowser(browser, email);
    }
    catch (closeError) {
        const message = closeError instanceof Error ? closeError.message : String(closeError);
        const platform = isMobile ? 'mobile' : 'desktop';
        bot.log(isMobile, `${platform.toUpperCase()}-FLOW`, `Failed to close ${platform} context: ${message}`, 'warn');
    }
}
//# sourceMappingURL=BrowserFactory.js.map