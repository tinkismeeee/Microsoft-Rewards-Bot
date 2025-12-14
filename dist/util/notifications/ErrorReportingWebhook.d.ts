import { Config } from '../../interface/Config';
/**
 * Simple obfuscation/deobfuscation for webhook URL
 * Not for security, just to avoid easy scraping
 */
export declare function obfuscateWebhookUrl(url: string): string;
export declare function deobfuscateWebhookUrl(encoded: string): string;
/**
 * Send error report to Discord webhook for community contribution
 * Only sends non-sensitive error information to help improve the project
 */
export declare function sendErrorReport(config: Config, error: Error | string, additionalContext?: Record<string, unknown>): Promise<void>;
//# sourceMappingURL=ErrorReportingWebhook.d.ts.map