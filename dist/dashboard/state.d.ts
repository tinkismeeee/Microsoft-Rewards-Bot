import { MicrosoftRewardsBot } from '../index';
export interface DashboardStatus {
    running: boolean;
    lastRun?: string;
    currentAccount?: string;
    totalAccounts: number;
    startTime?: string;
}
export interface DashboardLog {
    timestamp: string;
    level: 'log' | 'warn' | 'error';
    platform: string;
    title: string;
    message: string;
}
export interface AccountStatus {
    email: string;
    maskedEmail: string;
    points?: number;
    lastSync?: string;
    status: 'idle' | 'running' | 'completed' | 'error';
    errors?: string[];
    progress?: string;
}
type ChangeListener = (type: string, data: unknown) => void;
declare class DashboardState {
    private botInstance?;
    private status;
    private logs;
    private accounts;
    private maxLogsInMemory;
    private changeListeners;
    addChangeListener(listener: ChangeListener): void;
    removeChangeListener(listener: ChangeListener): void;
    private notifyChange;
    getStatus(): DashboardStatus;
    setRunning(running: boolean, currentAccount?: string): void;
    setBotInstance(bot: MicrosoftRewardsBot | undefined): void;
    getBotInstance(): MicrosoftRewardsBot | undefined;
    addLog(log: DashboardLog): void;
    getLogs(limit?: number): DashboardLog[];
    clearLogs(): void;
    updateAccount(email: string, update: Partial<AccountStatus>): void;
    getAccounts(): AccountStatus[];
    getAccount(email: string): AccountStatus | undefined;
    private maskEmail;
    initializeAccounts(emails: string[]): void;
}
export declare const dashboardState: DashboardState;
export {};
//# sourceMappingURL=state.d.ts.map