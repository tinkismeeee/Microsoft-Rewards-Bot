"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiRouter = void 0;
const express_1 = require("express");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const Load_1 = require("../util/state/Load");
const BotController_1 = require("./BotController");
const state_1 = require("./state");
exports.apiRouter = (0, express_1.Router)();
// Helper to extract error message
const getErr = (e) => e instanceof Error ? e.message : 'Unknown error';
// Helper to load accounts if not already loaded
function ensureAccountsLoaded() {
    const accounts = state_1.dashboardState.getAccounts();
    if (accounts.length === 0) {
        try {
            const loadedAccounts = (0, Load_1.loadAccounts)();
            state_1.dashboardState.initializeAccounts(loadedAccounts.map(a => a.email));
        }
        catch {
            // Silently ignore: accounts loading is optional for API fallback
        }
    }
}
// GET /api/status - Bot status
exports.apiRouter.get('/status', (_req, res) => {
    try {
        ensureAccountsLoaded();
        res.json(state_1.dashboardState.getStatus());
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// GET /api/accounts - List all accounts with masked emails
exports.apiRouter.get('/accounts', (_req, res) => {
    try {
        ensureAccountsLoaded();
        res.json(state_1.dashboardState.getAccounts());
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// GET /api/logs - Recent logs
exports.apiRouter.get('/logs', (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const logs = state_1.dashboardState.getLogs(Math.min(limit, 500));
        res.json(logs);
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// DELETE /api/logs - Clear logs
exports.apiRouter.delete('/logs', (_req, res) => {
    try {
        state_1.dashboardState.clearLogs();
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// GET /api/history - Recent run summaries
exports.apiRouter.get('/history', (_req, res) => {
    try {
        const reportsDir = path_1.default.join(process.cwd(), 'reports');
        if (!fs_1.default.existsSync(reportsDir)) {
            res.json([]);
            return;
        }
        const days = fs_1.default.readdirSync(reportsDir).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse().slice(0, 7);
        const summaries = [];
        for (const day of days) {
            const dayDir = path_1.default.join(reportsDir, day);
            const files = fs_1.default.readdirSync(dayDir).filter(f => f.startsWith('summary_') && f.endsWith('.json'));
            for (const file of files) {
                try {
                    const content = fs_1.default.readFileSync(path_1.default.join(dayDir, file), 'utf-8');
                    summaries.push(JSON.parse(content));
                }
                catch {
                    continue;
                }
            }
        }
        res.json(summaries.slice(0, 50));
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// GET /api/config - Current config (tokens masked)
exports.apiRouter.get('/config', (_req, res) => {
    try {
        const config = (0, Load_1.loadConfig)();
        const safe = JSON.parse(JSON.stringify(config));
        // Mask sensitive data
        if (safe.webhook?.url)
            safe.webhook.url = maskUrl(safe.webhook.url);
        if (safe.conclusionWebhook?.url)
            safe.conclusionWebhook.url = maskUrl(safe.conclusionWebhook.url);
        if (safe.ntfy?.authToken)
            safe.ntfy.authToken = '***';
        res.json(safe);
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// POST /api/config - Update config (with backup)
exports.apiRouter.post('/config', (req, res) => {
    try {
        const newConfig = req.body;
        const configPath = (0, Load_1.getConfigPath)();
        if (!configPath || !fs_1.default.existsSync(configPath)) {
            res.status(404).json({ error: 'Config file not found' });
            return;
        }
        // Backup current config
        const backupPath = `${configPath}.backup.${Date.now()}`;
        fs_1.default.copyFileSync(configPath, backupPath);
        // Write new config
        fs_1.default.writeFileSync(configPath, JSON.stringify(newConfig, null, 2), 'utf-8');
        res.json({ success: true, backup: backupPath });
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// POST /api/start - Start bot in background
exports.apiRouter.post('/start', async (_req, res) => {
    try {
        const status = BotController_1.botController.getStatus();
        if (status.running) {
            sendError(res, 400, `Bot already running (PID: ${status.pid})`);
            return;
        }
        const result = await BotController_1.botController.start();
        if (result.success) {
            sendSuccess(res, { message: 'Bot started successfully', pid: result.pid });
        }
        else {
            sendError(res, 500, result.error || 'Failed to start bot');
        }
    }
    catch (error) {
        sendError(res, 500, getErr(error));
    }
});
// POST /api/stop - Stop bot
exports.apiRouter.post('/stop', (_req, res) => {
    try {
        const result = BotController_1.botController.stop();
        if (result.success) {
            sendSuccess(res, { message: 'Bot stopped successfully' });
        }
        else {
            sendError(res, 400, result.error || 'Failed to stop bot');
        }
    }
    catch (error) {
        sendError(res, 500, getErr(error));
    }
});
// POST /api/restart - Restart bot
exports.apiRouter.post('/restart', async (_req, res) => {
    try {
        const result = await BotController_1.botController.restart();
        if (result.success) {
            sendSuccess(res, { message: 'Bot restarted successfully', pid: result.pid });
        }
        else {
            sendError(res, 500, result.error || 'Failed to restart bot');
        }
    }
    catch (error) {
        sendError(res, 500, getErr(error));
    }
});
// GET /api/metrics - Basic metrics
exports.apiRouter.get('/metrics', (_req, res) => {
    try {
        const accounts = state_1.dashboardState.getAccounts();
        const totalPoints = accounts.reduce((sum, a) => sum + (a.points || 0), 0);
        const accountsWithErrors = accounts.filter(a => a.errors && a.errors.length > 0).length;
        const avgPoints = accounts.length > 0 ? Math.round(totalPoints / accounts.length) : 0;
        res.json({
            totalAccounts: accounts.length,
            totalPoints,
            avgPoints,
            accountsWithErrors,
            accountsRunning: accounts.filter(a => a.status === 'running').length,
            accountsCompleted: accounts.filter(a => a.status === 'completed').length,
            accountsIdle: accounts.filter(a => a.status === 'idle').length,
            accountsError: accounts.filter(a => a.status === 'error').length
        });
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// GET /api/account/:email - Get specific account details
exports.apiRouter.get('/account/:email', (req, res) => {
    try {
        const { email } = req.params;
        if (!email) {
            res.status(400).json({ error: 'Email parameter required' });
            return;
        }
        const account = state_1.dashboardState.getAccount(email);
        if (!account) {
            res.status(404).json({ error: 'Account not found' });
            return;
        }
        res.json(account);
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// POST /api/account/:email/reset - Reset account status
exports.apiRouter.post('/account/:email/reset', (req, res) => {
    try {
        const { email } = req.params;
        if (!email) {
            res.status(400).json({ error: 'Email parameter required' });
            return;
        }
        const account = state_1.dashboardState.getAccount(email);
        if (!account) {
            res.status(404).json({ error: 'Account not found' });
            return;
        }
        state_1.dashboardState.updateAccount(email, {
            status: 'idle',
            errors: []
        });
        res.json({ success: true });
    }
    catch (error) {
        res.status(500).json({ error: getErr(error) });
    }
});
// Helper to mask sensitive URLs
function maskUrl(url) {
    try {
        const parsed = new URL(url);
        const maskedHost = parsed.hostname.length > 6
            ? `${parsed.hostname.slice(0, 3)}***${parsed.hostname.slice(-3)}`
            : '***';
        const maskedPath = parsed.pathname.length > 5
            ? `${parsed.pathname.slice(0, 3)}***`
            : '***';
        return `${parsed.protocol}//${maskedHost}${maskedPath}`;
    }
    catch {
        return '***';
    }
}
// Helper to send error response
function sendError(res, status, message) {
    res.status(status).json({ error: message });
}
// Helper to send success response
function sendSuccess(res, data) {
    res.json({ success: true, ...data });
}
//# sourceMappingURL=routes.js.map