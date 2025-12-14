export interface SessionPoints {
    email: string;
    points: number;
    lastUpdated: string;
}
/**
 * Try to load points from session data
 */
export declare function loadPointsFromSessions(email: string): number | undefined;
/**
 * Try to load all points from sessions
 */
export declare function loadAllPointsFromSessions(): Map<string, number>;
/**
 * Try to load points from job state
 */
export declare function loadPointsFromJobState(email: string): number | undefined;
//# sourceMappingURL=SessionLoader.d.ts.map