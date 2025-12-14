"use strict";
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
exports.SecurityUtils = void 0;
const constants_1 = require("../../constants");
class SecurityUtils {
    constructor(bot) {
        this.bot = bot;
    }
    async sendIncidentAlert(incident, severity = 'warn') {
        const lines = [`[Incident] ${incident.kind}`, `Account: ${incident.account}`];
        if (incident.details?.length)
            lines.push(`Details: ${incident.details.join(' | ')}`);
        if (incident.next?.length)
            lines.push(`Next: ${incident.next.join(' -> ')}`);
        if (incident.docsUrl)
            lines.push(`Docs: ${incident.docsUrl}`);
        const level = severity === 'critical' ? 'error' : 'warn';
        this.bot.log(this.bot.isMobile, 'SECURITY', lines.join(' | '), level);
        try {
            const { ConclusionWebhook } = await Promise.resolve().then(() => __importStar(require('../../util/notifications/ConclusionWebhook')));
            const fields = [
                { name: 'Account', value: incident.account },
                ...(incident.details?.length ? [{ name: 'Details', value: incident.details.join('\n') }] : []),
                ...(incident.next?.length ? [{ name: 'Next steps', value: incident.next.join('\n') }] : []),
                ...(incident.docsUrl ? [{ name: 'Docs', value: incident.docsUrl }] : [])
            ];
            await ConclusionWebhook(this.bot.config, `🔐 ${incident.kind}`, Array.isArray(incident.details) ? incident.details.join('\n') : (incident.details || 'Security check detected unusual activity'), fields, severity === 'critical' ? constants_1.DISCORD.COLOR_RED : constants_1.DISCORD.COLOR_ORANGE);
        }
        catch { /* Non-critical: Webhook notification failures don't block login flow */ }
    }
    getDocsUrl(anchor) {
        const base = process.env.DOCS_BASE?.trim() || 'https://github.com/LightZirconite/Microsoft-Rewards-Bot/blob/main/docs/security.md';
        const map = {
            'recovery-email-mismatch': '#recovery-email-mismatch',
            'we-cant-sign-you-in': '#we-cant-sign-you-in-blocked'
        };
        return anchor && map[anchor] ? `${base}${map[anchor]}` : base;
    }
    startCompromisedInterval() {
        this.cleanupCompromisedInterval();
        this.compromisedInterval = setInterval(() => {
            try {
                this.bot.log(this.bot.isMobile, 'SECURITY', 'Security standby active. Manual review required before proceeding.', 'warn');
            }
            catch {
                // Intentionally silent
            }
        }, 300000); // 5 minutes
    }
    cleanupCompromisedInterval() {
        if (this.compromisedInterval) {
            clearInterval(this.compromisedInterval);
            this.compromisedInterval = undefined;
        }
    }
    async openDocsTab(page, url) {
        try {
            const ctx = page.context();
            const tab = await ctx.newPage();
            await tab.goto(url, { waitUntil: 'domcontentloaded' });
        }
        catch { /* Non-critical */ }
    }
}
exports.SecurityUtils = SecurityUtils;
//# sourceMappingURL=SecurityUtils.js.map