import { Config } from '../../interface/Config';
interface DiscordField {
    name: string;
    value: string;
    inline?: boolean;
}
/**
 * Send a clean, structured Discord webhook notification
 */
export declare function ConclusionWebhook(config: Config, title: string, description: string, fields?: DiscordField[], color?: number): Promise<void>;
export {};
//# sourceMappingURL=ConclusionWebhook.d.ts.map