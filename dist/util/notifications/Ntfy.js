"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ntfy = Ntfy;
const axios_1 = __importDefault(require("axios"));
const Load_1 = require("../state/Load");
const NOTIFICATION_TYPES = {
    error: { priority: 'max', tags: 'rotating_light' }, // Customize the ERROR icon here, see: https://docs.ntfy.sh/emojis/
    warn: { priority: 'high', tags: 'warning' }, // Customize the WARN icon here, see: https://docs.ntfy.sh/emojis/
    log: { priority: 'default', tags: 'medal_sports' } // Customize the LOG icon here, see: https://docs.ntfy.sh/emojis/
};
async function Ntfy(message, type = 'log') {
    const config = (0, Load_1.loadConfig)().ntfy;
    if (!config?.enabled || !config.url || !config.topic)
        return;
    try {
        const { priority, tags } = NOTIFICATION_TYPES[type];
        const headers = {
            Title: 'Microsoft Rewards Script',
            Priority: priority,
            Tags: tags,
            ...(config.authToken && { Authorization: `Bearer ${config.authToken}` })
        };
        await axios_1.default.post(`${config.url}/${config.topic}`, message, { headers });
    }
    catch (error) {
        // Silently fail - NTFY is a non-critical notification service
    }
}
//# sourceMappingURL=Ntfy.js.map