import type { Config } from '../../interface/Config';
export declare class JobState {
    private baseDir;
    constructor(cfg: Config);
    private fileFor;
    private load;
    private save;
    isDone(email: string, day: string, offerId: string): boolean;
    markDone(email: string, day: string, offerId: string): void;
    isAccountComplete(email: string, day: string): boolean;
    markAccountComplete(email: string, day: string, meta?: {
        runId?: string;
        totalCollected?: number;
        banned?: boolean;
        errors?: number;
    }): void;
    clearAccountComplete(email: string, day: string): void;
    getJobStateDir(): string;
}
export default JobState;
//# sourceMappingURL=JobState.d.ts.map