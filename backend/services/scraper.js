import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Fallback Web Scraper to extract live scores if official APIs fail or exceed quotas.
 * Scrapes from a mockable, static html feed or matches index.
 */
export const scrapeLiveScores = async () => {
  try {
    // Attempt load from public news or static scoreboard listing
    // We scrape a public listing or fall back to mock triggers on connection failures
    const response = await axios.get('https://www.cricbuzz.com/cricket-match/live-scores', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 5000
    });

    const $ = cheerio.load(response.data);
    const scrapedMatches = [];

    // Parse Cricbuzz live scorecard elements
    $('.cb-mtch-lst').each((idx, el) => {
      const title = $(el).find('.cb-lv-scr-mtch-hdr').text().trim();
      const status = $(el).find('.cb-text-complete, .cb-text-live').text().trim();
      const scores = $(el).find('.cb-scr-wkt-bat').text().trim();

      if (title && status) {
        scrapedMatches.push({
          title,
          status,
          scores,
          scrapedAt: new Date().toISOString()
        });
      }
    });

    if (scrapedMatches.length > 0) {
      console.log(`🌐 Scraped ${scrapedMatches.length} live matches successfully.`);
      return scrapedMatches;
    }
    
    throw new Error('No active live matches found on scraped page.');
  } catch (err) {
    console.log(`⚠️ Scraper fallback trigger: ${err.message}. Defaulting to stateful simulation logic.`);
    return null;
  }
};

/**
 * CricAPI Integration helper (Placeholder integration schema)
 */
export const fetchCricAPILive = async (apiKey) => {
  if (!apiKey) return null;
  try {
    const res = await axios.get(`https://api.cricapi.com/v1/currentMatches?apikey=${apiKey}`);
    if (res.data && res.data.data) {
      return res.data.data;
    }
    return null;
  } catch (err) {
    console.error(`❌ CricAPI request error: ${err.message}`);
    return null;
  }
};
