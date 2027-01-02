# The Next 7

A public startup research and outreach workspace. Research stays in the browser by default. Shared browser profiles share local records.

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
Research previews select records without calling an AI service. YC OSS supplies YC batches.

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

## Production on Cloudflare Workers

Use the existing the-next-7 Worker connected to main. Build with npm run build,
deploy with npx wrangler deploy. Public by default. Set GEMINI_API_KEY as
a production Worker secret to enable optional AI. Public mode disables cloud
workspace reads and writes. AI attempts are capped at 5 per IP per UTC day,
3 per minute and 30 per UTC day site-wide. D1 stores a daily IP hash for
quota enforcement. Previous days are cleared on the next request.
For private mode only, set PRIVATE_MODE=true and an APP_PASSWORD secret
of at least 24 random characters. The following sync instructions apply only in private mode.
Local Vite and a standalone static Pages deployment bypass this gate and cannot
run these APIs. Do not publish dist separately. For local integration testing use
npm run build and npx wrangler dev with a private .dev.vars file.

Wrangler provisions the DB binding on deploy. Check Settings > Bindings for DB
and record its database_id in wrangler.jsonc after provisioning if needed.
The Worker initializes the workspace table on first use. AM > Save to cloud
stores one versioned snapshot. Restore from cloud replaces local records.
Save before changing devices. Download a backup first. A version conflict
blocks an older save. No background merge or automatic backup occurs.
Sign out ends the current browser session. Rotate APP_PASSWORD to invalidate
all sessions. Local browser storage remains on the device.

Gemini runs only on request. Override GEMINI_MODEL if needed. Use a free-tier
project and check quotas in AI Studio. Use public evidence only. The model
does not browse or verify founders. Check reports before using Print / Save
as PDF. Select Save as PDF in the browser, A4, with browser headers off.

## Research and outreach

Select a company name in Discover to open the profile. Notes and edited drafts
are saved in this browser on this origin, without cloud backup. Saving any note
adds the company to Outreach. Choose a stage and follow-up date there. Due by
today includes overdue items and excludes Closed records. Dates use local time.
No automatic messages or background alerts are sent. Templates rely on your
notes. Verify claims and review the draft before sharing it.

## Local files

Use the ignored private/ directory for local notes and exports. Never put them in
public/, where Vite copies files into the deployed site even when Git ignores them.
Keep runtime secrets in Cloudflare. Never prefix a credential with VITE_.
Run node scripts/check-private.mjs to inspect the Git index or add --history
to check reachable versions. For a new clone enable the local check with
git config --local core.hooksPath .githooks. This pattern check is not exhaustive.

### Startup research

Open a YC profile. Potential competitors loads the full YC directory on demand and ranks shared specialties locally. Pick up to three and choose Competitor comparison. Similarity does not establish direct competition.

Founder briefs use public excerpts you supply. Website audits request Gemini URL context and require a successful retrieval signal. Review generated claims before outreach. Generation uses the configured Worker quota. Growth preferences are included in GTM requests. Reports and inputs persist in this browser. Print a research pack includes selected reports only, with directory references where available.

### Founder to proposal workflow

1. Open a company and choose Founder lookup · YC. Generation requests Gemini URL context for the YC company page. A successful retrieval confirms page access only. Check each claim against the linked source.
2. Under Founders and sources use Add from YC source to prefill the URL and UTC date. Enter public evidence. Prepare a brief or target one founder for a proposal.
3. Enter a public observation, check sender details, goals and proposed experiment, and review the inputs before generating. Edits save in this browser. Replacing a proposal archives up to five earlier versions locally.
4. Prepare email and LinkedIn drafts from the edited proposal. Review the text before generating. Copy or print manually. Nothing is sent to prospects.

Each generation uses the existing AI quota. Use public information only. Local records are accessible to other users of the same browser profile.

### Review and reuse

Founder lookup cards are suggestions. Verify the name and role on YC before saving. Search links open Google with the founder and company names. Suggested questions are excluded from saved founder evidence. Editing or deleting a selected source clears its proposal recipient.

To reuse notes, load the observation, buyer and experiment from the proposal form. To transfer a generated email and LinkedIn note, choose Preview saved AI drafts under Research notes and review both before applying. Keep EMAIL: and LINKEDIN: as standalone headings for separate copying. No automatic sending.

### Outreach dashboard

Search reviewed founder names or company names and filter by stage and follow-up date. Totals cover all open companies regardless of filters. Dates follow the browser calendar. Quick dates replace the current due date. The latest 30 stage and schedule changes per company stay in browser storage. A date does not trigger a notification or delivery.

