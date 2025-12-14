import type { ConfigRetryPolicy } from '../../interface/Config';
export type Retryable<T> = () => Promise<T>;
/**
 * Exponential backoff retry mechanism with jitter
 * IMPROVED: Added comprehensive documentation
 */
export declare class Retry {
    private policy;
    /**
     * Create a retry handler with exponential backoff
     * @param policy - Retry policy configuration (optional)
     * @example new Retry({ maxAttempts: 5, baseDelay: 2000 })
     */
    constructor(policy?: ConfigRetryPolicy);
    /**
     * Execute a function with exponential backoff retry logic
     * @param fn - Async function to retry
     * @param isRetryable - Optional predicate to determine if error is retryable
     * @returns Result of the function
     * @throws {Error} Last error if all attempts fail
     * @example await retry.run(() => fetchAPI(), (err) => err.statusCode !== 404)
     */
    run<T>(fn: Retryable<T>, isRetryable?: (e: unknown) => boolean): Promise<T>;
}
//# sourceMappingURL=Retry.d.ts.map