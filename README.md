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
