"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchOnBing = void 0;
const fs = __importStar(require("fs"));
const path_1 = __importDefault(require("path"));
const constants_1 = require("../../constants");
const HumanTyping_1 = require("../../util/browser/HumanTyping");
const Workers_1 = require("../Workers");
class SearchOnBing extends Workers_1.Workers {
    async doSearchOnBing(page, activity) {
        this.bot.log(this.bot.isMobile, 'SEARCH-ON-BING', 'Trying to complete SearchOnBing');
        try {
            await this.bot.utils.wait(constants_1.DELAYS.SEARCH_ON_BING_WAIT);
            await this.bot.browser.utils.tryDismissAllMessages(page);
            const query = await this.getSearchQuery(activity.title);
            const searchBar = '#sb_form_q';
            const box = page.locator(searchBar);
            await box.waitFor({ state: 'attached', timeout: constants_1.DELAYS.SEARCH_BAR_TIMEOUT });
            await this.bot.browser.utils.tryDismissAllMessages(page);
            await this.bot.utils.wait(constants_1.DELAYS.SEARCH_ON_BING_FOCUS);
            try {
                await box.focus({ timeout: constants_1.DELAYS.THIS_OR_THAT_START }).catch(() => { });
                await this.bot.utils.wait(constants_1.DELAYS.SEARCH_ON_BING_FOCUS);
                // FIXED: Use HumanTyping instead of .fill() to avoid bot detection
                await HumanTyping_1.HumanTyping.type(box, query, 1.5); // Fast typing (familiar search action)
                await page.keyboard.press('Enter');
            }
            catch {
                const url = `https://www.bing.com/search?q=${encodeURIComponent(query)}`;
                await page.goto(url);
            }
            await this.bot.utils.wait(constants_1.DELAYS.SEARCH_ON_BING_COMPLETE);
            await page.close();
            this.bot.log(this.bot.isMobile, 'SEARCH-ON-BING', 'Completed the SearchOnBing successfully');
        }
        catch (error) {
            await page.close();
            this.bot.log(this.bot.isMobile, 'SEARCH-ON-BING', 'An error occurred:' + error, 'error');
        }
    }
    async getSearchQuery(title) {
        let queries = [];
        try {
            if (this.bot.config.searchOnBingLocalQueries) {
                const data = fs.readFileSync(path_1.default.join(__dirname, '../queries.json'), 'utf8');
                queries = JSON.parse(data);
            }
            else {
                // Fetch from the repo directly so the user doesn't need to redownload the script for the new activities
                const response = await this.bot.axios.request({
                    method: 'GET',
                    url: 'https://raw.githubusercontent.com/LightZirconite/Microsoft-Rewards-Bot/refs/heads/main/src/functions/queries.json'
                });
                queries = response.data;
            }
            const answers = queries.find(x => this.normalizeString(x.title) === this.normalizeString(title));
            const answer = answers ? this.bot.utils.shuffleArray(answers?.queries)[0] : title;
            this.bot.log(this.bot.isMobile, 'SEARCH-ON-BING-QUERY', `Fetched answer: ${answer} | question: ${title}`);
            return answer;
        }
        catch (error) {
            this.bot.log(this.bot.isMobile, 'SEARCH-ON-BING-QUERY', 'An error occurred:' + error, 'error');
            return title;
        }
    }
    normalizeString(string) {
        return string.normalize('NFD').trim().toLowerCase().replace(/[^\x20-\x7E]/g, '').replace(/[?!]/g, '');
    }
}
exports.SearchOnBing = SearchOnBing;
//# sourceMappingURL=SearchOnBing.js.map