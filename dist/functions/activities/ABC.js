"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ABC = void 0;
const constants_1 = require("../../constants");
const SmartWait_1 = require("../../util/browser/SmartWait");
const Workers_1 = require("../Workers");
class ABC extends Workers_1.Workers {
    async doABC(page) {
        this.bot.log(this.bot.isMobile, 'ABC', 'Trying to complete poll');
        try {
            let $ = await this.bot.browser.func.loadInCheerio(page);
            let i;
            for (i = 0; i < constants_1.RETRY_LIMITS.ABC_MAX && !$('span.rw_icon').length; i++) {
                // IMPROVED: Smart wait replaces fixed 10s timeout with adaptive 2s+5s detection
                const optionsResult = await (0, SmartWait_1.waitForElementSmart)(page, '.wk_OptionClickClass', {
                    initialTimeoutMs: 2000,
                    extendedTimeoutMs: constants_1.TIMEOUTS.DASHBOARD_WAIT - 2000,
                    state: 'visible',
                    logFn: (msg) => this.bot.log(this.bot.isMobile, 'ABC', msg)
                });
                if (!optionsResult.found) {
                    this.bot.log(this.bot.isMobile, 'ABC', 'Options not found', 'warn');
                    break;
                }
                const answers = $('.wk_OptionClickClass');
                const answer = answers[this.bot.utils.randomNumber(0, 2)]?.attribs['id'];
                // IMPROVED: Smart wait for specific answer
                const answerResult = await (0, SmartWait_1.waitForElementSmart)(page, `#${answer}`, {
                    initialTimeoutMs: 1000,
                    extendedTimeoutMs: constants_1.TIMEOUTS.DASHBOARD_WAIT - 1000,
                    state: 'visible'
                });
                if (!answerResult.found) {
                    this.bot.log(this.bot.isMobile, 'ABC', `Answer ${answer} not found`, 'warn');
                    break;
                }
                await this.bot.utils.wait(constants_1.TIMEOUTS.MEDIUM_LONG);
                await page.click(`#${answer}`); // Click answer
                await this.bot.utils.wait(constants_1.TIMEOUTS.LONG + 1000);
                // IMPROVED: Smart wait for next button
                const buttonResult = await (0, SmartWait_1.waitForElementSmart)(page, 'div.wk_button', {
                    initialTimeoutMs: 2000,
                    extendedTimeoutMs: constants_1.TIMEOUTS.DASHBOARD_WAIT - 2000,
                    state: 'visible'
                });
                if (!buttonResult.found) {
                    this.bot.log(this.bot.isMobile, 'ABC', 'Next button not found', 'warn');
                    break;
                }
                await page.click('div.wk_button'); // Click next question button
                page = await this.bot.browser.utils.getLatestTab(page);
                $ = await this.bot.browser.func.loadInCheerio(page);
                await this.bot.utils.wait(constants_1.TIMEOUTS.MEDIUM);
            }
            await this.bot.utils.wait(constants_1.TIMEOUTS.LONG + 1000);
            await page.close();
            if (i === constants_1.RETRY_LIMITS.ABC_MAX) {
                this.bot.log(this.bot.isMobile, 'ABC', `Failed to solve quiz, exceeded max iterations of ${constants_1.RETRY_LIMITS.ABC_MAX}`, 'warn');
            }
            else {
                this.bot.log(this.bot.isMobile, 'ABC', 'Completed the ABC successfully');
            }
        }
        catch (error) {
            await page.close();
            this.bot.log(this.bot.isMobile, 'ABC', 'An error occurred:' + error, 'error');
        }
    }
}
exports.ABC = ABC;
//# sourceMappingURL=ABC.js.map