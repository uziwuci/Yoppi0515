import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isAutomatedVisit, isBotUserAgent } from '../functions-lib/shared.ts';

const SITE_ORIGIN = 'https://yoppi0515.eu.cc';
const VISIT_URL = `${SITE_ORIGIN}/api/visit`;

const IPHONE_SAFARI_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1';
const ANDROID_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.135 Mobile Safari/537.36';
const MACOS_CHROME_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const TWITTER_IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Twitter for iPhone/10.75';
const TWITTER_ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP3A.241005.015; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36 TwitterAndroid/10.75.0-release.0';
const LINE_IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/15.1.0';
const LINE_ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP3A.241005.015; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36 Line/15.1.0/IAB';
const WECHAT_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.56(0x1800382e) NetType/WIFI Language/zh_CN';
const QQ_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 QQ/9.1.25.605 V1_IPH_SQ_9.1.25_1_APP_A Pixel/1179 Core/WKWebView Device/Apple(iPhone 15) NetType/WIFI';

function makeVisitRequest(
  headers: Record<string, string>,
  method = 'POST',
  url = VISIT_URL,
): Request {
  return new Request(url, {
    method,
    headers,
    ...(method === 'POST' ? { body: JSON.stringify({ referrer: '', is_new_uv: true }) } : {}),
  });
}

describe('isAutomatedVisit — allowed real browsers and in-app webviews', () => {
  const allowedCases: Array<[string, string]> = [
    ['iPhone Safari', IPHONE_SAFARI_UA],
    ['Android Chrome', ANDROID_CHROME_UA],
    ['macOS Chrome', MACOS_CHROME_UA],
    ['X/Twitter iOS in-app browser', TWITTER_IOS_UA],
    ['X/Twitter Android in-app browser', TWITTER_ANDROID_UA],
    ['LINE iOS in-app browser', LINE_IOS_UA],
    ['LINE Android in-app browser', LINE_ANDROID_UA],
    ['WeChat in-app browser', WECHAT_UA],
    ['QQ in-app browser', QQ_UA],
  ];

  for (const [label, ua] of allowedCases) {
    it(`allows ${label} with same-origin Origin`, () => {
      const req = makeVisitRequest({
        'User-Agent': ua,
        Origin: SITE_ORIGIN,
      });
      assert.equal(isBotUserAgent(ua), false);
      assert.equal(isAutomatedVisit(req), false);
    });
  }

  it('allows same-origin Referer fallback when Origin is absent', () => {
    const req = makeVisitRequest({
      'User-Agent': IPHONE_SAFARI_UA,
      Referer: `${SITE_ORIGIN}/?from=x`,
    });
    assert.equal(isAutomatedVisit(req), false);
  });
});

