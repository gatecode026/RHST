'use client';

import { useEffect } from 'react';

const GA_SRC = 'https://www.googletagmanager.com/gtag/js?id=G-M9BS40H8MK';
// How long after the page has loaded to fetch Analytics if the visitor hasn't interacted yet
const IDLE_DELAY_MS = 5000;

/**
 * Loads the Google Analytics library (gtag.js, ~550 KB of JavaScript) late: on the visitor's
 * first scroll, tap, click or key press, or 5 seconds after the page has loaded, whichever is first.
 * Running it during page load made it the main cause of Total Blocking Time on mobile.
 *
 * Nothing is lost: the inline `gtag()` setup in the root layout runs immediately and queues the
 * page view and any events in `window.dataLayer`; gtag.js sends the queue once it loads.
 */
export default function GoogleAnalytics() {
  useEffect(() => {
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let idle: number | undefined;

    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, load));
      window.removeEventListener('load', scheduleIdle);
      if (timer) clearTimeout(timer);
      if (idle !== undefined && 'cancelIdleCallback' in window) window.cancelIdleCallback(idle);
    };

    function load() {
      cleanup();
      if (document.querySelector(`script[src="${GA_SRC}"]`)) return;
      const script = document.createElement('script');
      script.src = GA_SRC;
      script.async = true;
      document.head.appendChild(script);
    }

    function scheduleIdle() {
      timer = setTimeout(() => {
        if ('requestIdleCallback' in window) idle = window.requestIdleCallback(load, { timeout: 2000 });
        else load();
      }, IDLE_DELAY_MS);
    }

    events.forEach((e) => window.addEventListener(e, load, { once: true, passive: true }));
    if (document.readyState === 'complete') scheduleIdle();
    else window.addEventListener('load', scheduleIdle, { once: true });

    return cleanup;
  }, []);

  return null;
}
