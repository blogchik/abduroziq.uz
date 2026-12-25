/**
 * The visit counters: Google Analytics 4 and Yandex Metrica (docs/DEPLOY.md, "Analytics").
 * Loaded by `components/seo/VisitCounters.astro` when at least one id is set.
 *
 * - They run on the production address only, and not in an automated browser, so local builds,
 *   the end-to-end suite and Lighthouse are never counted.
 * - Nothing is fetched before the page has loaded and the browser is idle: the counters do not
 *   compete with the page itself.
 * - They are not loaded for visitors from countries that ask for consent first (`country.ts`).
 * - `<ClientRouter />` changes pages without a page load, so page views are sent from
 *   `astro:page-load`. Views that happen before the counters are ready wait in a list, so the page
 *   a visitor landed on is not lost.
 * - No page is counted twice. Metrica's automatic view is off (`defer: true`). Google's tag always
 *   sends one for the page it starts on (`send_page_view: false` does not stop it, seen on the
 *   live site in December 2026), so that page is left to it. "Page changes based on browser
 *   history events" is off in the data stream's settings.
 */
import { countryFromTrace, isCounted } from './country';

export interface VisitCounters {
  /** Where the counters run: the origin of the live site. */
  origin: string;
  /** Google Analytics measurement ID (`G-…`); empty means off. */
  googleId: string;
  /** Yandex Metrica tag number; empty means off. */
  metricaId: string;
}

interface PageView {
  url: string;
  title: string;
  referrer: string;
}

type Send = (view: PageView) => void;
type Metrica = ((...args: unknown[]) => void) & { a?: unknown[]; l?: number };
type CounterWindow = Window & { dataLayer?: unknown[]; ym?: Metrica };

function loadScript(src: string): void {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.append(script);
}

/**
 * Counts the current page by itself, through the tag's automatic view: send only the others.
 * https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications
 */
function google(id: string): Send {
  const layer = ((window as CounterWindow).dataLayer ??= []);
  function gtag(..._args: unknown[]): void {
    // Google's tag reads commands only from an `arguments` object, not from an array.
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  }
  // Statistics only: no advertising cookies and no ad personalisation.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  gtag('js', new Date());
  gtag('config', id);
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${id}`);
  return ({ url, title, referrer }) =>
    gtag('event', 'page_view', {
      page_location: url,
      page_title: title,
      page_referrer: referrer,
    });
}

/**
 * Counts only what it is sent, the current page too.
 * https://yandex.com/support/metrica/en/code/counter-spa-setup
 */
function metrica(id: string): Send {
  const win = window as CounterWindow;
  // The queue of Metrica's own snippet: calls wait in `ym.a` until tag.js has loaded.
  const ym: Metrica = (win.ym ??= function (..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    (ym.a ??= []).push(arguments);
  });
  ym.l = Date.now();
  const counter = Number(id);
  ym(counter, 'init', {
    defer: true,
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    // Session Replay (Webvisor) records what a visitor does on the page: off on purpose.
    webvisor: false,
  });
  loadScript(`https://mc.yandex.ru/metrika/tag.js?id=${id}`);
  return ({ url, title, referrer }) => ym(counter, 'hit', url, { title, referer: referrer });
}

function pageLoaded(): Promise<void> {
  return new Promise((resolve) => {
    // Safari has no requestIdleCallback.
    const whenIdle = () =>
      'requestIdleCallback' in window
        ? window.requestIdleCallback(() => resolve(), { timeout: 2000 })
        : setTimeout(resolve, 200);
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
  });
}

async function visitorCountry(): Promise<string | undefined> {
  try {
    const response = await fetch('/cdn-cgi/trace');
    return response.ok ? countryFromTrace(await response.text()) : undefined;
  } catch {
    return undefined;
  }
}

/** Runs once per visit: the module stays loaded across client-side navigation. */
export async function countVisits({ origin, googleId, metricaId }: VisitCounters): Promise<void> {
  if (location.origin !== origin || navigator.webdriver) return;

  let referrer = document.referrer;
  let current = '';
  const waiting: PageView[] = [];
  let send: Send = (view) => waiting.push(view);

  // The first `astro:page-load` can fire before or after this module runs, so the first page is
  // recorded here and the event only adds a page with another address.
  const record = (): void => {
    const url = location.href;
    if (url === current) return;
    current = url;
    send({ url, title: document.title, referrer });
    referrer = url;
  };
  record();
  document.addEventListener('astro:page-load', record);

  await pageLoaded();
  if (!isCounted(await visitorCountry())) {
    document.removeEventListener('astro:page-load', record);
    return;
  }

  const counters: Send[] = [];
  if (googleId) {
    const toGoogle = google(googleId);
    waiting.slice(0, -1).forEach(toGoogle);
    counters.push(toGoogle);
  }
  if (metricaId) {
    const toMetrica = metrica(metricaId);
    waiting.forEach(toMetrica);
    counters.push(toMetrica);
  }
  send = (view) => counters.forEach((counter) => counter(view));
}
