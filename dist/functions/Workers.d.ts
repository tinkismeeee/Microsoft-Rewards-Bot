import { Page } from 'rebrowser-playwright';
import { DashboardData } from '../interface/DashboardData';
import { MicrosoftRewardsBot } from '../index';
export declare class Workers {
    bot: MicrosoftRewardsBot;
    private jobState;
    constructor(bot: MicrosoftRewardsBot);
    doDailySet(page: Page, data: DashboardData): Promise<void>;
    doPunchCard(page: Page, data: DashboardData): Promise<void>;
    doMorePromotions(page: Page, data: DashboardData): Promise<void>;
    doFreeRewards(page: Page): Promise<void>;
    private solveActivities;
    private manageTabLifecycle;
    private buildActivitySelector;
    private prepareActivityPage;
    private executeActivity;
    private applyThrottle;
}
//# sourceMappingURL=Workers.d.ts.map