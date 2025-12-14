"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConclusionWebhook = ConclusionWebhook;
const axios_1 = __importDefault(require("axios"));
const constants_1 = require("../../constants");
const Logger_1 = require("./Logger");
const Ntfy_1 = require("./Ntfy");
/**
 * Send a clean, structured Discord webhook notification
 */
async function ConclusionWebhook(config, title, description, fields, color) {
    const hasConclusion = config.conclusionWebhook?.enabled && config.conclusionWebhook.url;
    const hasWebhook = config.webhook?.enabled && config.webhook.url;
    if (!hasConclusion && !hasWebhook)
        return;
    const embed = {
        title,
        description,
        color: color || 0x0078D4,
        timestamp: new Date().toISOString(),
        thumbnail: {
            url: constants_1.DISCORD.AVATAR_URL
        }
    };
    if (fields && fields.length > 0) {
        embed.fields = fields;
    }
    const payload = {
        username: constants_1.DISCORD.WEBHOOK_USERNAME,
        avatar_url: constants_1.DISCORD.AVATAR_URL,
        embeds: [embed]
    };
    const postWebhook = async (url, label) => {
        const maxAttempts = 3;
        let lastError = null;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                await axios_1.default.post(url, payload, {
                    headers: { 'Content-Type': 'application/json' },
                    timeout: 15000
                });
                (0, Logger_1.log)('main', 'WEBHOOK', `${label} notification sent successfully (attempt ${attempt})`);
                return;
            }
            catch (error) {
                lastError = error;
                if (attempt < maxAttempts) {
                    // Exponential backoff: 1s, 2s, 4s
                    const delayMs = 1000 * Math.pow(2, attempt - 1);
                    await new Promise(resolve => setTimeout(resolve, delayMs));
                }
            }
        }
        (0, Logger_1.log)('main', 'WEBHOOK', `${label} failed after ${maxAttempts} attempts: ${lastError instanceof Error ? lastError.message : String(lastError)}`, 'error');
    };
    const urls = new Set();
    if (hasConclusion)
        urls.add(config.conclusionWebhook.url);
    if (hasWebhook)
        urls.add(config.webhook.url);
    await Promise.all(Array.from(urls).map((url, index) => postWebhook(url, `webhook-${index + 1}`)));
    // Optional NTFY notification
    if (config.ntfy?.enabled && config.ntfy.url && config.ntfy.topic) {
        const message = `${title}\n${description}${fields ? '\n\n' + fields.map(f => `${f.name}: ${f.value}`).join('\n') : ''}`;
        const ntfyType = color === 0xFF0000 ? 'error' : color === 0xFFAA00 ? 'warn' : 'log';
        try {
            await (0, Ntfy_1.Ntfy)(message, ntfyType);
            (0, Logger_1.log)('main', 'NTFY', 'Notification sent successfully');
        }
        catch (error) {
            (0, Logger_1.log)('main', 'NTFY', `Failed to send notification: ${error instanceof Error ? error.message : String(error)}`, 'error');
        }
    }
}
//# sourceMappingURL=ConclusionWebhook.js.map