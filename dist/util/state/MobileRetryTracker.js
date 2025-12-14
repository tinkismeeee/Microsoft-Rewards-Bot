"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MobileRetryTracker = void 0;
class MobileRetryTracker {
    constructor(maxRetries) {
        this.attempts = 0;
        const normalized = Number.isFinite(maxRetries) ? Math.floor(maxRetries) : 0;
        this.maxRetries = Math.max(0, normalized);
    }
    /**
     * Register an incomplete mobile search attempt.
     * @returns true when another retry should be attempted, false when the retry budget is exhausted.
     */
    registerFailure() {
        this.attempts += 1;
        return this.attempts <= this.maxRetries;
    }
    hasExceeded() {
        return this.attempts > this.maxRetries;
    }
    getAttemptCount() {
        return this.attempts;
    }
}
exports.MobileRetryTracker = MobileRetryTracker;
//# sourceMappingURL=MobileRetryTracker.js.map