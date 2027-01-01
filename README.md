# The Next 7

A private workspace for discovering startups, researching their go-to-market strategy and preparing founder outreach.

## First milestone

Build a responsive dashboard with a time-aware greeting, startup search, investor selection, batch filters and a bookmarkable company list. Use clearly labeled sample data until a live source is connected.

## Design

Use a near-white mint background, a forest-green landscape header, serif headings and white outlined investor buttons. Keep the selected investor dark green.

## Configuration

Keep credentials in local environment files or Cloudflare secrets. Never include API keys or private prospect notes in the repository.

## Local development

Use Node.js 24. Run `npm ci` and `npm run dev` from the repository root.
Run `npm run build` to type-check and create the static site in `dist/`.

## Investor artwork

The selector uses SVG marks from the official websites of [Y Combinator](https://www.ycombinator.com/), [Antler](https://www.antler.co/), [Andreessen Horowitz](https://a16z.com/) and [Techstars](https://www.techstars.com/). The marks identify the respective organizations. They remain the property of their owners and do not imply endorsement.

## YC directory

The app requests metadata and public batches from [YC OSS](https://github.com/yc-oss/api)
directly in the browser. No API key or build-time download is needed. This is an
unofficial feed of public launches, with no guarantee of coverage, ongoing access
or permission for commercial redistribution. Review the [YC terms](https://www.ycombinator.com/legal/)
before reuse. The app uses structured facts and tags rather than republishing full profiles.
Single batches use the batch endpoint. Year filters, all years and nonempty Saved
views fetch the larger combined feed. Results follow source order. Loaded time
is the browser fetch time. Refresh bypasses the ten-minute in-memory cache.
Only YC is connected. Research previews select records without calling an AI service.

## Test fixtures

The six entries in src/startups.ts are a static selection, not a synced directory.
Descriptions and industry labels are editorial. Team sizes and locations are snapshots
from public profiles and can change. Bookmarks are stored by YC ID with fallback to older domain bookmarks in localStorage
on the current browser and origin. The icons in public/startups come from each
company website and belong to their respective owners.

| Company and icon source | Public profile |
| --- | --- |
| [Turnstone](https://turnstone.bot) | [YC](https://www.ycombinator.com/companies/turnstone) |
| [Polymath](https://polymathlabs.ai) | [YC](https://www.ycombinator.com/companies/polymath) |
| [Autumn](https://autumn.ai) | [YC](https://www.ycombinator.com/companies/autumn-ai) |
| [Ashr](https://ashr.io) | [YC](https://www.ycombinator.com/companies/ashr) |
| [Cofia](https://cofia.ai) | [YC](https://www.ycombinator.com/companies/cofia) |
| [Aemon](https://aemon.ai) | [YC](https://www.ycombinator.com/companies/aemon) |

## Cloudflare Pages

Connect the GitHub repository to a Pages project using the main production branch.
Leave the root directory at the repository root and the framework preset at None.
Use `npm run build` as the build command and `dist` as the output directory.
The build reads the Node version from `.node-version`. No API keys are required.
Check the deployment log and production URL after pushing to main.

This static build is public by default. The AM avatar is decorative and provides
no authentication. The YC directory loads on demand. Browser bookmarks do not
move from localhost to the deployed site. Keep personal research and secrets out
of the repository and client bundle.

## Research and outreach

Select a company name in Discover to open the profile. Notes and edited drafts
are saved in this browser on this origin, without cloud backup. Saving any note
adds the company to Outreach. Choose a stage and follow-up date there. Due by
today includes overdue items and excludes Closed records. Dates use local time.
No automatic messages or background alerts are sent. Templates rely on your
notes. Verify claims and review the draft before sharing it.
