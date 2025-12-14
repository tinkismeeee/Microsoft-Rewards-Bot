import { Account } from '../../interface/Account';
import { Config } from '../../interface/Config';
export declare class StartupValidator {
    private errors;
    private warnings;
    /**
     * Run all validation checks before starting the bot.
     * Throws ValidationError if critical (blocking) errors are found.
     * Displays errors and warnings to help users fix configuration issues.
     */
    validate(config: Config, accounts: Account[]): Promise<boolean>;
    private validateAccounts;
    private validateConfig;
    private validateEnvironment;
    private validateFileSystem;
    private validateBrowserSettings;
    private validateNetworkSettings;
    private validateWorkerSettings;
    private validateExecutionSettings;
    private validateSearchSettings;
    private validateHumanizationSettings;
    private validateSecuritySettings;
    private addError;
    private addWarning;
    private displayResults;
}
//# sourceMappingURL=StartupValidator.d.ts.map