import type { Page } from 'playwright';
import { MicrosoftRewardsBot } from '../../index';
import { SecurityUtils } from './SecurityUtils';
export declare class RecoveryHandler {
    private bot;
    private securityUtils;
    constructor(bot: MicrosoftRewardsBot, securityUtils: SecurityUtils);
    tryRecoveryMismatchCheck(page: Page, email: string): Promise<void>;
    private detectAndHandleRecoveryMismatch;
}
//# sourceMappingURL=RecoveryHandler.d.ts.map