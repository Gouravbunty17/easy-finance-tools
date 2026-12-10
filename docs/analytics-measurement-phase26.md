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
