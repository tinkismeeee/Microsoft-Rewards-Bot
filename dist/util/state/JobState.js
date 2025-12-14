"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobState = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class JobState {
    constructor(cfg) {
        const dir = cfg.jobState?.dir || path_1.default.join(process.cwd(), cfg.sessionPath, 'job-state');
        this.baseDir = dir;
        if (!fs_1.default.existsSync(this.baseDir))
            fs_1.default.mkdirSync(this.baseDir, { recursive: true });
    }
    fileFor(email) {
        const safe = email.replace(/[^a-z0-9._-]/gi, '_');
        return path_1.default.join(this.baseDir, `${safe}.json`);
    }
    load(email) {
        const file = this.fileFor(email);
        if (!fs_1.default.existsSync(file))
            return { days: {} };
        try {
            const raw = fs_1.default.readFileSync(file, 'utf-8');
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' && parsed.days ? parsed : { days: {} };
        }
        catch (error) {
            // Silent catch justified: Corrupted job state files should be reset to empty state
            // rather than crashing the bot. This is a recoverable error.
            return { days: {} };
        }
    }
    save(email, state) {
        const file = this.fileFor(email);
        fs_1.default.writeFileSync(file, JSON.stringify(state, null, 2), 'utf-8');
    }
    isDone(email, day, offerId) {
        const st = this.load(email);
        const d = st.days[day];
        if (!d)
            return false;
        return d.doneOfferIds.includes(offerId);
    }
    markDone(email, day, offerId) {
        const st = this.load(email);
        if (!st.days[day])
            st.days[day] = { doneOfferIds: [] };
        const d = st.days[day];
        if (!d.doneOfferIds.includes(offerId))
            d.doneOfferIds.push(offerId);
        this.save(email, st);
    }
    isAccountComplete(email, day) {
        const st = this.load(email);
        const d = st.days[day];
        return d?.accountCompleted === true;
    }
    markAccountComplete(email, day, meta) {
        const st = this.load(email);
        if (!st.days[day])
            st.days[day] = { doneOfferIds: [] };
        const d = st.days[day];
        d.accountCompleted = true;
        d.accountMeta = {
            completedAt: new Date().toISOString(),
            runId: meta?.runId,
            totalCollected: meta?.totalCollected,
            banned: meta?.banned ?? false,
            errors: meta?.errors ?? 0
        };
        this.save(email, st);
    }
    clearAccountComplete(email, day) {
        const st = this.load(email);
        const d = st.days[day];
        if (!d)
            return;
        if (d.accountCompleted || d.accountMeta) {
            delete d.accountCompleted;
            delete d.accountMeta;
            this.save(email, st);
        }
    }
    getJobStateDir() {
        return this.baseDir;
    }
}
exports.JobState = JobState;
exports.default = JobState;
//# sourceMappingURL=JobState.js.map