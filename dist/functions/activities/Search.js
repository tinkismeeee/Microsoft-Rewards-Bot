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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Search = void 0;
const os_1 = require("os");
const Workers_1 = require("../Workers");
const HumanTyping_1 = require("../../util/browser/HumanTyping");
const SmartWait_1 = require("../../util/browser/SmartWait");
// Search stagnation thresholds (magic numbers extracted as constants)
const MOBILE_STAGNATION_LIMIT = 5; // Mobile searches: abort after 5 queries without points
const DESKTOP_STAGNATION_LIMIT = 10; // Desktop searches: abort after 10 queries without points
class Search extends Workers_1.Workers {
    constructor() {
        super(...arguments);
        this.bingHome = 'https://bing.com';
        this.searchPageURL = '';
    }
    async doSearch(page, data) {
        this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Starting Bing searches');
        // IMPROVED: Add error handling for getLatestTab to prevent early flow failure
        try {
            page = await this.bot.browser.utils.getLatestTab(page);
        }
        catch (error) {
            const errorMsg = error instanceof Error ? error.message : String(error);
            this.bot.log(this.bot.isMobile, 'SEARCH-BING', `Failed to get latest tab: ${errorMsg}`, 'error');
            throw new Error(`Cannot start search - tab retrieval failed: ${errorMsg}`);
        }
        let searchCounters = await this.bot.browser.func.getSearchPoints();
        let missingPoints = this.calculatePoints(searchCounters);
        if (missingPoints === 0) {
            this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Bing searches have already been completed');
            return;
        }
        // Generate search queries (primary: Google Trends)
        const geo = this.bot.config.searchSettings.useGeoLocaleQueries ? data.userProfile.attributes.country : 'US';
        let googleSearchQueries = await this.getGoogleTrends(geo);
        // Fallback: if trends failed or insufficient, sample from local queries file
        if (!googleSearchQueries.length || googleSearchQueries.length < 10) {
            this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Primary trends source insufficient, falling back to local queries.json', 'warn');
            try {
                const local = await Promise.resolve().then(() => __importStar(require('../queries.json')));
                // Flatten & sample
                const sampleSize = Math.max(5, Math.min(this.bot.config.searchSettings.localFallbackCount || 25, local.default.length));
                const sampled = this.bot.utils.shuffleArray(local.default).slice(0, sampleSize);
                googleSearchQueries = sampled.map((x) => ({ topic: x.queries[0] || x.title, related: x.queries.slice(1) }));
            }
            catch (e) {
                this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Failed loading local queries fallback: ' + (e instanceof Error ? e.message : e), 'error');
            }
        }
        if (this.bot.config.queryDiversity?.enabled && this.bot.queryEngine) {
            try {
                const targetCount = Math.max(20, missingPoints * 2);
                const extraTerms = await this.bot.queryEngine.fetchQueries(targetCount);
                if (extraTerms.length) {
                    this.bot.log(this.bot.isMobile, 'SEARCH-BING', `Query diversity enabled — adding ${extraTerms.length} mixed-source terms`);
                    googleSearchQueries.push(...extraTerms.map(term => ({ topic: term, related: [] })));
                }
            }
            catch (err) {
                this.bot.log(this.bot.isMobile, 'SEARCH-BING', `Query diversity error: ${err instanceof Error ? err.message : err}`, 'warn');
            }
        }
        googleSearchQueries = this.bot.utils.shuffleArray(googleSearchQueries);
        // Combined deduplication: exact + semantic in single pass for performance
        if (this.bot.config.searchSettings.semanticDedup !== false) {
            const threshold = this.bot.config.searchSettings.semanticDedupThreshold ?? 0.65;
            const validThreshold = Math.max(0, Math.min(1, threshold)); // clamp [0,1]
            const originalCount = googleSearchQueries.length;
            googleSearchQueries = this.combinedDeduplication(googleSearchQueries, validThreshold);
            const filtered = originalCount - googleSearchQueries.length;
            if (filtered > 0) {
                this.bot.log(this.bot.isMobile, 'SEARCH-DEDUP', `Query dedup: removed ${filtered} duplicates (${originalCount} → ${googleSearchQueries.length})`);
            }
        }
        else {
            // Fallback: exact dedup only if semantic disabled
            const seen = new Set();
            googleSearchQueries = googleSearchQueries.filter(q => {
                if (seen.has(q.topic.toLowerCase()))
                    return false;
                seen.add(q.topic.toLowerCase());
                return true;
            });
        }
        // Go to bing
        await page.goto(this.searchPageURL ? this.searchPageURL : this.bingHome);
        await this.bot.utils.wait(2000);
        await this.bot.browser.utils.tryDismissAllMessages(page);
        let stagnation = 0; // consecutive searches without point progress
        const queries = [];
        // Mobile search doesn't seem to like related queries?
        googleSearchQueries.forEach(x => { this.bot.isMobile ? queries.push(x.topic) : queries.push(x.topic, ...x.related); });
        // Loop over Google search queries
        for (let i = 0; i < queries.length; i++) {
            const query = queries[i];
            this.bot.log(this.bot.isMobile, 'SEARCH-BING', `${missingPoints} Points Remaining | Query: ${query}`);
            searchCounters = await this.bingSearch(page, query);
            const newMissingPoints = this.calculatePoints(searchCounters);
            // If the new point amount is the same as before
            if (newMissingPoints === missingPoints) {
                stagnation++;
            }
            else {
                stagnation = 0;
            }
            missingPoints = newMissingPoints;
            if (missingPoints === 0)
                break;
            // Only for mobile searches - abort early if User-Agent is likely incorrect
            if (stagnation > MOBILE_STAGNATION_LIMIT && this.bot.isMobile) {
                this.bot.log(this.bot.isMobile, 'SEARCH-BING', `Search didn't gain points for ${MOBILE_STAGNATION_LIMIT} iterations, likely bad User-Agent`, 'warn');
                break;
            }
            // If we didn't gain points for many iterations, assume it's stuck
            if (stagnation > DESKTOP_STAGNATION_LIMIT) {
                this.bot.log(this.bot.isMobile, 'SEARCH-BING', `Search didn't gain points for ${DESKTOP_STAGNATION_LIMIT} iterations, aborting searches`, 'warn');
                stagnation = 0; // allow fallback loop below
                break;
            }
        }
        // Only for mobile searches
        if (missingPoints > 0 && this.bot.isMobile) {
            return;
        }
        // If we still got remaining search queries, generate extra ones
        if (missingPoints > 0) {
            this.bot.log(this.bot.isMobile, 'SEARCH-BING', `Search completed but we're missing ${missingPoints} points, generating extra searches`);
            let i = 0;
            let fallbackRounds = 0;
            const extraRetries = this.bot.config.searchSettings.extraFallbackRetries || 1;
            while (missingPoints > 0 && fallbackRounds <= extraRetries) {
                const query = googleSearchQueries[i++];
                if (!query)
                    break;
                // Get related search terms to the Google search queries
                const relatedTerms = await this.getRelatedTerms(query?.topic);
                if (relatedTerms.length > 3) {
                    // Filter related terms with semantic dedup to avoid Bing-provided duplicates
                    const filteredRelated = this.bot.config.searchSettings.semanticDedup !== false
                        ? this.semanticDedupStrings(relatedTerms, this.bot.config.searchSettings.semanticDedupThreshold ?? 0.65)
                        : relatedTerms;
                    // Search for the first 2 related terms
                    for (const term of filteredRelated.slice(1, 3)) {
                        this.bot.log(this.bot.isMobile, 'SEARCH-BING-EXTRA', `${missingPoints} Points Remaining | Query: ${term}`);
                        searchCounters = await this.bingSearch(page, term);
                        const newMissingPoints = this.calculatePoints(searchCounters);
                        // If the new point amount is the same as before
                        if (newMissingPoints === missingPoints) {
                            stagnation++;
                        }
                        else {
                            stagnation = 0;
                        }
                        missingPoints = newMissingPoints;
                        // If we satisfied the searches
                        if (missingPoints === 0) {
                            break;
                        }
                        // Try 5 more times, then we tried a total of 15 times, fair to say it's stuck
                        if (stagnation > 5) {
                            this.bot.log(this.bot.isMobile, 'SEARCH-BING-EXTRA', 'Search didn\'t gain point for 5 iterations aborting searches', 'warn');
                            return;
                        }
                    }
                    fallbackRounds++;
                }
            }
        }
        this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Completed searches');
    }
    async bingSearch(searchPage, query) {
        const platformControlKey = (0, os_1.platform)() === 'darwin' ? 'Meta' : 'Control';
        // Try a max of 5 times
        for (let i = 0; i < 5; i++) {
            try {
                // This page had already been set to the Bing.com page or the previous search listing, we just need to select it
                searchPage = await this.bot.browser.utils.getLatestTab(searchPage);
                // Go to top of the page
                await searchPage.evaluate(() => {
                    window.scrollTo(0, 0);
                });
                await this.bot.utils.wait(500);
                const searchBar = '#sb_form_q';
                // Prefer attached over visible to avoid strict visibility waits when overlays exist
                const box = searchPage.locator(searchBar);
                await box.waitFor({ state: 'attached', timeout: 15000 });
                // Try dismissing overlays before interacting
                await this.bot.browser.utils.tryDismissAllMessages(searchPage);
                await this.bot.utils.wait(200);
                await this.bot.browser.utils.humanizePage(searchPage);
                let navigatedDirectly = false;
                try {
                    // FIXED: Use HumanTyping instead of .fill() to avoid bot detection
                    await box.focus({ timeout: 2000 }).catch(() => { });
                    await this.bot.utils.wait(200);
                    // Clear field using keyboard (natural)
                    await searchPage.keyboard.down(platformControlKey);
                    await searchPage.keyboard.press('A');
                    await searchPage.keyboard.press('Backspace');
                    await searchPage.keyboard.up(platformControlKey);
                    // FIXED: Use HumanTyping for natural search query entry
                    await HumanTyping_1.HumanTyping.type(box, query, 1.5); // Fast typing (familiar search action)
                    await searchPage.keyboard.press('Enter');
                }
                catch (typeErr) {
                    // As a robust fallback, navigate directly to the search results URL
                    const q = encodeURIComponent(query);
                    const url = `https://www.bing.com/search?q=${q}`;
                    await searchPage.goto(url);
                    navigatedDirectly = true;
                }
                await this.bot.utils.wait(3000);
                // Bing.com in Chrome opens a new tab when searching via Enter; if we navigated directly, stay on current tab
                const resultPage = navigatedDirectly ? searchPage : await this.bot.browser.utils.getLatestTab(searchPage);
                this.searchPageURL = new URL(resultPage.url()).href; // Set the results page
                await this.bot.browser.utils.reloadBadPage(resultPage);
                if (this.bot.config.searchSettings.scrollRandomResults) {
                    await this.bot.utils.wait(2000);
                    await this.randomScroll(resultPage);
                }
                if (this.bot.config.searchSettings.clickRandomResults) {
                    await this.bot.utils.wait(2000);
                    await this.clickRandomLink(resultPage);
                }
                // Delay between searches
                const minDelay = this.bot.utils.stringToMs(this.bot.config.searchSettings.searchDelay.min);
                const maxDelay = this.bot.utils.stringToMs(this.bot.config.searchSettings.searchDelay.max);
                const adaptivePad = Math.min(4000, Math.max(0, Math.floor(Math.random() * 800)));
                await this.bot.utils.wait(Math.floor(this.bot.utils.randomNumber(minDelay, maxDelay)) + adaptivePad);
                return await this.bot.browser.func.getSearchPoints();
            }
            catch (error) {
                if (i === 5) {
                    this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Failed after 5 retries... An error occurred:' + error, 'error');
                    break;
                }
                this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Search failed, An error occurred:' + error, 'error');
                this.bot.log(this.bot.isMobile, 'SEARCH-BING', `Retrying search, attempt ${i}/5`, 'warn');
                // Reset the tabs
                const lastTab = await this.bot.browser.utils.getLatestTab(searchPage);
                await this.closeTabs(lastTab);
                await this.bot.utils.wait(4000);
            }
        }
        this.bot.log(this.bot.isMobile, 'SEARCH-BING', 'Search failed after 5 retries, ending', 'error');
        return await this.bot.browser.func.getSearchPoints();
    }
    async getGoogleTrends(geoLocale = 'US') {
        const queryTerms = [];
        this.bot.log(this.bot.isMobile, 'SEARCH-GOOGLE-TRENDS', `Generating search queries, can take a while! | GeoLocale: ${geoLocale}`);
        try {
            const request = {
                url: 'https://trends.google.com/_/TrendsUi/data/batchexecute',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
                },
                data: `f.req=[[[i0OFE,"[null, null, \\"${geoLocale.toUpperCase()}\\", 0, null, 48]"]]]`
            };
            const response = await this.bot.axios.request(request, !this.bot.config.proxy.proxyGoogleTrends);
            const rawText = response.data;
            const trendsData = this.extractJsonFromResponse(rawText);
            if (!trendsData) {
                this.bot.log(this.bot.isMobile, 'SEARCH-GOOGLE-TRENDS', 'Failed to parse Google Trends response', 'error');
                throw new Error('Failed to parse Google Trends response');
            }
            const mappedTrendsData = trendsData.map(query => [query[0], query[9].slice(1)]);
            this.bot.log(this.bot.isMobile, 'SEARCH-GOOGLE-TRENDS', `Found ${mappedTrendsData.length} search queries for ${geoLocale}`);
            if (mappedTrendsData.length < 30 && geoLocale.toUpperCase() !== 'US') {
                this.bot.log(this.bot.isMobile, 'SEARCH-GOOGLE-TRENDS', `Insufficient search queries (${mappedTrendsData.length} < 30), falling back to US`, 'warn');
                return this.getGoogleTrends();
            }
            for (const [topic, relatedQueries] of mappedTrendsData) {
                queryTerms.push({
                    topic: topic,
                    related: relatedQueries
                });
            }
        }
        catch (error) {
            this.bot.log(this.bot.isMobile, 'SEARCH-GOOGLE-TRENDS', 'An error occurred:' + error, 'error');
        }
        return queryTerms;
    }
    extractJsonFromResponse(text) {
        const lines = text.split('\n');
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
                try {
                    return JSON.parse(JSON.parse(trimmed)[0][2])[1];
                }
                catch {
                    continue;
                }
            }
        }
        return null;
    }
    async getRelatedTerms(term) {
        try {
            const request = {
                url: `https://api.bing.com/osjson.aspx?query=${term}`,
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            };
            const response = await this.bot.axios.request(request, !this.bot.config.proxy.proxyBingTerms);
            return response.data[1];
        }
        catch (error) {
            this.bot.log(this.bot.isMobile, 'SEARCH-BING-RELATED', 'An error occurred:' + error, 'error');
        }
        return [];
    }
    async randomScroll(page) {
        try {
            const viewportHeight = await page.evaluate(() => window.innerHeight);
            const totalHeight = await page.evaluate(() => document.body.scrollHeight);
            const randomScrollPosition = Math.floor(Math.random() * (totalHeight - viewportHeight));
            await page.evaluate((scrollPos) => {
                window.scrollTo(0, scrollPos);
            }, randomScrollPosition);
        }
        catch (error) {
            this.bot.log(this.bot.isMobile, 'SEARCH-RANDOM-SCROLL', 'An error occurred:' + error, 'error');
        }
    }
    async clickRandomLink(page) {
        try {
            // Silent catch justified: Click is best-effort humanization, failure is acceptable
            await page.click('#b_results .b_algo h2', { timeout: 2000 }).catch(() => { });
            // Only used if the browser is not the edge browser (continue on Edge popup)
            await this.closeContinuePopup(page);
            // Stay for 10 seconds for page to load and "visit"
            await this.bot.utils.wait(10000);
            // Will get current tab if no new one is created, this will always be the visited site or the result page if it failed to click
            let lastTab = await this.bot.browser.utils.getLatestTab(page);
            let lastTabURL = new URL(lastTab.url()); // Get new tab info, this is the website we're visiting
            // Check if the URL is different from the original one, don't loop more than 5 times.
            let i = 0;
            while (lastTabURL.href !== this.searchPageURL && i < 5) {
                await this.closeTabs(lastTab);
                // End of loop, refresh lastPage
                lastTab = await this.bot.browser.utils.getLatestTab(page); // Finally update the lastTab var again
                lastTabURL = new URL(lastTab.url()); // Get new tab info
                i++;
            }
        }
        catch (error) {
            this.bot.log(this.bot.isMobile, 'SEARCH-RANDOM-CLICK', 'An error occurred:' + error, 'error');
        }
    }
    async closeTabs(lastTab) {
        const browser = lastTab.context();
        const tabs = browser.pages();
        try {
            if (tabs.length > 2) {
                // If more than 2 tabs are open, close the last tab
                await lastTab.close();
                this.bot.log(this.bot.isMobile, 'SEARCH-CLOSE-TABS', `More than 2 were open, closed the last tab: "${new URL(lastTab.url()).host}"`);
            }
            else if (tabs.length === 1) {
                // If only 1 tab is open, open a new one to search in
                const newPage = await browser.newPage();
                await this.bot.utils.wait(1000);
                await newPage.goto(this.bingHome);
                await this.bot.utils.wait(3000);
                this.searchPageURL = newPage.url();
                this.bot.log(this.bot.isMobile, 'SEARCH-CLOSE-TABS', 'There was only 1 tab open, crated a new one');
            }
            else {
                // Else reset the last tab back to the search listing or Bing.com
                lastTab = await this.bot.browser.utils.getLatestTab(lastTab);
                await lastTab.goto(this.searchPageURL ? this.searchPageURL : this.bingHome);
            }
        }
        catch (error) {
            this.bot.log(this.bot.isMobile, 'SEARCH-CLOSE-TABS', 'An error occurred:' + error, 'error');
        }
    }
    calculatePoints(counters) {
        const mobileData = counters.mobileSearch?.[0]; // Mobile searches
        const genericData = counters.pcSearch?.[0]; // Normal searches
        const edgeData = counters.pcSearch?.[1]; // Edge searches
        const missingPoints = (this.bot.isMobile && mobileData)
            ? mobileData.pointProgressMax - mobileData.pointProgress
            : (edgeData ? edgeData.pointProgressMax - edgeData.pointProgress : 0)
                + (genericData ? genericData.pointProgressMax - genericData.pointProgress : 0);
        return missingPoints;
    }
    async closeContinuePopup(page) {
        try {
            // IMPROVED: Smart wait replaces fixed 1s timeout with adaptive detection
            const buttonResult = await (0, SmartWait_1.waitForElementSmart)(page, '#sacs_close', {
                initialTimeoutMs: 500,
                extendedTimeoutMs: 1000,
                state: 'attached'
            });
            if (buttonResult.found && buttonResult.element) {
                await buttonResult.element.click();
            }
        }
        catch (error) {
            // Continue if element is not found or other error occurs
        }
    }
    /**
     * Calculate Jaccard similarity between two strings (word-level)
     * Used for semantic deduplication to avoid ban-pattern queries
     */
    jaccardSimilarity(a, b) {
        const setA = new Set(a.toLowerCase().split(/\s+/));
        const setB = new Set(b.toLowerCase().split(/\s+/));
        const intersection = new Set([...setA].filter(x => setB.has(x)));
        const union = new Set([...setA, ...setB]);
        return union.size === 0 ? 0 : intersection.size / union.size;
    }
    /**
     * Combined exact + semantic deduplication in single pass (performance optimized)
     * Filters both case-insensitive exact duplicates and semantically similar queries
     */
    combinedDeduplication(queries, threshold = 0.65) {
        const result = [];
        const seen = new Set(); // Track exact duplicates (case-insensitive)
        for (const query of queries) {
            const lower = query.topic.toLowerCase();
            // Check exact duplicate first (faster)
            if (seen.has(lower))
                continue;
            // Check semantic similarity with existing results
            const isSimilar = result.some(existing => this.jaccardSimilarity(query.topic, existing.topic) > threshold);
            if (!isSimilar) {
                result.push(query);
                seen.add(lower);
            }
        }
        return result;
    }
    /**
     * Semantic deduplication for string arrays (used for related terms)
     */
    semanticDedupStrings(terms, threshold = 0.65) {
        const result = [];
        for (const term of terms) {
            const isSimilar = result.some(existing => this.jaccardSimilarity(term, existing) > threshold);
            if (!isSimilar) {
                result.push(term);
            }
        }
        return result;
    }
}
exports.Search = Search;
//# sourceMappingURL=Search.js.map