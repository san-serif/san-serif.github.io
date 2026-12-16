# SEO and funnel measurement

Status checked 15 December 2026. This is a measurement procedure, not a performance report.

## Current evidence status

- **Google Search Console:** No authorized property access or export is available in this workspace. The pre-release query/page baseline has not been captured. Public search research is only a topic hypothesis; it does not supply this site's impressions, clicks, click-through rate (CTR), or average position.
- **Cloudflare Web Analytics:** The beacon is present in `src/layouts/Layout.astro`, but the dashboard is not accessible here. The site source contains no custom App Store click event. Page visits, if available in the dashboard, are not equivalent to store clicks or installs.
- **App Store clicks and installs:** Not measured by the current site implementation. Do not infer either from visits to an app page. Cloudflare documents that it does not support custom integrations directly to its analytics ingestion endpoint; do not send hand-built events to that endpoint.

## Topic groups to review

These are provisional groups based on public search and product research, not verified Search Console queries.

| Topic hypothesis | Pages to group in Search Console |
| --- | --- |
| Japanese kana script conversion | `/tools/kana-converter/`, `/tools/`, `/learn/japanese/` |
| Japanese dictionary app choice | `/compare/kaku-vs-shirabe-jisho/`, `/portfolio/kaku/` |
| Japanese sentence flashcards | `/portfolio/tsugi/` |
| Korean dictionary, Reader, and spacing | `/portfolio/sajeon/` |
| Mandarin/Cantonese vocabulary study | `/portfolio/yinpin/` |

## Baseline and review procedure

1. Before publishing these changes, export the pre-release date range from Search Console’s Search results report, including query, page, clicks, impressions, CTR, and average position. Save the exact date range and filters with the export; do not fill gaps with public keyword estimates.
2. After release, review the same page/query groups monthly. Compare equivalent 28-day periods and note seasonality, page changes, and data limitations. Treat rankings and impressions as diagnostic signals, not proof of app acquisition.
3. If Cloudflare Web Analytics dashboard access is available, record visits to the listed portfolio, tool, and comparison paths separately from Search Console clicks. Record an App Store click only if an approved analytics product actually measures that event.
4. Report unavailable values as “not measured.” Installs require a separate reliable attribution source and are outside what site page views can establish.

## Scorecard template

| Reporting period | Topic/page group | Impressions | Clicks | CTR | Average position | Portfolio/tool page visits | App Store clicks | Data source and notes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Pre-release baseline — pending owner export | All groups above | Not available | Not available | Not available | Not available | Not available | Not measured | Search Console export and Cloudflare dashboard access required |

## Data references

- [Cloudflare Web Analytics FAQ](https://developers.cloudflare.com/web-analytics/faq/) — beacon collection and analytics endpoint limitations.
- [Google Search Console Performance report](https://support.google.com/webmasters/answer/7576553) — first-party search query and page performance data.