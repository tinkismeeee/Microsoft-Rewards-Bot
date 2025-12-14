import type { Page } from 'playwright';
import { MicrosoftRewardsBot } from '../../index';
export declare class TotpHandler {
    private bot;
    private lastTotpSubmit;
    private totpAttempts;
    private currentTotpSecret?;
    private static readonly TOTP_SELECTORS;
    constructor(bot: MicrosoftRewardsBot);
    setTotpSecret(secret?: string): void;
    reset(): void;
    handle2FA(page: Page): Promise<void>;
    tryAutoTotp(page: Page, context: string, currentTotpSecret?: string): Promise<boolean>;
    private fetchAuthenticatorNumber;
    private approveAuthenticator;
    private handleSMSOrTotp;
    ensureTotpInput(page: Page): Promise<string | null>;
    private submitTotpCode;
    private findFirstTotpInput;
    private isLikelyTotpInput;
    private detectTotpHeading;
    private clickFirstVisibleSelector;
    private findFirstVisibleLocator;
}
//# sourceMappingURL=TotpHandler.d.ts.map