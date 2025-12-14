import { FingerprintGenerator } from 'fingerprint-generator'
import { newInjectedContext } from 'fingerprint-injector'
// THAY ĐỔI 1: Import chromium từ patchright thay vì playwright
import { chromium, BrowserContext, Browser as PatchrightBrowser } from 'patchright'

import { MicrosoftRewardsBot } from '../index'
import { AccountProxy } from '../interface/Account'
import { updateFingerprintUserAgent } from '../util/browser/UserAgent'
import { loadSessionData, saveFingerprintData } from '../util/state/Load'
import { logFingerprintValidation, validateFingerprintConsistency } from '../util/validation/FingerprintValidator'

class Browser {
    private bot: MicrosoftRewardsBot

    constructor(bot: MicrosoftRewardsBot) {
        this.bot = bot
    }

    async createBrowser(proxy: AccountProxy, email: string): Promise<BrowserContext> {
        // Auto-install logic (Optional: giữ lại để debug nếu cần, nhưng patchright thường tự quản lý binary)
        if (process.env.AUTO_INSTALL_BROWSERS === '1') {
            try {
                const { execSync } = await import('child_process')
                this.bot.log(this.bot.isMobile, 'BROWSER', 'Checking/Installing Chromium...', 'log')
                // Patchright dùng chromium riêng, nhưng lệnh này thường vẫn hữu ích để cài deps hệ thống
                execSync('npx patchright install chromium', { stdio: 'ignore', timeout: 120000 })
            } catch (e) {
                // Ignore errors here as binaries might already exist
            }
        }

        let browser: PatchrightBrowser
        try {
            const envForceHeadless = process.env.FORCE_HEADLESS === '1'
            const headless = envForceHeadless ? true : (this.bot.config.browser?.headless ?? false)

            const engineName = 'chromium (patchright)'
            this.bot.log(this.bot.isMobile, 'BROWSER', `Launching ${engineName} (headless=${headless})`)
            const proxyConfig = this.buildPlaywrightProxy(proxy)

            const isLinux = process.platform === 'linux'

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
            ]

            // Linux stability fixes
            const linuxStabilityArgs = isLinux ? [
                '--disable-dev-shm-usage',
                '--disable-software-rasterizer',
                '--disable-http-cache',
                '--disk-cache-size=1'
            ] : []

            // THAY ĐỔI 3: Khởi chạy bằng chromium của patchright
            browser = await chromium.launch({
                headless,
                ...(proxyConfig && { proxy: proxyConfig }),
                args: [...args, ...linuxStabilityArgs],
                timeout: isLinux ? 90000 : 60000
            })
        } catch (e: unknown) {
            const msg = (e instanceof Error ? e.message : String(e))
            this.bot.log(this.bot.isMobile, 'BROWSER', 'Failed to launch patchright browser: ' + msg, 'error')
            throw e
        }

        const legacyFp = (this.bot.config as { saveFingerprint?: { mobile: boolean; desktop: boolean } }).saveFingerprint
        const nestedFp = (this.bot.config.fingerprinting as { saveFingerprint?: { mobile: boolean; desktop: boolean } } | undefined)?.saveFingerprint
        const saveFingerprint = legacyFp || nestedFp || { mobile: false, desktop: false }

        const sessionData = await loadSessionData(this.bot.config.sessionPath, email, this.bot.isMobile, saveFingerprint)
        const fingerprint = sessionData.fingerprint ? sessionData.fingerprint : await this.generateFingerprint()

        // Validate fingerprint consistency
        const validationResult = validateFingerprintConsistency(fingerprint, this.bot.config)
        logFingerprintValidation(validationResult, email)

        if (!validationResult.valid && this.bot.config.riskManagement?.stopOnCritical) {
            throw new Error(`Fingerprint validation failed for ${email}: ${validationResult.criticalIssues.join(', ')}`)
        }

        // Inject fingerprint vào context
        const context = await newInjectedContext(browser, { fingerprint: fingerprint })

        const globalTimeout = this.bot.config.browser?.globalTimeout ?? 30000
        context.setDefaultTimeout(typeof globalTimeout === 'number' ? globalTimeout : this.bot.utils.stringToMs(globalTimeout))

        try {
            context.on('page', async (page : any) => {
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
                        }

                    await page.setViewportSize(viewport)

                    // ANTI-DETECTION SCRIPTS (Giữ lại logic gốc vì nó bổ trợ tốt cho patchright)
                    await page.addInitScript(() => {
                        // 1. Remove automation indicators
                        try {
                            Object.defineProperty(navigator, 'webdriver', { get: () => undefined, configurable: true })
                        } catch { }

                        // 2. Add noise to Canvas
                        try {
                            const originalToDataURL = HTMLCanvasElement.prototype.toDataURL
                            const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData
                            const noise = Math.random() * 0.0001

                            HTMLCanvasElement.prototype.toDataURL = function (...args) {
                                const context = this.getContext('2d')
                                if (context) {
                                    const imageData = context.getImageData(0, 0, this.width, this.height)
                                    for (let i = 0; i < imageData.data.length; i += 4) {
                                        imageData.data[i] = imageData.data[i]! + noise
                                        imageData.data[i + 1] = imageData.data[i + 1]! + noise
                                        imageData.data[i + 2] = imageData.data[i + 2]! + noise
                                    }
                                    context.putImageData(imageData, 0, 0)
                                }
                                return originalToDataURL.apply(this, args)
                            }
                        } catch { }

                        // 3. WebGL Parameter Masking
                        try {
                            const getParameter = WebGLRenderingContext.prototype.getParameter
                            WebGLRenderingContext.prototype.getParameter = function (parameter) {
                                if (parameter === 37445) return 'Intel Inc.'
                                if (parameter === 37446) return 'Intel Iris OpenGL Engine'
                                return getParameter.apply(this, [parameter])
                            }
                        } catch { }
                    })
                } catch (e) {
                    // Log warning but don't crash
                }
            })
        } catch (e) {
            // Log warning
        }

        await context.addCookies(sessionData.cookies)

        if (saveFingerprint.mobile || saveFingerprint.desktop) {
            await saveFingerprintData(this.bot.config.sessionPath, email, this.bot.isMobile, fingerprint)
        }

        this.bot.log(this.bot.isMobile, 'BROWSER', `Browser ready with UA: "${fingerprint.fingerprint.navigator.userAgent}"`)

        return context
    }

    private buildPlaywrightProxy(proxy: AccountProxy): { server: string; username?: string; password?: string } | undefined {
        const { url, port, username, password } = proxy
        if (!url) return undefined

        const trimmed = url.trim()
        const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
        const candidate = hasScheme ? trimmed : `http://${trimmed}`

        let parsed: URL
        try {
            parsed = new URL(candidate)
        } catch (err) {
            this.bot.log(this.bot.isMobile, 'BROWSER', `Invalid proxy URL "${url}": ${err instanceof Error ? err.message : String(err)}`, 'error')
            return undefined
        }

        if (!parsed.port) {
            if (port) {
                parsed.port = String(port)
            } else {
                this.bot.log(this.bot.isMobile, 'BROWSER', `Proxy port missing for "${url}"`, 'error')
                return undefined
            }
        }

        const server = `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}`

        const auth: { username?: string; password?: string } = {}
        if (username) auth.username = username
        if (password) auth.password = password

        return { server, ...auth }
    }

    async generateFingerprint() {
        const fingerPrintData = new FingerprintGenerator().getFingerprint()
        const updatedFingerPrintData = await updateFingerprintUserAgent(fingerPrintData, this.bot.isMobile)
        return updatedFingerPrintData
    }
}

export default Browser