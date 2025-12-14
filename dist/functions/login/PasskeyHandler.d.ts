import type { Page } from 'playwright';
import { MicrosoftRewardsBot } from '../../index';
export declare class PasskeyHandler {
    private bot;
    private passkeyHandled;
    private noPromptIterations;
    private lastNoPromptLog;
    private static readonly SELECTORS;
    constructor(bot: MicrosoftRewardsBot);
    disableFido(page: Page): Promise<void>;
    handlePasskeyPrompts(page: Page, context: 'main' | 'oauth'): Promise<void>;
    private clickFirstVisible;
    private logPasskeyOnce;
}
//# sourceMappingURL=PasskeyHandler.d.ts.map