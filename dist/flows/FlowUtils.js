"use strict";
/**
 * Shared utilities for Desktop and Mobile flows
 * Extracts common patterns to reduce code duplication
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
exports.handleCompromisedMode = handleCompromisedMode;
const Load_1 = require("../util/state/Load");
/**
 * Handle compromised/security check mode for an account
 * Sends security alert webhook, saves session, and keeps browser open for manual review
 *
 * @param bot Bot instance
 * @param account Email of affected account
 * @param reason Reason for security check (e.g., 'recovery-email-mismatch', '2fa-required')
 * @param isMobile Whether this is mobile flow (affects logging context)
 * @returns Object with keepBrowserOpen flag (always true for compromised mode)
 *
 * @example
 * const result = await handleCompromisedMode(bot, 'user@example.com', 'recovery-mismatch', false)
 * if (result.keepBrowserOpen) return { initialPoints: 0, collectedPoints: 0 }
 */
async function handleCompromisedMode(bot, account, reason, isMobile) {
    const flowContext = isMobile ? 'MOBILE-FLOW' : 'DESKTOP-FLOW';
    bot.log(isMobile, flowContext, `Account security check failed (${reason}). Browser kept open for manual review: ${account}`, 'warn', 'yellow');
    // Send security alert webhook
    try {
        const { ConclusionWebhook } = await Promise.resolve().then(() => __importStar(require('../util/notifications/ConclusionWebhook')));
        await ConclusionWebhook(bot.config, isMobile ? '🔐 Security Check (Mobile)' : '🔐 Security Check', `**Account:** ${account}\n**Status:** ${reason}\n**Action:** Browser kept open, ${isMobile ? 'mobile ' : ''}activities paused`, undefined, 0xFFAA00);
    }
    catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        bot.log(isMobile, flowContext, `Failed to send security webhook: ${errorMsg}`, 'warn');
    }
    // Save session for convenience (non-critical)
    try {
        await (0, Load_1.saveSessionData)(bot.config.sessionPath, bot.homePage.context(), account, isMobile);
    }
    catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        bot.log(isMobile, flowContext, `Failed to save session: ${errorMsg}`, 'warn');
    }
    return { keepBrowserOpen: true };
}
//# sourceMappingURL=FlowUtils.js.map