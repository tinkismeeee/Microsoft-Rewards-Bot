import type { Page } from 'playwright';
import { MicrosoftRewardsBot } from '../../index';
import { SecurityUtils } from './SecurityUtils';
export declare class SecurityDetector {
    private bot;
    private securityUtils;
    private static readonly SIGN_IN_BLOCK_PATTERNS;
    constructor(bot: MicrosoftRewardsBot, securityUtils: SecurityUtils);
    detectSignInBlocked(page: Page): Promise<boolean>;
    checkAccountLocked(page: Page): Promise<void>;
}
//# sourceMappingURL=SecurityDetector.d.ts.map