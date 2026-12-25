import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { builtHtml, builtPages, settled } from './helpers';

// The visit counters (docs/DEPLOY.md, "Analytics"): Google Analytics and Yandex Metrica run on
// the live address only, not for visitors from countries that ask for consent first, and count
// every page once, also after client-side navigation. The live address is served from the local
// build here and the two services are stubbed, so no test reaches them.

const envFile = fs.readFileSync(
  path.join(__dirname, '..', 'apps', 'web', '.env.production'),
  'utf8',
);
/** A value the build used: the shell wins over the file, as in Vite. */
const value = (name: string): string =>
  (process.env[name] ?? new RegExp(`^${name}=(.*)$`, 'm').exec(envFile)?.[1] ?? '').trim();

const live = value('PUBLIC_SITE_URL');
const googleId = value('PUBLIC_GOOGLE_ANALYTICS_ID');
const metricaId = value('PUBLIC_YANDEX_METRICA_ID');
const COUNTERS = /^https:\/\/(www\.googletagmanager\.com|mc\.yandex\.(ru|com))\//;

interface Counted {
  google: unknown[][];
  metrica: unknown[][];
}

/** Opens the site as a visitor from `country` and returns the requests to the two services. */
async function visitFrom(page: Page, country: string, baseURL: string): Promise<string[]> {
  const requests: string[] = [];
  await page.route(COUNTERS, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  await page.route(`${live}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/cdn-cgi/trace') {
      return route.fulfill({ contentType: 'text/plain', body: `h=x\nloc=${country}\n` });
    }
    const response = await route.fetch({ url: baseURL + url.pathname + url.search });
    return route.fulfill({ response });
  });
  // The counters skip automated browsers, and this is one.
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }),
  );
  await page.goto(`${live}/`);
  await settled(page);
  return requests;
}

/** What the page has told the stubbed services so far. */
const counted = (page: Page): Promise<Counted> =>
  page.evaluate(() => {
    const w = window as unknown as { dataLayer?: IArguments[]; ym?: { a?: IArguments[] } };
    const list = (calls: IArguments[] | undefined) => (calls ?? []).map((call) => [...call]);
    return { google: list(w.dataLayer), metrica: list(w.ym?.a) };
  });

test('the counters are on every page of the build, or on none when no id is set', () => {
  const on = googleId !== '' || metricaId !== '';
  // The script is a file or, when small, part of the page: either way one module per page more.
  const scripts = path.join(__dirname, '..', 'apps', 'web', 'dist', '_astro');
  const shipped =
    fs
      .readdirSync(scripts)
      .filter((name) => name.endsWith('.js'))
      .some((name) => fs.readFileSync(path.join(scripts, name), 'utf8').includes('/cdn-cgi/')) ||
    builtPages().every((url) => builtHtml(url).includes('/cdn-cgi/'));
  expect(shipped).toBe(on);
});

test('a visit outside the live address is not counted', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }),
  );
  await page.goto('/');
  await settled(page);
  await page.waitForTimeout(2_500);
  expect(requests.filter((url) => COUNTERS.test(url) || url.includes('/cdn-cgi/'))).toEqual([]);
});

test.describe('on the live address', () => {
  test.skip(googleId === '' && metricaId === '', 'no counter is switched on');

  test('a visitor from Uzbekistan is counted once per page', async ({ page, baseURL }) => {
    const requests = await visitFrom(page, 'UZ', baseURL as string);
    const expected = [
      ...(googleId ? [`https://www.googletagmanager.com/gtag/js?id=${googleId}`] : []),
      ...(metricaId ? [`https://mc.yandex.ru/metrika/tag.js?id=${metricaId}`] : []),
    ];
    await expect.poll(() => requests).toEqual(expected);
    const homeTitle = await page.title();

    // A client-side navigation: the same document stays, so the first view is still in the lists.
    await page
      .locator('header a[href="/projects/"]')
      .first()
      .evaluate((a: HTMLAnchorElement) => a.click());
    await expect(page).toHaveURL(`${live}/projects/`);
    await expect(page).not.toHaveTitle(homeTitle);
    const views = [
      { url: `${live}/`, title: homeTitle, referrer: '' },
      { url: `${live}/projects/`, title: await page.title(), referrer: `${live}/` },
    ];

    if (googleId) {
      // Google's tag counts the page it starts on by itself: sending that one too counts it twice.
      await expect
        .poll(async () => (await counted(page)).google.filter((call) => call[1] === 'page_view'))
        .toEqual(
          views
            .slice(1)
            .map(({ url, title, referrer }) => [
              'event',
              'page_view',
              { page_location: url, page_title: title, page_referrer: referrer },
            ]),
        );
      const { google } = await counted(page);
      // Consent comes first.
      expect(google[0]).toEqual([
        'consent',
        'default',
        expect.objectContaining({ ad_storage: 'denied', analytics_storage: 'granted' }),
      ]);
      expect(google).toContainEqual(['config', googleId]);
    }
    if (metricaId) {
      await expect
        .poll(async () => (await counted(page)).metrica.filter((call) => call[1] === 'hit'))
        .toEqual(
          views.map(({ url, title, referrer }) => [
            Number(metricaId),
            'hit',
            url,
            { title, referer: referrer },
          ]),
        );
      expect((await counted(page)).metrica[0]).toEqual([
        Number(metricaId),
        'init',
        expect.objectContaining({ defer: true, webvisor: false }),
      ]);
    }
    expect(requests, 'the scripts are requested once').toEqual(expected);
  });

  test('a visitor from Germany is not counted', async ({ page, baseURL }) => {
    const trace = page.waitForResponse(`${live}/cdn-cgi/trace`);
    const requests = await visitFrom(page, 'DE', baseURL as string);
    await trace;
    await page.waitForTimeout(500);
    expect(requests).toEqual([]);
    expect(await counted(page)).toEqual({ google: [], metrica: [] });
    expect(await page.context().cookies()).toEqual([]);
  });
});
