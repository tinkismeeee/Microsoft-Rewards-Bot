import type { Page } from 'playwright';
import { MicrosoftRewardsBot } from '../index';
export declare class Login {
    private bot;
    private clientId;
    private authBaseUrl;
    private redirectUrl;
    private tokenUrl;
    private scope;
    private static readonly PASSWORD_OPTION_SELECTORS;
    private totpHandler;
    private passkeyHandler;
    private recoveryHandler;
    private securityDetector;
    private securityUtils;
    constructor(bot: MicrosoftRewardsBot);
    /**
     * Reusable navigation with retry logic and chrome-error recovery
     */
    private navigateWithRetry;
    login(page: Page, email: string, password: string, totpSecret?: string): Promise<void>;
    getMobileAccessToken(page: Page, email: string, totpSecret?: string): Promise<string>;
    private tryReuseExistingSession;
    private performLoginFlow;
    private inputEmail;
    private inputPasswordOr2FA;
    private waitForRewardsRoot;
    private awaitRewardsPortal;
    private verifyBingContext;
    private clickFirstVisibleSelector;
    private switchToPasswordLink;
    private tryClickPasswordOption;
    private disableFido;
}
//# sourceMappingURL=Login.d.ts.map