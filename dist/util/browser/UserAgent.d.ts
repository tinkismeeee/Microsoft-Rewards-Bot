import { BrowserFingerprintWithHeaders } from 'fingerprint-generator';
interface UserAgentMetadata {
    mobile: boolean;
    isMobile: boolean;
    platform: string;
    fullVersionList: Array<{
        brand: string;
        version: string;
    }>;
    brands: Array<{
        brand: string;
        version: string;
    }>;
    platformVersion: string;
    architecture: string;
    bitness: string;
    model: string;
    uaFullVersion: string;
}
interface UserAgentResult {
    userAgent: string;
    userAgentMetadata: UserAgentMetadata;
}
type EdgeVersionResult = {
    android?: string;
    windows?: string;
};
export declare function getUserAgent(isMobile: boolean): Promise<UserAgentResult>;
export declare function getChromeVersion(isMobile: boolean): Promise<string>;
export declare function getEdgeVersions(isMobile: boolean): Promise<EdgeVersionResult>;
export declare function getSystemComponents(mobile: boolean): string;
interface AppComponents {
    not_a_brand_version: string;
    not_a_brand_major_version: string;
    edge_version: string;
    edge_major_version: string;
    chrome_version: string;
    chrome_major_version: string;
    chrome_reduced_version: string;
}
export declare function getAppComponents(isMobile: boolean): Promise<AppComponents>;
export declare function updateFingerprintUserAgent(fingerprint: BrowserFingerprintWithHeaders, isMobile: boolean): Promise<BrowserFingerprintWithHeaders>;
export {};
//# sourceMappingURL=UserAgent.d.ts.map