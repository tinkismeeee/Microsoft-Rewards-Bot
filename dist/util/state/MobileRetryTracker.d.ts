export declare class MobileRetryTracker {
    private attempts;
    private readonly maxRetries;
    constructor(maxRetries: number);
    /**
     * Register an incomplete mobile search attempt.
     * @returns true when another retry should be attempted, false when the retry budget is exhausted.
     */
    registerFailure(): boolean;
    hasExceeded(): boolean;
    getAttemptCount(): number;
}
//# sourceMappingURL=MobileRetryTracker.d.ts.map