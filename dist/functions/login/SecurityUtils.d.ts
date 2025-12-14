import type { Page } from 'playwright';
import { MicrosoftRewardsBot } from '../../index';
import { SecurityIncident } from './types';
export declare class SecurityUtils {
    private bot;
    private compromisedInterval?;
    constructor(bot: MicrosoftRewardsBot);
    sendIncidentAlert(incident: SecurityIncident, severity?: 'warn' | 'critical'): Promise<void>;
    getDocsUrl(anchor?: string): string;
    startCompromisedInterval(): void;
    cleanupCompromisedInterval(): void;
    openDocsTab(page: Page, url: string): Promise<void>;
}
//# sourceMappingURL=SecurityUtils.d.ts.map