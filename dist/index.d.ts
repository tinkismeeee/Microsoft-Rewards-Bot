import type { Page } from 'patchright';
import BrowserFunc from './browser/BrowserFunc';
import BrowserUtil from './browser/BrowserUtil';
import Humanizer from './util/browser/Humanizer';
import { Util } from './util/core/Utils';
import Axios from './util/network/Axios';
import { QueryDiversityEngine } from './util/network/QueryDiversityEngine';
import { log } from './util/notifications/Logger';
import { MobileRetryTracker } from './util/state/MobileRetryTracker';
import { Activities } from './functions/Activities';
import { Login } from './functions/Login';
import { Workers } from './functions/Workers';
import { Account } from './interface/Account';
export declare class MicrosoftRewardsBot {
    log: typeof log;
    config: import("./interface/Config").Config;
    utils: Util;
    activities: Activities;
    login: Login;
    browser: {
        func: BrowserFunc;
        utils: BrowserUtil;
    };
    humanizer: Humanizer;
    isMobile: boolean;
    homePage: Page;
    currentAccountEmail?: string;
    currentAccountRecoveryEmail?: string;
    currentAccountPhoneNumber?: string;
    queryEngine?: QueryDiversityEngine;
    compromisedModeActive: boolean;
    compromisedReason?: string;
    private activeWorkers;
    private accounts;
    workers: Workers;
    private accountSummaries;
    private runId;
    private bannedTriggered;
    private globalStandby;
    private accountJobState?;
    private accountRunCounts;
    axios: Axios;
    constructor(isMobile: boolean);
    initialize(): Promise<void>;
    private shouldSkipAccount;
    private persistAccountCompletion;
    private isAccountSkipOverride;
    private promptResetJobState;
    private resetAllJobStates;
    private enforceHumanization;
    private buildQueryEngine;
    run(): Promise<void>;
    private printBanner;
    private getVersion;
    getSummaries(): AccountSummary[];
    private runMaster;
    private runWorker;
    private runTasks;
    /**
     * Send immediate ban alert if configured (deprecated in favor of conclusion webhook)
     * IMPROVED: This is now only used for real-time alerts during execution
     * The main security alert is sent AFTER conclusion webhook to avoid missing results
     */
    private handleImmediateBanAlert;
    /**
     * Compute milliseconds to wait until within one of the allowed windows (HH:mm-HH:mm).
     * IMPROVED: Better documentation and validation
     *
     * @param windows - Array of time window strings in format "HH:mm-HH:mm"
     * @returns Milliseconds to wait (0 if already inside a window)
     *
     * @example
     * computeWaitForAllowedWindow(['09:00-17:00']) // Wait until 9 AM if outside window
     * computeWaitForAllowedWindow(['22:00-02:00']) // Handles midnight crossing
     */
    private computeWaitForAllowedWindow;
    Desktop(account: Account): Promise<import("./flows/DesktopFlow").DesktopFlowResult>;
    Mobile(account: Account, retryTracker?: MobileRetryTracker): Promise<{
        initialPoints: number;
        collectedPoints: number;
    }>;
    private sendConclusion;
    /**
     * Run optional auto-update script based on configuration flags
     * IMPROVED: Added better documentation and error handling
     *
     * @returns Exit code (0 = success, non-zero = error)
     */
    runAutoUpdate(): Promise<number>;
    /**
     * Engage global security standby mode (halts all automation)
     * IMPROVED: Enhanced documentation
     *
     * Public entry-point to engage global security standby from other modules.
     * This method is idempotent - calling it multiple times has no additional effect.
     *
     * @param reason - Reason for standby (e.g., 'banned', 'recovery-mismatch')
     * @param email - Optional email of the affected account
     *
     * @example
     * await bot.engageGlobalStandby('recovery-mismatch', 'user@example.com')
     */
    engageGlobalStandby(reason: string, email?: string): Promise<void>;
    /** Send a strong alert to all channels and mention @everyone when entering global security standby. */
    private sendGlobalSecurityStandbyAlert;
}
interface AccountSummary {
    email: string;
    durationMs: number;
    desktopCollected: number;
    mobileCollected: number;
    totalCollected: number;
    initialTotal: number;
    endTotal: number;
    errors: string[];
    banned?: {
        status: boolean;
        reason: string;
    };
}
declare global {
    var __workerChunk: Account[] | undefined;
}
export {};
//# sourceMappingURL=index.d.ts.map