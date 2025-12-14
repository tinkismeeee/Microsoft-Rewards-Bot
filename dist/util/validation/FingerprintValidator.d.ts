/**
 * Fingerprint Consistency Validator
 *
 * CRITICAL: Microsoft detects automation by checking for inconsistencies between:
 * - Timezone (browser reported vs. IP geolocation)
 * - Locale (browser language vs. IP country)
 * - Screen resolution (realistic vs. bot patterns)
 * - WebGL renderer (consistency check)
 *
 * This validator warns about potential detection risks BEFORE running automation.
 */
import type { BrowserFingerprintWithHeaders } from 'fingerprint-generator';
import type { Config } from '../../interface/Config';
export interface FingerprintValidationResult {
    valid: boolean;
    warnings: string[];
    criticalIssues: string[];
}
/**
 * Validate fingerprint consistency to minimize detection risk
 * @param fingerprint Browser fingerprint data
 * @param config Bot configuration
 * @returns Validation result with warnings/errors
 */
export declare function validateFingerprintConsistency(fingerprint: BrowserFingerprintWithHeaders, config: Config): FingerprintValidationResult;
/**
 * Log fingerprint validation results
 * @param result Validation result
 * @param email Account email for context
 */
export declare function logFingerprintValidation(result: FingerprintValidationResult, email: string): void;
//# sourceMappingURL=FingerprintValidator.d.ts.map