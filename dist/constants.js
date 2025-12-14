"use strict";
/**
 * Central constants for the Microsoft Rewards Script
 * All timeouts, retry limits, delays, selectors, and other magic numbers are defined here
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DISMISSAL_DELAYS = exports.LOGGER_CLEANUP = exports.DISCORD = exports.URLS = exports.SELECTORS = exports.DELAYS = exports.RETRY_LIMITS = exports.TIMEOUTS = void 0;
/**
 * Parse environment variable as number with validation
 * @param key Environment variable name
 * @param defaultValue Default value if parsing fails or out of range
 * @param min Minimum allowed value
 * @param max Maximum allowed value
 * @returns Parsed number or default value
 */
function parseEnvNumber(key, defaultValue, min, max) {
    const raw = process.env[key];
    if (!raw)
        return defaultValue;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
        queueMicrotask(() => {
            Promise.resolve().then(() => __importStar(require('./util/notifications/Logger'))).then(({ log }) => {
                log('main', 'CONSTANTS', `Invalid ${key}="${raw}" (not a finite number), using default: ${defaultValue}`, 'warn');
            }).catch(() => {
                process.stderr.write(`[Constants] Invalid ${key}="${raw}" (not a finite number), using default: ${defaultValue}\n`);
            });
        });
        return defaultValue;
    }
    if (parsed < min || parsed > max) {
        queueMicrotask(() => {
            Promise.resolve().then(() => __importStar(require('./util/notifications/Logger'))).then(({ log }) => {
                log('main', 'CONSTANTS', `${key}=${parsed} out of range [${min}, ${max}], using default: ${defaultValue}`, 'warn');
            }).catch(() => {
                process.stderr.write(`[Constants] ${key}=${parsed} out of range [${min}, ${max}], using default: ${defaultValue}\n`);
            });
        });
        return defaultValue;
    }
    return parsed;
}
// Login timeout boundaries (in milliseconds)
const LOGIN_TIMEOUT_MIN_MS = 30000; // 30 seconds - minimum login wait
const LOGIN_TIMEOUT_MAX_MS = 600000; // 10 minutes - maximum login wait
const LOGIN_TIMEOUT_DEFAULT_MS = 180000; // 3 minutes - default login timeout
exports.TIMEOUTS = {
    SHORT: 500,
    MEDIUM: 1500,
    MEDIUM_LONG: 2000,
    LONG: 3000,
    VERY_LONG: 5000,
    EXTRA_LONG: 10000,
    DASHBOARD_WAIT: 10000,
    LOGIN_MAX: parseEnvNumber('LOGIN_MAX_WAIT_MS', LOGIN_TIMEOUT_DEFAULT_MS, LOGIN_TIMEOUT_MIN_MS, LOGIN_TIMEOUT_MAX_MS),
    NETWORK_IDLE: 5000,
    ONE_MINUTE: 60000,
    FIVE_MINUTES: 300000,
    TEN_MINUTES: 600000,
    ONE_HOUR: 3600000,
    TWO_MINUTES: 120000
};
exports.RETRY_LIMITS = {
    MAX_ITERATIONS: 5,
    DASHBOARD_RELOAD: 2,
    MOBILE_SEARCH: 3,
    ABC_MAX: 15,
    POLL_MAX: 15,
    QUIZ_MAX: 15,
    QUIZ_ANSWER_TIMEOUT: 10000,
    GO_HOME_MAX: 5
};
exports.DELAYS = {
    ACTION_MIN: 1000,
    ACTION_MAX: 3000,
    SEARCH_DEFAULT_MIN: 2000,
    SEARCH_DEFAULT_MAX: 5000,
    BROWSER_CLOSE: 2000,
    TYPING_DELAY: 20,
    SEARCH_ON_BING_WAIT: 5000,
    SEARCH_ON_BING_COMPLETE: 3000,
    SEARCH_ON_BING_FOCUS: 200,
    SEARCH_BAR_TIMEOUT: 15000,
    QUIZ_ANSWER_WAIT: 2000,
    THIS_OR_THAT_START: 2000
};
exports.SELECTORS = {
    // FIXED: Use more specific selector to avoid strict mode violation (2 elements with id='more-activities')
    // Target the mee-card-group element specifically, not the div wrapper
    MORE_ACTIVITIES: 'mee-card-group#more-activities[role="list"]',
    // IMPROVED: Expanded fallback selectors to handle Microsoft's frequent HTML structure changes
    MORE_ACTIVITIES_FALLBACKS: [
        'mee-card-group#more-activities', // Without role attribute
        '#more-activities', // ID only (most permissive)
        '[id="more-activities"]', // Attribute selector
        'mee-card-group[role="list"]', // Element type with role (catches any list-type card group)
        'mee-card-group', // Ultra-permissive: any mee-card-group element
        '.daily-sets', // Class-based fallback
        '[data-bi-name="daily-set"]', // Data attribute fallback
        'main#daily-sets', // Main content area
        'main[data-bi-name="dashboard"]', // Dashboard root element
        '.mee-card', // Individual card element
        '[class*="rewards"]' // Any element with rewards in class name
    ],
    SUSPENDED_ACCOUNT: '#suspendedAccountHeader',
    QUIZ_COMPLETE: '#quizCompleteContainer',
    QUIZ_CREDITS: 'span.rqMCredits'
};
exports.URLS = {
    REWARDS_BASE: 'https://rewards.bing.com',
    REWARDS_SIGNIN: 'https://www.bing.com/rewards/dashboard',
    APP_USER_DATA: 'https://prod.rewardsplatform.microsoft.com/dapi/me?channel=SAAndroid&options=613'
};
exports.DISCORD = {
    MAX_EMBED_LENGTH: 1900,
    RATE_LIMIT_DELAY: 500,
    WEBHOOK_TIMEOUT: 10000,
    DEBOUNCE_DELAY: 750,
    COLOR_RED: 0xFF0000,
    COLOR_CRIMSON: 0xDC143C,
    COLOR_ORANGE: 0xFFA500,
    COLOR_BLUE: 0x3498DB,
    COLOR_GREEN: 0x00D26A,
    COLOR_GRAY: 0x95A5A6,
    WEBHOOK_USERNAME: 'Microsoft-Rewards-Bot',
    AVATAR_URL: 'https://raw.githubusercontent.com/LightZirconite/Microsoft-Rewards-Bot/main/assets/logo.png'
};
exports.LOGGER_CLEANUP = {
    BUFFER_MAX_AGE_MS: exports.TIMEOUTS.ONE_HOUR,
    BUFFER_CLEANUP_INTERVAL_MS: exports.TIMEOUTS.TEN_MINUTES
};
exports.DISMISSAL_DELAYS = {
    BETWEEN_BUTTONS: 150, // Delay between dismissing multiple popup buttons
    AFTER_DIALOG_CLOSE: 1000 // Wait for dialog close animation to complete
};
//# sourceMappingURL=constants.js.map