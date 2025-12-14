import { Page } from 'rebrowser-playwright';
import { MicrosoftRewardsBot } from '../index';
import type { ActivityHandler } from '../interface/ActivityHandler';
import { DashboardData, MorePromotion, PromotionalItem } from '../interface/DashboardData';
export declare class Activities {
    private bot;
    private handlers;
    constructor(bot: MicrosoftRewardsBot);
    registerHandler(handler: ActivityHandler): void;
    /**
     * Execute a promotional activity (quiz, poll, search-on-bing, etc.)
     *
     * Automatically detects activity type and delegates to specialized handler:
     * - quiz → Quiz handler
     * - abc → ABC (drag-and-drop) handler
     * - thisorthat → This or That handler
     * - poll → Poll handler
     * - urlreward → URL reward handler
     *
     * @param page Playwright page for activity execution
     * @param activity Activity metadata from dashboard data
     * @returns Promise resolving when activity is complete
     * @throws {Error} If activity type is unsupported or execution fails
     *
     * @example
     * await activities.run(page, dailySetActivity)
     */
    run(page: Page, activity: MorePromotion | PromotionalItem): Promise<void>;
    getTypeLabel(activity: MorePromotion | PromotionalItem): string;
    private classifyActivity;
    doSearch: (page: Page, data: DashboardData) => Promise<void>;
    doABC: (page: Page) => Promise<void>;
    doPoll: (page: Page) => Promise<void>;
    doThisOrThat: (page: Page) => Promise<void>;
    doQuiz: (page: Page) => Promise<void>;
    doUrlReward: (page: Page) => Promise<void>;
    doSearchOnBing: (page: Page, activity: MorePromotion | PromotionalItem) => Promise<void>;
    doReadToEarn: (accessToken: string, data: DashboardData) => Promise<void>;
    doDailyCheckIn: (accessToken: string, data: DashboardData) => Promise<void>;
}
//# sourceMappingURL=Activities.d.ts.map