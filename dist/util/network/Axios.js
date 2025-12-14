"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const http_proxy_agent_1 = require("http-proxy-agent");
const https_proxy_agent_1 = require("https-proxy-agent");
const socks_proxy_agent_1 = require("socks-proxy-agent");
class AxiosClient {
    constructor(account) {
        this.account = account;
        this.instance = axios_1.default.create();
        // If a proxy configuration is provided, set up the agent
        if (this.account.url && this.account.proxyAxios) {
            const agent = this.getAgentForProxy(this.account);
            this.instance.defaults.httpAgent = agent;
            this.instance.defaults.httpsAgent = agent;
        }
    }
    getAgentForProxy(proxyConfig) {
        const { proxyUrl, protocol } = this.buildProxyUrl(proxyConfig);
        const normalized = protocol.replace(/:$/, '').toLowerCase();
        switch (normalized) {
            case 'http':
                return new http_proxy_agent_1.HttpProxyAgent(proxyUrl);
            case 'https':
                return new https_proxy_agent_1.HttpsProxyAgent(proxyUrl);
            case 'socks':
            case 'socks4':
            case 'socks5':
                return new socks_proxy_agent_1.SocksProxyAgent(proxyUrl);
            default:
                throw new Error(`Unsupported proxy protocol in "${proxyConfig.url}". Supported: http://, https://, socks://, socks4://, socks5://`);
        }
    }
    buildProxyUrl(proxyConfig) {
        const { url, port, username, password } = proxyConfig;
        if (!url) {
            throw new Error('Proxy URL is required when proxyAxios is enabled.');
        }
        const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url);
        const candidate = hasScheme ? url : `http://${url}`;
        let parsedUrl;
        try {
            parsedUrl = new URL(candidate);
        }
        catch (err) {
            throw new Error(`Invalid proxy URL "${url}": ${err.message}`);
        }
        const protocol = parsedUrl.protocol.replace(/:$/, '');
        const allowed = new Set(['http', 'https', 'socks', 'socks4', 'socks5']);
        if (!allowed.has(protocol)) {
            throw new Error(`Unsupported proxy protocol in "${url}". Supported: http://, https://, socks://, socks4://, socks5://`);
        }
        if (!parsedUrl.port) {
            if (port) {
                parsedUrl.port = String(port);
            }
            else {
                throw new Error(`Proxy port missing for "${url}". Provide a port value.`);
            }
        }
        if (username) {
            parsedUrl.username = encodeURIComponent(username);
        }
        if (password) {
            parsedUrl.password = encodeURIComponent(password);
        }
        return { proxyUrl: parsedUrl.toString(), protocol: parsedUrl.protocol };
    }
    // Generic method to make any Axios request with retry logic
    async request(config, bypassProxy = false) {
        if (bypassProxy) {
            const bypassInstance = axios_1.default.create();
            return bypassInstance.request(config);
        }
        // FIXED: Initialize lastError to prevent throwing undefined
        let lastError = new Error('Request failed with unknown error');
        const maxAttempts = 2;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return await this.instance.request(config);
            }
            catch (err) {
                lastError = err;
                // Handle HTTP 407 Proxy Authentication Required
                if (this.isProxyAuthError(err)) {
                    const msg = err instanceof Error ? err.message : String(err);
                    throw new Error(`Proxy authentication failed. Direct fallback disabled to avoid IP leakage. Details: ${msg}`);
                }
                // Handle retryable network errors
                if (this.isRetryableError(err)) {
                    if (attempt < maxAttempts) {
                        // Exponential backoff: 1s, 2s, 4s, etc.
                        const delayMs = 1000 * Math.pow(2, attempt - 1);
                        await this.sleep(delayMs);
                        continue;
                    }
                }
                // Non-retryable error
                throw err;
            }
        }
        throw lastError;
    }
    /**
     * Check if error is HTTP 407 Proxy Authentication Required
     */
    isProxyAuthError(err) {
        const axiosErr = err;
        return axiosErr?.response?.status === 407;
    }
    /**
     * Check if error is retryable (network/proxy issues)
     */
    isRetryableError(err) {
        const e = err;
        if (!e)
            return false;
        const code = e.code || e.cause?.code;
        const isNetworkError = code === 'ECONNREFUSED' ||
            code === 'ETIMEDOUT' ||
            code === 'ECONNRESET' ||
            code === 'ENOTFOUND' ||
            code === 'EPIPE';
        const msg = String(e.message || '');
        const isProxyIssue = /proxy|tunnel|socks|agent/i.test(msg);
        return isNetworkError || isProxyIssue;
    }
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.default = AxiosClient;
//# sourceMappingURL=Axios.js.map