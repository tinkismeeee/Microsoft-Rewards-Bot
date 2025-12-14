export declare class DashboardServer {
    private app;
    private server;
    private wss;
    private clients;
    private heartbeatInterval?;
    private dashboardLimiter;
    private apiLimiter;
    constructor();
    private setupStateListener;
    private setupMiddleware;
    private setupRoutes;
    private setupWebSocket;
    private interceptBotLogs;
    broadcastUpdate(type: string, data: unknown): void;
    start(): void;
    stop(): void;
}
export declare function startDashboardServer(): DashboardServer;
//# sourceMappingURL=server.d.ts.map