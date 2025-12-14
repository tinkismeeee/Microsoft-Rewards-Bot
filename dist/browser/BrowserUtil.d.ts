import { Page } from 'rebrowser-playwright';
import { MicrosoftRewardsBot } from '../index';
export default class BrowserUtil {
    private bot;
    private static readonly DISMISS_BUTTONS;
    private static readonly OVERLAY_SELECTORS;
    private static readonly STREAK_DIALOG_SELECTORS;
    private static readonly TERMS_UPDATE_SELECTORS;
    constructor(bot: MicrosoftRewardsBot);
    tryDismissAllMessages(page: Page): Promise<void>;
    private dismissAllInterruptors;
    private dismissStandardButtons;
    private tryClickButton;
    private dismissOverlayButtons;
    private dismissStreakDialog;
    private dismissTermsUpdateDialog;
    getLatestTab(page: Page): Promise<Page>;
    reloadBadPage(page: Page): Promise<void>;
    /**
     * Perform small human-like gestures: short waits, minor mouse moves and occasional scrolls.
     * This should be called sparingly between actions to avoid a fixed cadence.
     */
    humanizePage(page: Page): Promise<void>;
}
//# sourceMappingURL=BrowserUtil.d.ts.map