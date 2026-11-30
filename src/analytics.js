// ===== PostHog monitoring (store page only) =====
// Product analytics, session replay, heatmaps, web vitals and JS error tracking.
// PostHog project: "Noamaker" (id 778456, US cloud). The project key is a public,
// write-only key and is safe to ship in the browser.
//
// Privacy: customers are neighbours on the kibbutz, so we never send names, addresses
// or phone numbers. Inputs are masked in recordings, visitors stay anonymous
// (no identify()), IPs are dropped in the project settings, and elements marked with
// the `ph-no-capture` class are hidden from recordings and autocapture.
import posthog from 'posthog-js';
import { POSTHOG } from './config.js';

// Local dev traffic is not sent unless you run with VITE_POSTHOG_DEV=1
const enabled = !!POSTHOG.key && (!import.meta.env.DEV || import.meta.env.VITE_POSTHOG_DEV === '1');

if (enabled) {
  posthog.init(POSTHOG.key, {
    api_host: POSTHOG.host,
    defaults: '2025-05-24',          // $pageview / $pageleave handled automatically
    person_profiles: 'identified_only', // anonymous visitors – cheaper and more private
    autocapture: true,
    capture_exceptions: true,        // JS errors → Error tracking
    capture_performance: { web_vitals: true },
    enable_heatmaps: true,
    capture_dead_clicks: true,
    session_recording: {
      maskAllInputs: true,           // name / address / phone / notes never recorded
      maskTextSelector: '.ph-mask',
    },
    loaded: (ph) => {
      ph.register({ app: 'noamaker-store' });
      if (import.meta.env.DEV) ph.debug();
    },
  });
}

/** Send a custom event. Never pass personal details here. */
export function track(event, props = {}) {
  if (!enabled) return;
  try { posthog.capture(event, props); } catch { /* analytics must never break the shop */ }
}

/** Report a handled error (e.g. an order that failed to save) to Error tracking. */
export function trackError(err, props = {}) {
  if (!enabled) return;
  try { posthog.captureException(err, props); } catch { /* ignore */ }
}
