"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadPointsFromSessions = loadPointsFromSessions;
exports.loadAllPointsFromSessions = loadAllPointsFromSessions;
exports.loadPointsFromJobState = loadPointsFromJobState;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * Try to load points from session data
 */
function loadPointsFromSessions(email) {
    try {
        const sessionsDir = path_1.default.join(process.cwd(), 'sessions');
        if (!fs_1.default.existsSync(sessionsDir)) {
            return undefined;
        }
        // Try to find session file for this email
        const emailHash = Buffer.from(email).toString('base64').replace(/[^a-zA-Z0-9]/g, '');
        const possibleFiles = [
            `${email}.json`,
            `${emailHash}.json`,
            `session_${email}.json`
        ];
        for (const filename of possibleFiles) {
            const filepath = path_1.default.join(sessionsDir, filename);
            if (fs_1.default.existsSync(filepath)) {
                const data = JSON.parse(fs_1.default.readFileSync(filepath, 'utf-8'));
                if (data.points !== undefined) {
                    return data.points;
                }
                if (data.availablePoints !== undefined) {
                    return data.availablePoints;
                }
            }
        }
        return undefined;
    }
    catch {
        // Silently ignore: session loading is optional fallback
        return undefined;
    }
}
/**
 * Try to load all points from sessions
 */
function loadAllPointsFromSessions() {
    const pointsMap = new Map();
    try {
        const sessionsDir = path_1.default.join(process.cwd(), 'sessions');
        if (!fs_1.default.existsSync(sessionsDir)) {
            return pointsMap;
        }
        const files = fs_1.default.readdirSync(sessionsDir);
        for (const filename of files) {
            if (!filename.endsWith('.json'))
                continue;
            try {
                const filepath = path_1.default.join(sessionsDir, filename);
                const data = JSON.parse(fs_1.default.readFileSync(filepath, 'utf-8'));
                const email = data.email || data.account?.email;
                const points = data.points || data.availablePoints;
                if (email && points !== undefined) {
                    pointsMap.set(email, points);
                }
            }
            catch (error) {
                // Skip invalid files
                continue;
            }
        }
    }
    catch {
        // Silently ignore: session loading is optional fallback
    }
    return pointsMap;
}
/**
 * Try to load points from job state
 */
function loadPointsFromJobState(email) {
    try {
        const jobStateDir = path_1.default.join(process.cwd(), 'sessions', 'job-state');
        if (!fs_1.default.existsSync(jobStateDir)) {
            return undefined;
        }
        const files = fs_1.default.readdirSync(jobStateDir);
        for (const filename of files) {
            if (!filename.endsWith('.json'))
                continue;
            try {
                const filepath = path_1.default.join(jobStateDir, filename);
                const data = JSON.parse(fs_1.default.readFileSync(filepath, 'utf-8'));
                if (data.email === email || data.account === email) {
                    return data.points || data.availablePoints;
                }
            }
            catch (error) {
                continue;
            }
        }
        return undefined;
    }
    catch {
        // Silently ignore: job state loading is optional fallback
        return undefined;
    }
}
//# sourceMappingURL=SessionLoader.js.map