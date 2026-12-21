# Architecture and statistical methodology

The Vite client talks to same-origin Express endpoints under **/api/v1**. TanStack Query caches responses, Axios handles cookie sessions, and Socket.IO supplies match-scoped updates. The API writes MongoDB snapshots before emitting events. The app can poll after a disconnect. The service uses machine-readable JSON logs for operational failures.

```mermaid
erDiagram
    MATCH ||--o{ DELIVERY : has
    MATCH ||--o{ PLAYER_MATCH_STATS : summarizes
    PLAYER ||--o{ PLAYER_MATCH_STATS : identifies
    MATCH ||--o| FANTASY_POOL : supplies
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ SAVED_ITEM : owns
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ QUIZ_ATTEMPT : submits
    QUIZ ||--o{ QUIZ_ATTEMPT : grades
    USER ||--o{ AUDIT_LOG : performs
```

Match references in deliveries and innings summaries use ObjectId. Players use source-prefixed registry identities across deliveries and summaries. Source-specific match keys, compound delivery indices and match revisions make imports repeatable. Names without a registry ID use match-scoped identities to avoid merging distinct people. Team rosters, competitions and venues currently derive from match metadata. Standings and fantasy eligibility have explicit editorial records. Ranking responses use a bounded cache invalidated by the latest match update.

Import validates the whole match in memory, bulk-upserts a new revision, then switches the visible match pointer. Reader-side joins select the published revision. A prior revision remains available during a partial reimport. Historical versions consume disk and need a retention policy for very large installations. Indexed collections and the database lease are created by migration or server startup.

Sessions use short-lived HS256 access tokens with issuer and session checks and hashed, rotating random refresh tokens. Both use HttpOnly, SameSite cookies. Production sets Secure. Mutating API calls require the **X-CricIQ-Request** header. CORS checks the configured origin, schema validation restricts request fields, and public registration only creates user accounts. Password reset tokens expire after 15 minutes.

Guests can view the welcome and account screens. Cricket API requests and Socket.IO connections require a valid session. Google sign-in verifies the ID token and consumes a single-use, browser-bound challenge. The optional Google subject and photo URL belong to the CricIQ user record. Connecting a password account requires an active session and a matching Google-verified email.

## Metrics and coverage

- **Batting average** divides batter runs by dismissals. Strike rate is 100 times runs divided by balls faced. Wides are excluded from balls faced. No-balls are included. Highest score, centuries, half-centuries and boundary totals use recorded innings.
- **Bowling economy** uses six times charged runs divided by legal balls. Charged runs include batter runs, wides and no-ball extras. Byes and leg-byes are excluded. Bowler-attributed wickets exclude run-outs and retired hurt. A zero denominator produces a missing value displayed as a dash.
- **Innings and overs** keep legal-ball counts and each match's balls-per-over setting. A Test may contain multiple innings. Declared innings, source targets, result text and super overs are preserved. Super overs are displayed separately and excluded from career aggregates.
- **Batting Form Index** requires five batting innings and at least five eligible players in the selected format. Seventy percent is the percentile of recent runs per innings weighted 1 through 5 from oldest to newest. Thirty percent is the percentile of combined recent strike rate. The reference population consists of covered players with at least five batting innings and a positive ball count. The score describes performance in that sample.
- **Player DNA** calculates Euclidean distance between standardized features within a known role and format. It requires three eligible peers including the subject. Batter features use batting average, strike rate, boundary percentage and dot percentage. Bowlers require at least 60 legal balls and use economy, bowling strike rate and average. Missing values exclude that player.
- **Radar comparison** uses format-specific empirical percentiles among players with five covered innings and complete features. The visual inverts dot-ball share so the non-dot axis is clearly directed.
- **Fantasy selection** searches feasible eleven-player squads with pruning. It observes the persisted credit budget, role minimums and maximum selections per team. Captains must be different. Demo projections are synthetic and production projections come from the credited pool source.
- **IPL chase model** uses standardized logistic regression on over-end states with unadjusted targets. Chronological match-day partitions prevent same-match leakage. Training and evaluation weight each match equally. The baseline is the training-set win frequency. The player ridge model uses five prior batting innings and reports a validation-residual interval. It compares with a five-innings mean baseline.

Coverage refers to imported observations. A player's true career may include matches outside the database. Provider innings summaries do not create inferred deliveries, shots or player performances.

