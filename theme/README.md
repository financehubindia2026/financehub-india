# FinanceHub India on Vercel

The production build uses the articles in `content/articles`, generates the listings and indexes, and applies the templates in `theme`. Only the resulting `dist/` directory is published. Use Node.js 22 or newer.

## Publishing a change

1. Run `npm ci` and `npm run validate` after editing the Markdown.
2. Run `npm run build`. It runs `npm run publish:force` to regenerate all guides, then `npm run check:generated`, the theme build and `npm run check:site`. Vercel runs this same sequence. A failed check stops the release.
3. Review the article and index changes. Preview `dist/` on a server supporting clean URLs. Check the article text, reference links, desktop and mobile navigation and ad previews. The automated checks do not substantiate financial claims.
4. Commit the changes including the regenerated files. Verify the deployment status and test the production routes, sitemap, RSS and search after the build completes.

When merging guides, retire the superseded Markdown and generated HTML together. Add permanent redirects for both forms of the old article URL in `vercel.json`. Remove any obsolete generated tag pages and replace their links with the relevant guide or topic. Never edit `dist/` directly.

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
