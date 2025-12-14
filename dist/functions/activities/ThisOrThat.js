"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThisOrThat = void 0;
const constants_1 = require("../../constants");
const SmartWait_1 = require("../../util/browser/SmartWait");
const Workers_1 = require("../Workers");
class ThisOrThat extends Workers_1.Workers {
    async doThisOrThat(page) {
        this.bot.log(this.bot.isMobile, 'THIS-OR-THAT', 'Trying to complete ThisOrThat');
        try {
            // IMPROVED: Smart wait replaces fixed 2s timeout with adaptive detection
            const startQuizResult = await (0, SmartWait_1.waitForElementSmart)(page, '#rqStartQuiz', {
                initialTimeoutMs: 1000,
                extendedTimeoutMs: constants_1.DELAYS.THIS_OR_THAT_START,
                state: 'visible',
                logFn: (msg) => this.bot.log(this.bot.isMobile, 'THIS-OR-THAT', msg)
            });
            if (startQuizResult.found) {
                await page.click('#rqStartQuiz');
            }
            else {
                this.bot.log(this.bot.isMobile, 'THIS-OR-THAT', 'ThisOrThat has already been started, trying to finish it');
            }
            await this.bot.utils.wait(constants_1.DELAYS.THIS_OR_THAT_START);
            // Solving
            const quizData = await this.bot.browser.func.getQuizData(page);
            const questionsRemaining = quizData.maxQuestions - (quizData.currentQuestionNumber - 1); // Amount of questions remaining
            for (let question = 0; question < questionsRemaining; question++) {
                // Since there's no solving logic yet, randomly guess to complete
                const buttonId = `#rqAnswerOption${Math.floor(this.bot.utils.randomNumber(0, 1))}`;
                await page.click(buttonId);
                const refreshSuccess = await this.bot.browser.func.waitForQuizRefresh(page);
                if (!refreshSuccess) {
                    await page.close();
                    this.bot.log(this.bot.isMobile, 'QUIZ', 'An error occurred, refresh was unsuccessful', 'error');
                    return;
                }
            }
            this.bot.log(this.bot.isMobile, 'THIS-OR-THAT', 'Completed the ThisOrThat successfully');
        }
        catch (error) {
            await page.close();
            this.bot.log(this.bot.isMobile, 'THIS-OR-THAT', 'An error occurred:' + error, 'error');
        }
    }
}
exports.ThisOrThat = ThisOrThat;
//# sourceMappingURL=ThisOrThat.js.map