import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { AccountProxy } from '../../interface/Account';
declare class AxiosClient {
    private instance;
    private account;
    constructor(account: AccountProxy);
    private getAgentForProxy;
    private buildProxyUrl;
    request(config: AxiosRequestConfig, bypassProxy?: boolean): Promise<AxiosResponse>;
    /**
     * Check if error is HTTP 407 Proxy Authentication Required
     */
    private isProxyAuthError;
    /**
     * Check if error is retryable (network/proxy issues)
     */
    private isRetryableError;
    private sleep;
}
export default AxiosClient;
//# sourceMappingURL=Axios.d.ts.map