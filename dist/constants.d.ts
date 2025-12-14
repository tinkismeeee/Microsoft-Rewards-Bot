/**
 * Central constants for the Microsoft Rewards Script
 * All timeouts, retry limits, delays, selectors, and other magic numbers are defined here
 */
export declare const TIMEOUTS: {
    readonly SHORT: 500;
    readonly MEDIUM: 1500;
    readonly MEDIUM_LONG: 2000;
    readonly LONG: 3000;
    readonly VERY_LONG: 5000;
    readonly EXTRA_LONG: 10000;
    readonly DASHBOARD_WAIT: 10000;
    readonly LOGIN_MAX: number;
    readonly NETWORK_IDLE: 5000;
    readonly ONE_MINUTE: 60000;
    readonly FIVE_MINUTES: 300000;
    readonly TEN_MINUTES: 600000;
    readonly ONE_HOUR: 3600000;
    readonly TWO_MINUTES: 120000;
};
export declare const RETRY_LIMITS: {
    readonly MAX_ITERATIONS: 5;
    readonly DASHBOARD_RELOAD: 2;
    readonly MOBILE_SEARCH: 3;
    readonly ABC_MAX: 15;
    readonly POLL_MAX: 15;
    readonly QUIZ_MAX: 15;
    readonly QUIZ_ANSWER_TIMEOUT: 10000;
    readonly GO_HOME_MAX: 5;
};
export declare const DELAYS: {
    readonly ACTION_MIN: 1000;
    readonly ACTION_MAX: 3000;
    readonly SEARCH_DEFAULT_MIN: 2000;
    readonly SEARCH_DEFAULT_MAX: 5000;
    readonly BROWSER_CLOSE: 2000;
    readonly TYPING_DELAY: 20;
    readonly SEARCH_ON_BING_WAIT: 5000;
    readonly SEARCH_ON_BING_COMPLETE: 3000;
    readonly SEARCH_ON_BING_FOCUS: 200;
    readonly SEARCH_BAR_TIMEOUT: 15000;
    readonly QUIZ_ANSWER_WAIT: 2000;
    readonly THIS_OR_THAT_START: 2000;
};
export declare const SELECTORS: {
    readonly MORE_ACTIVITIES: "mee-card-group#more-activities[role=\"list\"]";
    readonly MORE_ACTIVITIES_FALLBACKS: readonly ["mee-card-group#more-activities", "#more-activities", "[id=\"more-activities\"]", "mee-card-group[role=\"list\"]", "mee-card-group", ".daily-sets", "[data-bi-name=\"daily-set\"]", "main#daily-sets", "main[data-bi-name=\"dashboard\"]", ".mee-card", "[class*=\"rewards\"]"];
    readonly SUSPENDED_ACCOUNT: "#suspendedAccountHeader";
    readonly QUIZ_COMPLETE: "#quizCompleteContainer";
    readonly QUIZ_CREDITS: "span.rqMCredits";
};
export declare const URLS: {
    readonly REWARDS_BASE: "https://rewards.bing.com";
    readonly REWARDS_SIGNIN: "https://www.bing.com/rewards/dashboard";
    readonly APP_USER_DATA: "https://prod.rewardsplatform.microsoft.com/dapi/me?channel=SAAndroid&options=613";
};
export declare const DISCORD: {
    readonly MAX_EMBED_LENGTH: 1900;
    readonly RATE_LIMIT_DELAY: 500;
    readonly WEBHOOK_TIMEOUT: 10000;
    readonly DEBOUNCE_DELAY: 750;
    readonly COLOR_RED: 16711680;
    readonly COLOR_CRIMSON: 14423100;
    readonly COLOR_ORANGE: 16753920;
    readonly COLOR_BLUE: 3447003;
    readonly COLOR_GREEN: 53866;
    readonly COLOR_GRAY: 9807270;
    readonly WEBHOOK_USERNAME: "Microsoft-Rewards-Bot";
    readonly AVATAR_URL: "https://raw.githubusercontent.com/LightZirconite/Microsoft-Rewards-Bot/main/assets/logo.png";
};
export declare const LOGGER_CLEANUP: {
    readonly BUFFER_MAX_AGE_MS: 3600000;
    readonly BUFFER_CLEANUP_INTERVAL_MS: 600000;
};
export declare const DISMISSAL_DELAYS: {
    readonly BETWEEN_BUTTONS: 150;
    readonly AFTER_DIALOG_CLOSE: 1000;
};
//# sourceMappingURL=constants.d.ts.map