Under Notes and drafts, add a proposed experiment to prepare an editable follow-up locally. Review before copying. Drafts and follow-ups are per company and do not sync between devices.

Select a workload count to narrow the list. Next 7 days starts tomorrow. Sort by due date, company or stage. Clear date removes a scheduled follow-up. Counts use local dates and refresh automatically.

Log contact records an interaction locally. Contact dates cannot be in the future. The channel filter uses the most recent contact date, with the latest entry winning ties. Activity displays the time logged and the contact date. The 30 most recent activity entries share space with schedule and stage changes. No messages are sent.

Log contact can also record the person, outcome, next action and an optional follow-up. Backdated interactions remain in Activity. A blank reminder keeps the current date. Missing next action shows open companies with a logged interaction and no action on the latest one.

Export visible CSV downloads the current filtered order, including the latest contact name and next action. Treat this file as private. It excludes notes, reports, drafts and activity history and cannot restore a workspace.

Saved views store the search text, filters and sort order in this browser only. The default applies when opening Outreach. Deleting a view leaves lead records intact.

Check individual leads or select all visible. Filter changes clear selections. Selected CSV follows current sort order. Bulk follow-up scheduling asks before replacing dates, skips closed leads and reports how many changes were saved. This creates local reminders only.

### Research shortcuts

Try YC W26, YC 2026 Winter, YC W26 company 7 or YC W26 companies 2 through 8. Batch-only searches show the first five in directory order. Range links carry the batch and positions only. The underlying order may change.

Save selected adds up to five companies to local bookmarks. Export shortlist CSV includes directory facts and links only. Hiring listed reflects the directory signal. Research founders opens the lookup form without making an AI request.

### Company search and comparison

Use a company name, website domain or YC profile URL on Home. The company page searches YC OSS across batches, ranking exact matches before prefixes and partial matches. Only enter public search terms because they appear in the address bar.

For a batch search select two to five companies and expand Compare directory facts. The table, hiring totals, shared tags, missing details and print view use directory data without Gemini. Shared tags do not prove competition.

### Compare saved startups

Use Saved to search bookmarked companies by name, domain, city or tag. Narrow by batch, industry and hiring signal. Unknown team sizes sort last. Pick up to five across batches. The comparison retains picks through filter changes until leaving Saved. Clear shortlist leaves bookmarks intact.

Directory facts, CSV and printing are local once the directory loads. Research founders opens the form. Only explicitly generating an AI report uses Gemini quota.

On Saved, select up to five bookmarks and choose Save as shortlist. My shortlists stores names and ordered company IDs locally. Opening a list skips missing bookmarks. Updating replaces the stored selection. Deleting a list keeps the bookmarks.

Gemini comparison requests use a selected growth focus and exclude hiring data from the ranking input. Hiring remains visible in directory facts. Each focus has a separate session cache. Check suggested metrics and hypotheses against the included YC sources before outreach.

### Track one experiment per startup

In a generated comparison open Plan a growth experiment. Check the suggested company, change and metric, then save to Outreach. Only unambiguous, labeled sections prefill. Replacing an existing plan resets its measurements after confirmation.

In Outreach expand Experiment to record status, baseline, target and observed values in the same units. A lower target means a decrease is desirable. The tracker shows absolute change, not statistical significance. Measurements are manual and stored in this browser. The tracker keeps the original test and metric separate from later edits to the proposal notes.

### Portfolio release

Search by name or domain across YC OSS and public listings from [Antler](https://www.antler.co/portfolio), [a16z](https://a16z.com/portfolio/) and [Techstars](https://www.techstars.com/portfolio). Only YC has season-based batches. Antler uses its directory year, a16z the initial investment year and Techstars the displayed year. Coverage is partial, especially for Techstars featured entries. Multiple listings of the same company have separate notes and bookmarks.

The Worker serves fixed public sources via /api/portfolio/antler, /api/portfolio/a16z and /api/portfolio/techstars. Normalized listings are cached up to six hours. Page layout changes or access restrictions can cause missing results. For the combined app run npm run build and Wrangler dev. Vite alone does not run Worker endpoints.

Founder lookup uses YC company pages for YC listings and company homepages otherwise. Review names and roles manually. Funding, user counts and LinkedIn metrics are optional dated observations you supply. Select evidence to bring it into the GTM form. Review before generating. The app does not scrape restricted LinkedIn data.
