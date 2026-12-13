# Phase 26 — Measurement implementation and release checklist (2026-12-10)

Connected property: properties/488521585; web stream 11295676779; measurement ID G-3KQXRRRQFK.
Baseline from GA4 admin read: one key event (purchase), no custom dimensions, enhanced measurement enabled including browser history, form interactions, outbound links and site search.

## Events and interpretation
- tool_start: first scenario edit per mounted live calculator, or explicit successful retirement calculation. Existing per-tool instrumentation varies.
- tool_calculate: first recalculation after edit for shared hook (engagement proxy, NOT proof of a valid completed plan); retirement estimator only after a valid submission. Income tax moves from tool_result_view to shared tool_calculate for consistent forward reporting; old data is not backfilled.
- embed_code_copy: after clipboard write resolves; fixed tool_name, language (en/fr), enabled (attribution), method and surface. Does not measure installation or widget usage. Manual copy is not counted.
- contact_submit_success: server returned HTTP success and ok:true, valid topic and empty honeypot. partner_inquiry is the subset with Partnership or embedding selected. Backend acceptance is not proof of inbox delivery or a qualified lead. Do not count the two events as separate leads.
- Existing CTA events remain unchanged. No personal financial input values, name, email, message, clipboard HTML or partner page URL in new event payloads. Standalone embed remains free of analytics.

The main GA tag queues config before app events, delays loading until interaction/12s, loads network script only on production canonical hostname, and disables Google Signals and ad-personalization signals in config. Initial referrer is origin-only and explicit page location excludes query/hash; SPA navigation updates context and avoids duplicate initial effect under StrictMode. This does not control all vendor automatic collection or establish privacy-law compliance.

## Required GA4 Admin actions (owner; connected tool is read-only)
1. Admin > Data collection and modification > Data streams > My Website > Enhanced measurement gear. Disable enhanced measurement as a whole initially (or at minimum history-based page changes, site search, automatic form interactions and outbound clicks). Manually instrumented page views and conversion events do not rely on enhanced measurement. Avoid duplicate page views and automatic URL/form parameter exposure. Disabling enhanced measurement may reduce existing metrics; annotate the change in reporting.
2. Admin > Data display > Events: mark embed_code_copy and partner_inquiry as key events, preferably once per session for adoption intent/lead reporting; keep contact_submit_success diagnostic, not a second lead. purchase is a default GA4 key event and can be left in place; exclude it from campaign reports. tool_calculate is a usage KPI, not a qualified lead.
3. Admin > Data display > Custom definitions: create event-scoped dimensions Tool name (tool_name), Widget language (language), Inquiry type (inquiry_type), Surface (surface), and optionally Action (action). No sensitive custom dimensions. Do not create a custom dimension for URLs with private values. Use default New/returning and source/medium reports.
4. Realtime/DebugView: use a non-sensitive synthetic scenario on the actual site, verify a single start and recalculation, successful copy only, accepted partner test (use a legitimate test message with owner approval; no real user data), no duplicate pageview on navigation. Confirm custom dimensions after processing; counts are prospective, not retroactive.
5. Verify property data retention, consent/cookie requirements, automatic collection settings, and Google tag destinations with the site operator. Existing privacy policy legal basis claims require professional review. No new consent banner or jurisdiction-specific consent controls were added in this PR. Do not equate sanitization with legal compliance.

Official references:
https://support.google.com/analytics/answer/9216061
https://support.google.com/analytics/answer/13128484
https://support.google.com/analytics/answer/14240153
https://developers.google.com/analytics/devguides/collection/ga4/views
https://developers.google.com/analytics/devguides/collection/ga4/reference/config

## Validation
Three new pure regression tests and browser QA for successful/rejected clipboard and mocked accepted partner form. No real contact email is sent in browser tests. No analytics network traffic is needed for tests; GA4 receipt and admin key event configuration must be verified separately. Full CI, production deployment and live measurement remain release gates.

## December 13 SEO P0 follow-up

OpenSEO read-only check confirms browser-history page changes remain enabled, only purchase is a key event and no custom dimensions are registered. GA4 reports 59 Singapore sessions and 7 China sessions with zero engagement during Nov 15–Dec 12; Canada had 57 sessions and 68.4% engagement. This is an investigation signal, not proof of bots. Compare country, session source/medium, landing page and device in Explorations; do not block or permanently filter countries based on this sample. Keep an unfiltered baseline.

Manual SPA pageviews already exist. Disable automatic history-based pageviews in the GA4 stream (Enhanced measurement > Page views > advanced settings); keep the initial config pageview enabled. Review automatic outbound click, form and site-search capture using the existing privacy checklist. Do not disable the entire tag or rely on send_page_view alone to stop history events. Validate one initial page_view and one per distinct route navigation in DebugView/Tag Assistant, including back/forward; no extra event for changing calculator inputs. Delayed tag loading and prerender behavior remain unchanged.

SponsoredBanner now calls affiliate_cta_click only on an actual click of a rendered, approved offer. The production flag and offer approval rules remain unchanged: no offer is enabled, no provider link is added, and no click is a signup or revenue. The helper sends the provider hostname rather than referral URL/query. Verify the approved test fixture before activation; mark affiliate_cta_click as a key event only when a legitimate disclosed placement is approved and actual receipt is verified. Do not create a synthetic commercial event in production. Keep tool_calculate as usage, not a qualified lead. Prioritize verified partner_inquiry and embed_code_copy as separate outcomes per above.

The new regression tests inspect queued commands and sanitized payloads without Google network access; they do not prove vendor-side event deduplication, consent behavior, actual receipt or real-user identity. Owner must complete Admin and DebugView steps before the measurement release is accepted. Record the configuration change date and compare the next 28 complete days against the baseline; key events are prospective.
