import { BrowserFingerprintWithHeaders } from 'fingerprint-generator';
import { BrowserContext, Cookie } from 'rebrowser-playwright';
import { Account } from '../../interface/Account';
import { Config, ConfigSaveFingerprint } from '../../interface/Config';
export declare function loadAccounts(): Account[];
export declare function getConfigPath(): string;
export declare function loadConfig(): Config;
interface SessionData {
    cookies: Cookie[];
    fingerprint?: BrowserFingerprintWithHeaders;
}
export declare function loadSessionData(sessionPath: string, email: string, isMobile: boolean, saveFingerprint: ConfigSaveFingerprint): Promise<SessionData>;
export declare function saveSessionData(sessionPath: string, browser: BrowserContext, email: string, isMobile: boolean): Promise<string>;
export declare function saveFingerprintData(sessionPath: string, email: string, isMobile: boolean, fingerprint: BrowserFingerprintWithHeaders): Promise<string>;
export {};
//# sourceMappingURL=Load.d.ts.map