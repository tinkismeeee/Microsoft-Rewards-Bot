import chalk from 'chalk';
/**
 * Safe error logger for catch blocks
 * Use in .catch() to log errors without breaking flow
 * @example await action().catch(logError('ACTION', 'Failed to do something'))
 */
export declare function logError(title: string, message: string, isMobile?: boolean | 'main'): (error: unknown) => void;
/**
 * Stop the webhook buffer cleanup interval
 * Call this during graceful shutdown to prevent memory leaks
 */
export declare function stopWebhookCleanup(): void;
/**
 * Centralized logging function with console, Discord webhook, and NTFY support
 * @param isMobile - Platform identifier ('main', true for mobile, false for desktop)
 * @param title - Log title/category (e.g., 'LOGIN', 'SEARCH')
 * @param message - Log message content
 * @param type - Log level (log, warn, error)
 * @param color - Optional chalk color override
 * @returns Error object if type is 'error' (allows `throw log(...)`)
 * @example log('main', 'STARTUP', 'Bot started', 'log')
 * @example throw log(false, 'LOGIN', 'Auth failed', 'error')
 */
export declare function log(isMobile: boolean | 'main', title: string, message: string, type?: 'log' | 'warn' | 'error', color?: keyof typeof chalk): Error | void;
//# sourceMappingURL=Logger.d.ts.map