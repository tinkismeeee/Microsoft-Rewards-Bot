/**
 * Extract error message from unknown error type
 * @param error - Error object or unknown value
 * @returns String representation of the error
 */
export declare function getErrorMessage(error: unknown): string;
/**
 * Utility class for common operations
 * IMPROVED: Added comprehensive documentation
 */
export declare class Util {
    /**
     * Wait for a specified number of milliseconds
     * @param ms - Milliseconds to wait (max 1 hour, min 0)
     * @throws {Error} If ms is not finite, is NaN/Infinity, or is negative
     * @example await utils.wait(1000) // Wait 1 second
     */
    wait(ms: number): Promise<void>;
    /**
     * Wait for a random duration within a range
     * @param minMs - Minimum wait time in milliseconds
     * @param maxMs - Maximum wait time in milliseconds
     * @throws {Error} If parameters are invalid
     * @example await utils.waitRandom(1000, 3000) // Wait 1-3 seconds
     */
    waitRandom(minMs: number, maxMs: number): Promise<void>;
    /**
     * Format a timestamp as MM/DD/YYYY
     * @param ms - Unix timestamp in milliseconds (defaults to current time)
     * @returns Formatted date string
     * @example utils.getFormattedDate() // '01/15/2025'
     * @example utils.getFormattedDate(1704067200000) // '01/01/2024'
     */
    getFormattedDate(ms?: number): string;
    /**
     * Randomly shuffle an array using Fisher-Yates algorithm
     * @param array - Array to shuffle
     * @returns New shuffled array (original array is not modified)
     * @example utils.shuffleArray([1, 2, 3, 4]) // [3, 1, 4, 2]
     */
    shuffleArray<T>(array: T[]): T[];
    /**
     * Generate a random integer between min and max (inclusive)
     * @param min - Minimum value
     * @param max - Maximum value
     * @returns Random integer in range [min, max]
     * @throws {Error} If parameters are invalid
     * @example utils.randomNumber(1, 10) // 7
     */
    randomNumber(min: number, max: number): number;
    /**
     * Split an array into approximately equal chunks
     * @param arr - Array to split
     * @param numChunks - Number of chunks to create (must be positive integer)
     * @returns Array of chunks (sub-arrays)
     * @throws {Error} If parameters are invalid
     * @example utils.chunkArray([1,2,3,4,5], 2) // [[1,2,3], [4,5]]
     */
    chunkArray<T>(arr: T[], numChunks: number): T[][];
    /**
     * Convert time string or number to milliseconds
     * @param input - Time string (e.g., '1 min', '5s', '2h') or number
     * @returns Time in milliseconds
     * @throws {Error} If input cannot be parsed
     * @example utils.stringToMs('1 min') // 60000
     * @example utils.stringToMs('5s') // 5000
     * @example utils.stringToMs(1000) // 1000
     */
    stringToMs(input: string | number): number;
}
/**
 * Extract short error message from unknown error type (max 120 chars)
 * @param error - Error object or unknown value
 * @returns Truncated string representation of the error
 * @example shortErrorMessage(new Error('Something went wrong')) // 'Something went wrong'
 * @example shortErrorMessage(null) // 'unknown'
 */
export declare function shortErrorMessage(error: unknown): string;
/**
 * Format detailed error message with optional stack trace
 * @param label - Error context label (e.g., 'desktop', 'mobile', 'login')
 * @param error - Error object or unknown value
 * @param includeStack - Whether to include stack trace (default: false)
 * @returns Formatted error string with label and optionally stack trace
 * @example formatDetailedError('desktop', new Error('Failed'), true) // 'desktop:Failed :: at line1 | at line2...'
 * @example formatDetailedError('mobile', 'timeout') // 'mobile:timeout'
 */
export declare function formatDetailedError(label: string, error: unknown, includeStack?: boolean): string;
/**
 * Validate and normalize recovery email
 * IMPROVEMENT: Extracted to eliminate duplication and provide consistent validation
 *
 * @param recoveryEmail - Raw recovery email value from account configuration
 * @returns Normalized recovery email string or undefined if invalid
 *
 * @example
 * normalizeRecoveryEmail('  test@example.com  ') // 'test@example.com'
 * normalizeRecoveryEmail('') // undefined
 * normalizeRecoveryEmail(undefined) // undefined
 */
export declare function normalizeRecoveryEmail(recoveryEmail: unknown): string | undefined;
/**
 * Apply a global regex replacement repeatedly until the string stops changing.
 * Ensures effective sanitization when single-pass replacement can reveal new matches.
 *
 * IMPORTANT: Provide a safe, bounded pattern. A too-broad pattern can still be expensive.
 *
 * @param input Source string
 * @param pattern Regular expression to apply (global flag enforced)
 * @param replacement Replacement string or function
 * @param maxPasses Safety cap to prevent infinite loops (default 1000)
 * @returns Final stabilized string
 */
export declare function replaceUntilStable(input: string, pattern: RegExp, replacement: string | ((substring: string, ...args: any[]) => string), maxPasses?: number): string;
/**
 * Safely extract a balanced JavaScript/JSON object starting at the first '{' after an anchor.
 * Linear-time scan with brace depth counting and string handling to avoid catastrophic backtracking.
 *
 * @param text Full source text to scan
 * @param anchor String or RegExp indicating where the assignment occurs (scan starts at first '{' after anchor)
 * @param maxScan Maximum characters to scan from the first '{' (prevents excessive work on malformed inputs)
 * @returns Object text including outer braces, or null if not found/imbalanced/exceeded limits
 */
export declare function extractBalancedObject(text: string, anchor: string | RegExp, maxScan?: number): string | null;
//# sourceMappingURL=Utils.d.ts.map