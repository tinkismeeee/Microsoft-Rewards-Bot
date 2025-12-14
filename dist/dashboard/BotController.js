"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.botController = exports.BotController = void 0;
const Utils_1 = require("../util/core/Utils");
const Logger_1 = require("../util/notifications/Logger");
const state_1 = require("./state");
class BotController {
    constructor() {
        this.botInstance = null;
        this.isStarting = false; // Race condition protection
        process.on('exit', () => this.stop());
    }
    log(message, level = 'log') {
        (0, Logger_1.log)('main', 'BOT-CONTROLLER', message, level);
        state_1.dashboardState.addLog({
            timestamp: new Date().toISOString(),
            level,
            platform: 'MAIN',
            title: 'BOT-CONTROLLER',
            message
        });
    }
    async start() {
        // FIXED: Race condition protection - prevent multiple simultaneous start() calls
        if (this.botInstance) {
            return { success: false, error: 'Bot is already running' };
        }
        if (this.isStarting) {
            return { success: false, error: 'Bot is currently starting, please wait' };
        }
        try {
            this.isStarting = true;
            this.log('🚀 Starting bot...', 'log');
            const { MicrosoftRewardsBot } = await Promise.resolve().then(() => __importStar(require('../index')));
            this.botInstance = new MicrosoftRewardsBot(false);
            this.startTime = new Date();
            state_1.dashboardState.setRunning(true);
            state_1.dashboardState.setBotInstance(this.botInstance);
            // Run bot asynchronously - don't block the API response
            void (async () => {
                try {
                    this.log('✓ Bot initialized, starting execution...', 'log');
                    await this.botInstance.initialize();
                    await this.botInstance.run();
                    this.log('✓ Bot completed successfully', 'log');
                }
                catch (error) {
                    this.log(`Bot error: ${(0, Utils_1.getErrorMessage)(error)}`, 'error');
                }
                finally {
                    this.cleanup();
                }
            })();
            return { success: true, pid: process.pid };
        }
        catch (error) {
            const errorMsg = (0, Utils_1.getErrorMessage)(error);
            this.log(`Failed to start bot: ${errorMsg}`, 'error');
            this.cleanup();
            return { success: false, error: errorMsg };
        }
        finally {
            this.isStarting = false;
        }
    }
    stop() {
        if (!this.botInstance) {
            return { success: false, error: 'Bot is not running' };
        }
        try {
            this.log('🛑 Stopping bot...', 'warn');
            this.log('⚠ Note: Bot will complete current task before stopping', 'warn');
            this.cleanup();
            return { success: true };
        }
        catch (error) {
            const errorMsg = (0, Utils_1.getErrorMessage)(error);
            this.log(`Error stopping bot: ${errorMsg}`, 'error');
            this.cleanup();
            return { success: false, error: errorMsg };
        }
    }
    async restart() {
        this.log('🔄 Restarting bot...', 'log');
        const stopResult = this.stop();
        if (!stopResult.success && stopResult.error !== 'Bot is not running') {
            return { success: false, error: `Failed to stop: ${stopResult.error}` };
        }
        await this.wait(2000);
        return await this.start();
    }
    async wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    getStatus() {
        return {
            running: !!this.botInstance,
            pid: process.pid,
            uptime: this.startTime ? Date.now() - this.startTime.getTime() : undefined,
            startTime: this.startTime?.toISOString()
        };
    }
    cleanup() {
        this.botInstance = null;
        this.startTime = undefined;
        state_1.dashboardState.setRunning(false);
        state_1.dashboardState.setBotInstance(undefined);
    }
}
exports.BotController = BotController;
exports.botController = new BotController();
//# sourceMappingURL=BotController.js.map