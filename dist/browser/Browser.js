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
const fingerprint_generator_1 = require("fingerprint-generator");
const fingerprint_injector_1 = require("fingerprint-injector");
// THAY ĐỔI 1: Import chromium từ patchright thay vì playwright
const patchright_1 = require("patchright");
const UserAgent_1 = require("../util/browser/UserAgent");
const Load_1 = require("../util/state/Load");
const FingerprintValidator_1 = require("../util/validation/FingerprintValidator");
class Browser {
    constructor(bot) {
        this.bot = bot;
    }
    async createBrowser(proxy, email) {
        // Auto-install logic (Optional: giữ lại để debug nếu cần, nhưng patchright thường tự quản lý binary)
        if (process.env.AUTO_INSTALL_BROWSERS === '1') {
            try {
                const { execSync } = await Promise.resolve().then(() => __importStar(require('child_process')));
                this.bot.log(this.bot.isMobile, 'BROWSER', 'Checking/Installing Chromium...', 'log');
                // Patchright dùng chromium riêng, nhưng lệnh này thường vẫn hữu ích để cài deps hệ thống
                execSync('npx patchright install chromium', { stdio: 'ignore', timeout: 120000 });
            }
            catch (e) {
                // Ignore errors here as binaries might already exist
            }
        }
        let browser;
        try {
            const envForceHeadless = process.env.FORCE_HEADLESS === '1';
            const headless = envForceHeadless ? true : (this.bot.config.browser?.headless ?? false);
            const engineName = 'chromium (patchright)';
            this.bot.log(this.bot.isMobile, 'BROWSER', `Launching ${engineName} (headless=${headless})`);
            const proxyConfig = this.buildPlaywrightProxy(proxy);
            const isLinux = process.platform === 'linux';
            // THAY ĐỔI 2: Cấu hình Args tối ưu cho Patchright (Anti-detect Hard)
            const args = [
                '--no-sandbox',
                '--mute-audio',
                '--disable-setuid-sandbox',
                '--ignore-certificate-errors',
                '--ignore-certificate-errors-spki-list',
                '--ignore-ssl-errors',
                '--no-first-run',
                '--no-default-browser-check',
                '--disable-user-media-security=true',
                // ANTI-DETECTION: Các cờ quan trọng nhất để ẩn automation
                '--disable-blink-features=Attestation',
                '--disable-features=WebAuthentication,PasswordManagerOnboarding,PasswordManager,EnablePasswordsAccountStorage,Passkeys',
                '--disable-save-password-bubble',
                '--disable-infobars',
                '--disable-breakpad',
                '--start-maximized',
                '--disable-background-timer-throttling',
                '--disable-renderer-backgrounding'
            ];
            // Linux stability fixes
            const linuxStabilityArgs = isLinux ? [
                '--disable-dev-shm-usage',
                '--disable-software-rasterizer',
                '--disable-http-cache',
                '--disk-cache-size=1'
            ] : [];
            // THAY ĐỔI 3: Khởi chạy bằng chromium của patchright
            browser = await patchright_1.chromium.launch({
                headless,
                ...(proxyConfig && { proxy: proxyConfig }),
                args: [...args, ...linuxStabilityArgs],
                timeout: isLinux ? 90000 : 60000
            });
        }
        catch (e) {
            const msg = (e instanceof Error ? e.message : String(e));
            this.bot.log(this.bot.isMobile, 'BROWSER', 'Failed to launch patchright browser: ' + msg, 'error');
            throw e;
        }
        const legacyFp = this.bot.config.saveFingerprint;
        const nestedFp = this.bot.config.fingerprinting?.saveFingerprint;
        const saveFingerprint = legacyFp || nestedFp || { mobile: false, desktop: false };
        const sessionData = await (0, Load_1.loadSessionData)(this.bot.config.sessionPath, email, this.bot.isMobile, saveFingerprint);
        const fingerprint = sessionData.fingerprint ? sessionData.fingerprint : await this.generateFingerprint();
        // Validate fingerprint consistency
        const validationResult = (0, FingerprintValidator_1.validateFingerprintConsistency)(fingerprint, this.bot.config);
        (0, FingerprintValidator_1.logFingerprintValidation)(validationResult, email);
        if (!validationResult.valid && this.bot.config.riskManagement?.stopOnCritical) {
            throw new Error(`Fingerprint validation failed for ${email}: ${validationResult.criticalIssues.join(', ')}`);
        }
        // Inject fingerprint vào context
        const context = await (0, fingerprint_injector_1.newInjectedContext)(browser, { fingerprint: fingerprint });
        const globalTimeout = this.bot.config.browser?.globalTimeout ?? 30000;
        context.setDefaultTimeout(typeof globalTimeout === 'number' ? globalTimeout : this.bot.utils.stringToMs(globalTimeout));
        try {
            context.on('page', async (page) => {
                try {
                    // Thiết lập Viewport ngẫu nhiên
                    const viewport = this.bot.isMobile
                        ? {
                            width: 360 + Math.floor(Math.random() * 60),
                            height: 640 + Math.floor(Math.random() * 256)
                        }
                        : {
                            width: 1280 + Math.floor(Math.random() * 640),
                            height: 720 + Math.floor(Math.random() * 360)
                        };
                    await page.setViewportSize(viewport);
                    // ANTI-DETECTION SCRIPTS (Giữ lại logic gốc vì nó bổ trợ tốt cho patchright)
                    await page.addInitScript(() => {
                        // 1. Remove automation indicators
                        try {
                            Object.defineProperty(navigator, 'webdriver', { get: () => undefined, configurable: true });
                        }
                        catch { }
                        // 2. Add noise to Canvas
                        try {
                            const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
                            const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData;
                            const noise = Math.random() * 0.0001;
                            HTMLCanvasElement.prototype.toDataURL = function (...args) {
                                const context = this.getContext('2d');
                                if (context) {
                                    const imageData = context.getImageData(0, 0, this.width, this.height);
                                    for (let i = 0; i < imageData.data.length; i += 4) {
                                        imageData.data[i] = imageData.data[i] + noise;
                                        imageData.data[i + 1] = imageData.data[i + 1] + noise;
                                        imageData.data[i + 2] = imageData.data[i + 2] + noise;
                                    }
                                    context.putImageData(imageData, 0, 0);
                                }
                                return originalToDataURL.apply(this, args);
                            };
                        }
                        catch { }
                        // 3. WebGL Parameter Masking
                        try {
                            const getParameter = WebGLRenderingContext.prototype.getParameter;
                            WebGLRenderingContext.prototype.getParameter = function (parameter) {
                                if (parameter === 37445)
                                    return 'Intel Inc.';
                                if (parameter === 37446)
                                    return 'Intel Iris OpenGL Engine';
                                return getParameter.apply(this, [parameter]);
                            };
                        }
                        catch { }
                    });
                }
                catch (e) {
                    // Log warning but don't crash
                }
            });
        }
        catch (e) {
            // Log warning
        }
        await context.addCookies(sessionData.cookies);
        if (saveFingerprint.mobile || saveFingerprint.desktop) {
            await (0, Load_1.saveFingerprintData)(this.bot.config.sessionPath, email, this.bot.isMobile, fingerprint);
        }
        this.bot.log(this.bot.isMobile, 'BROWSER', `Browser ready with UA: "${fingerprint.fingerprint.navigator.userAgent}"`);
        return context;
    }
    buildPlaywrightProxy(proxy) {
        const { url, port, username, password } = proxy;
        if (!url)
            return undefined;
        const trimmed = url.trim();
        const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
        const candidate = hasScheme ? trimmed : `http://${trimmed}`;
        let parsed;
        try {
            parsed = new URL(candidate);
        }
        catch (err) {
            this.bot.log(this.bot.isMobile, 'BROWSER', `Invalid proxy URL "${url}": ${err instanceof Error ? err.message : String(err)}`, 'error');
            return undefined;
        }
        if (!parsed.port) {
            if (port) {
                parsed.port = String(port);
            }
            else {
                this.bot.log(this.bot.isMobile, 'BROWSER', `Proxy port missing for "${url}"`, 'error');
                return undefined;
            }
        }
        const server = `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}`;
        const auth = {};
        if (username)
            auth.username = username;
        if (password)
            auth.password = password;
        return { server, ...auth };
    }
    async generateFingerprint() {
        const fingerPrintData = new fingerprint_generator_1.FingerprintGenerator().getFingerprint();
        const updatedFingerPrintData = await (0, UserAgent_1.updateFingerprintUserAgent)(fingerPrintData, this.bot.isMobile);
        return updatedFingerPrintData;
    }
}
exports.default = Browser;
//# sourceMappingURL=Browser.js.map