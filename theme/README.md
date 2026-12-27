# FinanceHub India on Vercel

The production build runs `npm run build` with Node.js 22 or newer. It uses the existing locked Cheerio dependency, writes to `dist/` and keeps the Markdown and generated editorial inputs intact. Only the built directory is public.

## Local checks

Run `npm ci`, `npm run build`, then `npm run check:site`. For a browser preview, use a static host that supports Vercel-style clean URLs. The checker verifies article text against the source HTML, publisher ID, local links and fragments, RSS, metadata, sitemap and search results.

## Editorial changes

The original editing workflow remains available. After updating Markdown, use the existing `npm run publish` workflow to regenerate article HTML, topic listings and search data. Review the changes to those files, then build and check again. The homepage, archive introduction and updated About page come from the templates here. Do not edit the files in `dist/` directly.

## Monetisation and privacy

The publisher ID is taken from `partials/head.html` and must match the existing root `ads.txt`. A verification meta tag is present independently of whether a reader accepts optional services. The site uses only the shared GA4 ID from that partial. After opt-in on the production hostname, it loads analytics and enables the AdSense script on the homepage and individual articles. The basic preference prompt is not a certified consent management platform. Review Google’s consent requirements and account settings for the regions you serve.

Category pages and full articles are indexable. Utility pages for tags and archives have noindex and remain available to readers. The build preserves each original article body. Its checks are not a factual or regulatory review of the financial guidance.

## Ad placements and previews

Use [the home preview](https://financehub-india.vercel.app/?ad-preview=1) or [the article preview](https://financehub-india.vercel.app/articles/50-30-20-budget-rule?ad-preview=1). The preview bar links to each position. These views show sample sizes and skip the site's advertising and analytics scripts. Exit preview to see the normal page.

When units are available in AdSense, enter each public numeric `data-ad-slot` value as a quoted string in [placements.json](./placements.json). The publisher ID is separate. Leave a value empty to disable just that manual unit.

| Key | AdSense unit | Position |
| --- | --- | --- |
| home-hero | Responsive Display | Below the introduction |
| home-guides | Responsive Display | After the featured articles |
| home-calculators | Responsive Display | Before the quiz |
| article-sidebar | Display, 300 × 250 | Beneath the topic links, below the main column on narrow screens |
| article-middle | In-article | Between sections near the middle |
| article-end | Responsive Multiplex | After the author details |

Rebuild, run `npm run check:site` and deploy the configuration change. The site requests configured units only after opt-in on the production host. It collapses units that Google marks unfilled. Auto ads, if enabled in AdSense, are controlled separately.