describe('isAutomatedVisit — blocked empty/short/bot/scanner/library UAs', () => {
  it('blocks missing User-Agent', () => {
    const req = makeVisitRequest({ Origin: SITE_ORIGIN });
    assert.equal(isBotUserAgent(null), true);
    assert.equal(isAutomatedVisit(req), true);
  });

  const blockedUaCases: Array<[string, string]> = [
    ['empty UA', ''],
    ['short UA (< 15 chars)', 'Mozilla/5.0'],
    ['Googlebot', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'],
    ['Twitterbot', 'Twitterbot/1.0'],
    [
      'HeadlessChrome',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
    ],
    ['GPTBot', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)'],
    ['Bytespider', 'Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider; https://zhanzhang.toutiao.com/)'],
    ['curl short', 'curl/8.5.0'],
    ['curl long', 'curl/8.5.0 (x86_64-pc-linux-gnu)'],
    ['python-requests', 'python-requests/2.31.0'],
    ['Bingbot', 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'],
    ['BingPreview', 'Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/534+ (KHTML, like Gecko) BingPreview/1.0b'],
    ['Applebot', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15 (Applebot/0.1)'],
    ['ClaudeBot', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)'],
    ['OAI-SearchBot', 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)'],
    ['LINE-Poker', 'Mozilla/5.0 (compatible; LINE-Poker/1.0)'],
    ['WhatsApp', 'WhatsApp/2.24.1 i'],
    ['facebookexternalhit', 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'],
    ['Playwright', 'Mozilla/5.0 (X11; Linux x86_64) Playwright/1.49.0 Chrome/131.0.0.0'],
    ['Puppeteer', 'Mozilla/5.0 (X11; Linux x86_64) Puppeteer/23.0.0 Chrome/131.0.0.0'],
    ['Selenium', 'Mozilla/5.0 (X11; Linux x86_64) Selenium/4.25.0 Chrome/131.0.0.0'],
    ['Go-http-client', 'Go-http-client/2.0'],
    ['okhttp', 'okhttp/4.12.0'],
    ['axios', 'axios/1.7.2'],
    ['undici', 'undici/6.20.0 (node 22.0.0)'],
    ['Postman', 'PostmanRuntime/7.40.0'],
    ['Censys', 'Mozilla/5.0 (compatible; CensysInspect/1.1; +https://about.censys.io/)'],
    ['Shodan', 'Shodan/1.0 (+https://www.shodan.io/)'],
    ['Lighthouse', 'Mozilla/5.0 (Linux; Android 11; moto g power) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse'],
    ['UptimeRobot', 'Mozilla/5.0+(compatible; UptimeRobot/2.0; http://www.uptimerobot.com/)'],
  ];

  for (const [label, ua] of blockedUaCases) {
    it(`blocks ${label}`, () => {
      const req = makeVisitRequest({
        'User-Agent': ua,
        Origin: SITE_ORIGIN,
      });
      assert.equal(isBotUserAgent(ua), true);
      assert.equal(isAutomatedVisit(req), true);
    });
  }
});

describe('isAutomatedVisit — prefetch/preview headers and origin checks', () => {
  const purposeHeaders: Array<[string, string]> = [
    ['Sec-Purpose', 'prefetch'],
    ['Sec-Purpose', 'prefetch;prerender'],
    ['Sec-Purpose', 'preview'],
    ['Purpose', 'prefetch'],
    ['Purpose', 'preview'],
  ];

  for (const [headerName, headerValue] of purposeHeaders) {
    it(`blocks ${headerName}: ${headerValue}`, () => {
      const req = makeVisitRequest({
        'User-Agent': IPHONE_SAFARI_UA,
        Origin: SITE_ORIGIN,
        [headerName]: headerValue,
      });
      assert.equal(isAutomatedVisit(req), true);
    });
  }

  it('blocks POST missing both Origin and Referer', () => {
    const req = makeVisitRequest({
      'User-Agent': IPHONE_SAFARI_UA,
    });
    assert.equal(isAutomatedVisit(req), true);
  });

  it('blocks cross-origin Origin without Referer', () => {
    const req = makeVisitRequest({
      'User-Agent': IPHONE_SAFARI_UA,
      Origin: 'https://evil.example',
    });
    assert.equal(isAutomatedVisit(req), true);
  });

  it('blocks cross-origin Origin even when Referer is forged as same-origin', () => {
    const req = makeVisitRequest({
      'User-Agent': IPHONE_SAFARI_UA,
      Origin: 'https://evil.example',
      Referer: `${SITE_ORIGIN}/`,
    });
    assert.equal(isAutomatedVisit(req), true);
  });

  it('blocks scheme mismatch Origin (http vs https)', () => {
    const req = makeVisitRequest({
      'User-Agent': IPHONE_SAFARI_UA,
      Origin: 'http://yoppi0515.eu.cc',
    });
    assert.equal(isAutomatedVisit(req), true);
  });

  it('blocks Origin: null', () => {
    const req = makeVisitRequest({
      'User-Agent': IPHONE_SAFARI_UA,
      Origin: 'null',
      Referer: `${SITE_ORIGIN}/`,
    });
    assert.equal(isAutomatedVisit(req), true);
  });

  it('blocks missing Origin with cross-origin Referer', () => {
    const req = makeVisitRequest({
      'User-Agent': IPHONE_SAFARI_UA,
      Referer: 'https://t.co/xyz',
    });
    assert.equal(isAutomatedVisit(req), true);
  });

  it('allows proxied POST to pages.dev with Origin https://yoppi0515.eu.cc', () => {
    const req = makeVisitRequest(
      {
        'User-Agent': IPHONE_SAFARI_UA,
        Origin: 'https://yoppi0515.eu.cc',
      },
      'POST',
      'https://yoppi0515.pages.dev/api/visit',
    );
    assert.equal(isAutomatedVisit(req), false);
  });

  it('allows proxied POST to pages.dev with Referer https://yoppi0515.eu.cc/ when Origin is absent', () => {
    const req = makeVisitRequest(
      {
        'User-Agent': IPHONE_SAFARI_UA,
        Referer: 'https://yoppi0515.eu.cc/',
      },
      'POST',
      'https://yoppi0515.pages.dev/api/visit',
    );
    assert.equal(isAutomatedVisit(req), false);
  });

  it('still blocks http://yoppi0515.eu.cc and https://evil.example on proxied POST', () => {
    const httpReq = makeVisitRequest(
      {
        'User-Agent': IPHONE_SAFARI_UA,
        Origin: 'http://yoppi0515.eu.cc',
      },
      'POST',
      'https://yoppi0515.pages.dev/api/visit',
    );
    assert.equal(isAutomatedVisit(httpReq), true);

    const evilReq = makeVisitRequest(
      {
        'User-Agent': IPHONE_SAFARI_UA,
        Origin: 'https://evil.example',
      },
      'POST',
      'https://yoppi0515.pages.dev/api/visit',
    );
    assert.equal(isAutomatedVisit(evilReq), true);
  });
});
