export interface Config {
    baseURL: string;
    sessionPath: string;
    browser?: ConfigBrowser;
    fingerprinting?: ConfigFingerprinting;
    parallel: boolean;
    runOnZeroPoints: boolean;
    clusters: number;
    saveFingerprint: ConfigSaveFingerprint;
    workers: ConfigWorkers;
    searchOnBingLocalQueries: boolean;
    globalTimeout: number | string;
    searchSettings: ConfigSearchSettings;
    humanization?: ConfigHumanization;
    retryPolicy?: ConfigRetryPolicy;
    jobState?: ConfigJobState;
    logExcludeFunc: string[];
    webhookLogExcludeFunc: string[];
    logging?: ConfigLogging;
    proxy: ConfigProxy;
    webhook: ConfigWebhook;
    conclusionWebhook?: ConfigWebhook;
    ntfy: ConfigNtfy;
    update?: ConfigUpdate;
    passesPerRun?: number;
    vacation?: ConfigVacation;
    crashRecovery?: ConfigCrashRecovery;
    riskManagement?: ConfigRiskManagement;
    dryRun?: boolean;
    queryDiversity?: ConfigQueryDiversity;
    dashboard?: ConfigDashboard;
    scheduling?: ConfigScheduling;
    errorReporting?: ConfigErrorReporting;
}
export interface ConfigSaveFingerprint {
    mobile: boolean;
    desktop: boolean;
}
export interface ConfigBrowser {
    headless?: boolean;
    globalTimeout?: number | string;
}
export interface ConfigFingerprinting {
    saveFingerprint?: ConfigSaveFingerprint;
}
export interface ConfigSearchSettings {
    useGeoLocaleQueries: boolean;
    scrollRandomResults: boolean;
    clickRandomResults: boolean;
    searchDelay: ConfigSearchDelay;
    retryMobileSearchAmount: number;
    localFallbackCount?: number;
    extraFallbackRetries?: number;
    semanticDedup?: boolean;
    semanticDedupThreshold?: number;
}
export interface ConfigSearchDelay {
    min: number | string;
    max: number | string;
}
export interface ConfigWebhook {
    enabled: boolean;
    url: string;
}
export interface ConfigNtfy {
    enabled: boolean;
    url: string;
    topic: string;
    authToken?: string;
}
export interface ConfigProxy {
    proxyGoogleTrends: boolean;
    proxyBingTerms: boolean;
}
export interface ConfigUpdate {
    enabled?: boolean;
    scriptPath?: string;
    autoUpdateConfig?: boolean;
    autoUpdateAccounts?: boolean;
}
export interface ConfigVacation {
    enabled?: boolean;
    minDays?: number;
    maxDays?: number;
}
export interface ConfigCrashRecovery {
    autoRestart?: boolean;
    maxRestarts?: number;
    backoffBaseMs?: number;
    restartFailedWorker?: boolean;
    restartFailedWorkerAttempts?: number;
}
export interface ConfigWorkers {
    doDailySet: boolean;
    doMorePromotions: boolean;
    doPunchCards: boolean;
    doDesktopSearch: boolean;
    doMobileSearch: boolean;
    doDailyCheckIn: boolean;
    doReadToEarn: boolean;
    doFreeRewards: boolean;
    bundleDailySetWithSearch?: boolean;
}
export interface ConfigHumanization {
    enabled?: boolean;
    stopOnBan?: boolean;
    immediateBanAlert?: boolean;
    actionDelay?: {
        min: number | string;
        max: number | string;
    };
    gestureMoveProb?: number;
    gestureScrollProb?: number;
    allowedWindows?: string[];
    randomOffDaysPerWeek?: number;
}
export interface ConfigRetryPolicy {
    maxAttempts?: number;
    baseDelay?: number | string;
    maxDelay?: number | string;
    multiplier?: number;
    jitter?: number;
}
export interface ConfigJobState {
    enabled?: boolean;
    dir?: string;
    skipCompletedAccounts?: boolean;
    autoResetOnComplete?: boolean;
}
export interface ConfigLoggingLive {
    enabled?: boolean;
    redactEmails?: boolean;
}
export interface ConfigLogging {
    excludeFunc?: string[];
    webhookExcludeFunc?: string[];
    live?: ConfigLoggingLive;
    liveWebhookUrl?: string;
    redactEmails?: boolean;
    [key: string]: unknown;
}
export interface ConfigRiskManagement {
    enabled?: boolean;
    autoAdjustDelays?: boolean;
    stopOnCritical?: boolean;
    banPrediction?: boolean;
    riskThreshold?: number;
}
export interface ConfigQueryDiversity {
    enabled?: boolean;
    sources?: Array<'google-trends' | 'reddit' | 'news' | 'wikipedia' | 'local-fallback'>;
    maxQueriesPerSource?: number;
    cacheMinutes?: number;
}
export interface ConfigDashboard {
    enabled?: boolean;
    port?: number;
    host?: string;
}
export interface ConfigScheduling {
    enabled?: boolean;
    time?: string;
    cron?: {
        schedule?: string;
    };
    jitter?: {
        enabled?: boolean;
        minMinutesBefore?: number;
        maxMinutesAfter?: number;
    };
}
export interface ConfigErrorReporting {
    enabled?: boolean;
}
//# sourceMappingURL=Config.d.ts.map