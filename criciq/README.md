# CricIQ

Every Ball. Every Insight.

CricIQ is a responsive cricket dashboard built with React, Express and MongoDB. The existing workspace launches the unified application from **criciq**. Use Node 24 and npm. All examples in this file run from this directory unless a different directory is specified.

## Start locally

From **D:/project**, run `npm run setup` once after checkout, then `npm run dev`. Open the Local URL printed by Vite. A phone on the same Wi-Fi can open the printed Network URL. The default port is **5174**.

Visitors see a cricket landing page. Creating an account or signing in opens the dashboard or the cricket page they originally requested. The account button shows their initials. To enable Google sign-in and Google profile photos, set **GOOGLE_CLIENT_ID** as described in the [deployment guide](docs/DEPLOYMENT.md#enable-google-sign-in-and-profile-photos).

Demo mode starts a loopback MongoDB process and seeds synthetic squads, fixtures, scores, standings and fantasy pools. Account and editorial changes survive restarts in **.local/mongo**. The signing key is generated locally. The first run needs a MongoDB binary download or an existing local executable.

For **real historical cricket**, stop demo mode and run `npm run dev:history` from the workspace root. It loads 23 attributed matches covering IPL, Test, ODI and T20I, including women's cricket, into a separate local MongoDB directory. No live-data key is needed. The different operating modes have separate accounts. Only a configured production provider can supply current scores.

## Workflows

- Open the match centre to browse fixtures, live matches and results. Match pages show available innings, scorecards, deliveries, partnerships, wickets and charts. Export batting figures as CSV or save a scorecard PNG.
- Switch between player cards and a sortable table in **Player explorer**. Team and role narrow the roster. The format selection controls the totals. Figures cover recorded contributions in imported matches, so they can differ from official career totals.
- Select the camera on a card or **Add photo** on a profile. Preview a JPG, PNG or WebP file up to 5 MB and 25 megapixels. The app stores a 400-pixel square in MongoDB. Personal photos appear only for their owner. Editors and admins can choose **Shared photo** for everyone else. **Edit photo** lets you replace or remove an upload.
- Use **Statistics** for format comparisons, **Matches** for a filterable innings log with scorecard links and CSV export, and **Analysis** for performance splits, cumulative runs and similar players.
- Compare up to four players. Filter by format, competition, opposition, venue, dates or recent batting innings. Export chart PNGs, CSV or use the browser's print-to-PDF function. Save the comparison or an analytics report to your account.
- Inspect a batter–bowler matchup, compare team results, view tournament fixtures and browse calculated performance leaderboards.
- Use **Match predictions** to evaluate an IPL chase or an eligible batter's next innings. The screen reports model scope and test errors. The statistical analyst answers supported questions from stored match data.
- Register to follow players or teams, watch matches, receive notifications, build fantasy teams, take timed quizzes and save preferences. Navigation supports English, Hindi, Bengali and Tamil.
- Editors and administrators manage articles, player metadata, fixtures, quiz content, standings, team and tournament metadata, ranking snapshots and fantasy pools. Administrators can manage roles, inspect job history and test their own notifications. Provider match records remain source-managed.

## Data and operations

```sh
npm ci
npm run dev
npm run build
npm test
npm run lint
npm run test:e2e
```

The browser tests use a separate temporary MongoDB and a local Chrome/Edge/Chromium executable. Set **CHROME_PATH** if it is installed elsewhere. The CSV regression test uses Python 3, configurable through **PYTHON**. Run the production build before the browser test.

Set **DATA_MODE=production** and **MONGODB_URI** for imports. The JSON importer accepts a match file or a directory of numeric Cricsheet match files. The CSV format preserves each delivery plus a companion metadata file for teams, registry identities, competition, toss, dates and innings. Use the original numeric match ID as the filename.

```sh
npm run migrate
npm run import -- data/historical
python scripts/csv-history.py export data/historical/335982.json 335982.csv
npm run import -- 335982.csv
```

**Production configuration and your launch tasks** are in [the deployment guide](docs/DEPLOYMENT.md). **Feature coverage, limitations and verification** are in [the implementation report](docs/VERIFICATION.md). See [the architecture and statistics guide](docs/ARCHITECTURE.md), [the audit and migration plan](docs/AUDIT.md) and [the OpenAPI specification](docs/openapi.json).

Historical data is attributed to Cricsheet under ODC-By 1.0. Downloaded match samples include the original license. [Dataset attribution](data/historical/ATTRIBUTION.md)

