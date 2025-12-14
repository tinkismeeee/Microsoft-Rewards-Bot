"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Poll = void 0;
const constants_1 = require("../../constants");
const SmartWait_1 = require("../../util/browser/SmartWait");
const Workers_1 = require("../Workers");
class Poll extends Workers_1.Workers {
    async doPoll(page) {
        this.bot.log(this.bot.isMobile, 'POLL', 'Trying to complete poll');
        try {
            const buttonId = `#btoption${Math.floor(this.bot.utils.randomNumber(0, 1))}`;
            // IMPROVED: Smart wait replaces fixed 10s timeout with adaptive 2s+5s detection
            const buttonResult = await (0, SmartWait_1.waitForElementSmart)(page, buttonId, {
                initialTimeoutMs: 2000,
                extendedTimeoutMs: constants_1.TIMEOUTS.DASHBOARD_WAIT - 2000,
                state: 'visible',
                logFn: (msg) => this.bot.log(this.bot.isMobile, 'POLL', msg)
            });
            if (!buttonResult.found) {
                this.bot.log(this.bot.isMobile, 'POLL', `Could not find poll button: ${buttonId}`, 'warn');
                await page.close();
                return;
            }
            await this.bot.utils.wait(constants_1.TIMEOUTS.MEDIUM_LONG);
            await page.click(buttonId);
            await this.bot.utils.wait(constants_1.TIMEOUTS.LONG + 1000);
            await page.close();
            this.bot.log(this.bot.isMobile, 'POLL', 'Completed the poll successfully');
        }
        catch (error) {
            await page.close();
            this.bot.log(this.bot.isMobile, 'POLL', 'An error occurred:' + error, 'error');
        }
    }
}
exports.Poll = Poll;
//# sourceMappingURL=Poll.js.map