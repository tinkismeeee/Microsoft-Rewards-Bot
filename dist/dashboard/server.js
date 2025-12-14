"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardServer = void 0;
exports.startDashboardServer = startDashboardServer;
const express_1 = __importDefault(require("express"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const fs_1 = __importDefault(require("fs"));
const http_1 = require("http");
const path_1 = __importDefault(require("path"));
const ws_1 = require("ws");
const Logger_1 = require("../util/notifications/Logger");
const routes_1 = require("./routes");
const state_1 = require("./state");
// Dashboard logging helper
const dashLog = (message, type = 'log') => {
    (0, Logger_1.log)('main', 'DASHBOARD', message, type);
};
const PORT = process.env.DASHBOARD_PORT ? parseInt(process.env.DASHBOARD_PORT) : 3000;
const HOST = process.env.DASHBOARD_HOST || '127.0.0.1';
class DashboardServer {
    constructor() {
        this.clients = new Set();
        this.dashboardLimiter = (0, express_rate_limit_1.default)({
            windowMs: 15 * 60 * 1000, // 15 minutes
            max: 100, // limit each IP to 100 requests per windowMs for dashboard UI
            standardHeaders: true,
            legacyHeaders: false,
        });
        this.apiLimiter = (0, express_rate_limit_1.default)({
            windowMs: 15 * 60 * 1000, // 15 minutes
            max: 300, // reasonable cap for API interactions
            standardHeaders: true,
            legacyHeaders: false,
        });
        this.app = (0, express_1.default)();
        this.server = (0, http_1.createServer)(this.app);
        this.wss = new ws_1.WebSocketServer({ server: this.server });
        this.setupMiddleware();
        this.setupRoutes();
        this.setupWebSocket();
        this.interceptBotLogs();
        this.setupStateListener();
    }
    setupStateListener() {
        // Listen to dashboard state changes and broadcast to all clients
        state_1.dashboardState.addChangeListener((type, data) => {
            this.broadcastUpdate(type, data);
        });
    }
    setupMiddleware() {
        this.app.use(express_1.default.json());
        // Disable caching for all static files
        this.app.use((req, res, next) => {
            res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
            res.set('Pragma', 'no-cache');
            res.set('Expires', '0');
            next();
        });
        this.app.use('/assets', express_1.default.static(path_1.default.join(__dirname, '../../assets'), {
            etag: false,
            maxAge: 0
        }));
        this.app.use(express_1.default.static(path_1.default.join(__dirname, '../../public'), {
            etag: false,
            maxAge: 0
        }));
    }
    setupRoutes() {
        this.app.use('/api', this.apiLimiter, routes_1.apiRouter);
        // Health check
        this.app.get('/health', (_req, res) => {
            res.json({ status: 'ok', uptime: process.uptime() });
        });
        // Serve dashboard UI
        this.app.get('/', this.dashboardLimiter, (_req, res) => {
            const indexPath = path_1.default.join(__dirname, '../../public/index.html');
            // Force no cache on HTML files
            res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
            res.set('Pragma', 'no-cache');
            res.set('Expires', '0');
            if (fs_1.default.existsSync(indexPath)) {
                res.sendFile(indexPath);
            }
            else {
                res.status(200).send(`
          <!DOCTYPE html>
          <html><head><title>Dashboard - API Only Mode</title></head>
          <body style="font-family: sans-serif; padding: 40px; text-align: center;">
            <h1>Dashboard API Active</h1>
            <p>Frontend UI not found. API endpoints are available:</p>
            <ul style="list-style: none; padding: 0;">
              <li><a href="/api/status">GET /api/status</a></li>
              <li><a href="/api/accounts">GET /api/accounts</a></li>
              <li><a href="/api/logs">GET /api/logs</a></li>
              <li><a href="/api/metrics">GET /api/metrics</a></li>
              <li><a href="/health">GET /health</a></li>
            </ul>
          </body></html>
        `);
            }
        });
    }
    setupWebSocket() {
        this.wss.on('connection', (ws) => {
            const tracked = ws;
            tracked.isAlive = true;
            this.clients.add(tracked);
            dashLog('WebSocket client connected');
            tracked.on('pong', () => {
                tracked.isAlive = true;
            });
            tracked.on('close', () => {
                this.clients.delete(tracked);
                dashLog('WebSocket client disconnected');
            });
            tracked.on('error', (error) => {
                dashLog(`WebSocket error: ${error instanceof Error ? error.message : String(error)}`, 'error');
            });
            // Send initial data on connect
            const recentLogs = state_1.dashboardState.getLogs(100);
            const status = state_1.dashboardState.getStatus();
            const accounts = state_1.dashboardState.getAccounts();
            tracked.send(JSON.stringify({
                type: 'init',
                data: {
                    logs: recentLogs,
                    status,
                    accounts
                }
            }));
        });
        // Heartbeat to drop dead connections and keep memory clean
        this.heartbeatInterval = setInterval(() => {
            for (const client of this.clients) {
                const tracked = client;
                if (tracked.isAlive === false) {
                    tracked.terminate();
                    this.clients.delete(tracked);
                    continue;
                }
                tracked.isAlive = false;
                try {
                    tracked.ping();
                }
                catch (error) {
                    dashLog(`WebSocket ping error: ${error instanceof Error ? error.message : String(error)}`, 'error');
                    tracked.terminate();
                    this.clients.delete(tracked);
                }
            }
        }, 30000);
    }
    interceptBotLogs() {
        // Intercept Logger.log calls by wrapping at module level
        // This ensures all log calls go through dashboard state
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const loggerModule = require('../util/notifications/Logger');
        const originalLog = loggerModule.log;
        loggerModule.log = (isMobile, title, message, type = 'log', color) => {
            // Call original log function
            const result = originalLog(isMobile, title, message, type, color);
            // Create log entry for dashboard
            const logEntry = {
                timestamp: new Date().toISOString(),
                level: type,
                platform: isMobile === 'main' ? 'MAIN' : isMobile ? 'MOBILE' : 'DESKTOP',
                title,
                message
            };
            // Add to dashboard state and broadcast
            state_1.dashboardState.addLog(logEntry);
            this.broadcastUpdate('log', { log: logEntry });
            return result;
        };
        dashLog('Bot log interception active');
    }
    broadcastUpdate(type, data) {
        const payload = JSON.stringify({ type, data });
        for (const client of this.clients) {
            if (client.readyState === ws_1.WebSocket.OPEN) {
                try {
                    client.send(payload);
                }
                catch (error) {
                    dashLog(`Error broadcasting update: ${error instanceof Error ? error.message : String(error)}`, 'error');
                }
            }
        }
    }
    start() {
        this.server.listen(PORT, HOST, () => {
            dashLog(`Server running on http://${HOST}:${PORT}`);
            dashLog('WebSocket ready for live logs');
        });
    }
    stop() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = undefined;
        }
        this.wss.close();
        this.server.close();
        dashLog('Server stopped');
    }
}
exports.DashboardServer = DashboardServer;
function startDashboardServer() {
    const server = new DashboardServer();
    server.start();
    return server;
}
//# sourceMappingURL=server.js.map