"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardState = void 0;
const SessionLoader_1 = require("./SessionLoader");
class DashboardState {
    constructor() {
        this.status = { running: false, totalAccounts: 0 };
        this.logs = [];
        this.accounts = new Map();
        this.maxLogsInMemory = 500;
        this.changeListeners = new Set();
    }
    addChangeListener(listener) {
        this.changeListeners.add(listener);
    }
    removeChangeListener(listener) {
        this.changeListeners.delete(listener);
    }
    notifyChange(type, data) {
        for (const listener of this.changeListeners) {
            try {
                listener(type, data);
            }
            catch (error) {
                // Silently ignore listener errors to prevent state corruption
                // Listeners are non-critical (UI updates, logging)
            }
        }
    }
    getStatus() {
        return { ...this.status };
    }
    setRunning(running, currentAccount) {
        this.status.running = running;
        this.status.currentAccount = currentAccount;
        if (running && !this.status.startTime) {
            this.status.startTime = new Date().toISOString();
        }
        if (!running) {
            this.status.lastRun = new Date().toISOString();
            this.status.startTime = undefined;
            if (currentAccount === undefined) {
                this.status.currentAccount = undefined;
            }
        }
        this.notifyChange('status', this.getStatus());
    }
    setBotInstance(bot) {
        this.botInstance = bot;
    }
    getBotInstance() {
        return this.botInstance;
    }
    addLog(log) {
        this.logs.push(log);
        if (this.logs.length > this.maxLogsInMemory) {
            this.logs.shift();
        }
        this.notifyChange('log', log);
    }
    getLogs(limit = 100) {
        return this.logs.slice(-limit);
    }
    clearLogs() {
        this.logs = [];
        this.notifyChange('logs_cleared', true);
    }
    updateAccount(email, update) {
        const existing = this.accounts.get(email) || {
            email,
            maskedEmail: this.maskEmail(email),
            status: 'idle'
        };
        const updated = { ...existing, ...update };
        this.accounts.set(email, updated);
        this.status.totalAccounts = this.accounts.size;
        this.notifyChange('account_update', updated);
    }
    getAccounts() {
        return Array.from(this.accounts.values());
    }
    getAccount(email) {
        return this.accounts.get(email);
    }
    maskEmail(email) {
        const [local, domain] = email.split('@');
        if (!local || !domain)
            return email;
        const maskedLocal = local.length > 2 ? `${local.slice(0, 1)}***` : '***';
        const [domainName, tld] = domain.split('.');
        const maskedDomain = domainName && domainName.length > 1 ? `${domainName.slice(0, 1)}***.${tld || 'com'}` : domain;
        return `${maskedLocal}@${maskedDomain}`;
    }
    // Initialize accounts from config
    initializeAccounts(emails) {
        // Load points from sessions if available
        const pointsMap = (0, SessionLoader_1.loadAllPointsFromSessions)();
        for (const email of emails) {
            if (!this.accounts.has(email)) {
                // Try to get points from session or job state
                let points = pointsMap.get(email);
                if (points === undefined) {
                    points = (0, SessionLoader_1.loadPointsFromJobState)(email);
                }
                this.accounts.set(email, {
                    email,
                    maskedEmail: this.maskEmail(email),
                    status: 'idle',
                    points: points,
                    lastSync: points !== undefined ? new Date().toISOString() : undefined
                });
            }
        }
        this.status.totalAccounts = this.accounts.size;
        this.notifyChange('accounts', this.getAccounts());
    }
}
exports.dashboardState = new DashboardState();
//# sourceMappingURL=state.js.map