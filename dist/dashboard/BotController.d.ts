export declare class BotController {
    private botInstance;
    private startTime?;
    private isStarting;
    constructor();
    private log;
    start(): Promise<{
        success: boolean;
        error?: string;
        pid?: number;
    }>;
    stop(): {
        success: boolean;
        error?: string;
    };
    restart(): Promise<{
        success: boolean;
        error?: string;
        pid?: number;
    }>;
    private wait;
    getStatus(): {
        running: boolean;
        pid?: number;
        uptime?: number;
        startTime?: string;
    };
    private cleanup;
}
export declare const botController: BotController;
//# sourceMappingURL=BotController.d.ts.map