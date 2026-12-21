# Run CricIQ in production

Use a persistent Node 24 host with WebSocket support. Serving the build and API from one HTTPS domain keeps session cookies, REST and match subscriptions on the same origin. The desktop and mobile browsers use that same URL.

1. Create a MongoDB deployment and an application database user with read/write permissions on the **criciq** database. For Atlas, allow incoming connections from the Node host and use the connection string for the database user. The app explicitly selects the database name. Demo mode selects **criciq_demo**.
2. Copy the environment template to **criciq/.env** for local configuration, or enter the values in the hosting service's secret settings. Set **NODE_ENV=production**, **DATA_MODE=production**, **MONGODB_URI**, **FRONTEND_URL** to the exact public HTTPS origin without a trailing slash, and **JWT_ACCESS_SECRET** to a unique random secret at least 32 characters long. A password manager can generate and store it. No secrets belong in the client. Set **TRUST_PROXY_HOPS** to the actual number of trusted reverse proxies if applicable.
3. Configure the deployment root as **criciq**, the build command as `npm ci && npm run build`, the start command as `npm start`, and the readiness path as **/ready**. Forward HTTP and WebSocket upgrades for **/socket.io**. The host may set **PORT**. A static-only host cannot run the Express process.
4. Run these commands once against the intended production database. Migration creates indexes and the initial bank of cricket quiz questions. Import loads the 23 included, attributed scorecards. Import more authorized historical matches the same way.

```sh
npm run migrate
npm run import -- data/historical
```

5. Register your own account through the HTTPS site. Promote that exact email using the operator command on the host. The signed-in account can then manage editorial records and user roles.

```sh
npm run admin:grant -- your-account@example.com
```

6. To publish current match summaries, set **CRICKET_PROVIDER=cricketdata** and **CRICKET_API_KEY**. Set **SYNC_INTERVAL_MINUTES** according to your quota and required coverage. Each sync may request multiple pages. Ingestion logs report consumed quota and provider errors. The server also supports a one-off `npm run sync`. The provider's current-matches response supplies innings totals. Delivery-level historical charts use Cricsheet records. Confirm your plan's coverage, attribution and permitted redistribution before publishing. [API documentation](https://cricketdata.org/how-to-use-cricket-data-api.aspx) · [Plans](https://cricketdata.org/pricing/) · [Terms](https://cricketdata.org/terms-of-use/)
7. To send password reset links, supply **SMTP_URL**, **MAIL_FROM** and **FRONTEND_URL**. Verify the sender with your mail service. For syndicated news links, set **NEWS_API_KEY** to a Guardian Open Platform key appropriate to the deployment. The news job imports article metadata and original links hourly. Editors can also publish licensed summaries. [Guardian access and licensing](https://open-platform.theguardian.com/access/)
8. Check **/health** for process liveness and **/ready** for database readiness. Open the landing page in a private window. Create an account, check the operating mode at **/api/v1/status**, open an imported match, save a player and refresh. With an editorial account, publish an article and check the news page and audit log.

## Enable Google sign-in and profile photos

In Google Cloud, configure the OAuth consent screen for CricIQ and create an OAuth client of type **Web application**. Under **Authorized JavaScript origins**, add the exact HTTPS origin your users open. For development, add `http://localhost` and `http://localhost:5174`. While the Google app is in testing, add the Google accounts that will try it as test users. [Google web client setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)

Set **GOOGLE_CLIENT_ID** to the resulting client ID in **criciq/.env** or in your hosting environment, then restart CricIQ. Sign in with Google and check the top-right avatar. An existing password user can open **Account** and connect the Google account with the same email. CricIQ displays initials when the account has no photo or the image cannot load. Email/password sign-in works immediately without Google configuration. Use the deployed HTTPS origin to test Google sign-in from a phone.

The MongoDB lease coordinates provider polling. The supplied deployment targets a single Node process. Cross-replica WebSocket fan-out and shared rate limiting require additional deployment work before scaling horizontally.

## Container deployment

The Dockerfile builds the web client and serves it with Express. Compose binds the app to loopback for a host-level TLS reverse proxy. Its MongoDB service has persistent disk storage on an internal Docker network. Create **.env** first. From **criciq** run the following.

```sh
docker compose up -d --build
docker compose exec app npm run migrate
docker compose exec app npm run import -- data/historical
```

Configure TLS and proxy the public hostname to port 4300. JSON import works in the Node image. CSV conversion uses Python on the operator's machine. The hosted and container configurations were prepared locally. A cloud deployment and a Docker build require verification in the target environment.

## Credentials and migration

Use fresh credentials when switching from either legacy app. Rotate any credentials previously exposed in a repository through the respective provider's control panel. Changing the signing secret invalidates access tokens. To revoke all sessions as part of incident response, invalidate the refresh-token collection in the intended database using your established operational process.

Keep a verified backup before migration. The operator can use MongoDB Database Tools with a connection configured for the intended cluster. Restrict archive access because backups include account data. Verify restoration into a separate database before replacing any service.

```powershell
mongodump --uri="$env:MONGODB_URI" --db=criciq --archive=criciq-backup.archive --gzip
mongorestore --uri="$env:MONGODB_URI" --archive=criciq-backup.archive --gzip --nsFrom="criciq.*" --nsTo="criciq_restore_check.*"
```

For existing CricStats/CricPulse accounts, export the legacy collection with **mongoexport --jsonArray**. Preview eligible bcrypt hashes and normalized emails first. The opt-in import inserts missing accounts with the user role. Promote trusted administrators separately. Existing CricIQ users and legacy source documents are preserved. Legacy saved IDs require manual identity reconciliation. Unverified score histories should enter through verified source imports.

```sh
node scripts/legacy-users.js /private/path/users.json
node scripts/legacy-users.js /private/path/users.json --apply
```

## ML service

The Node API can evaluate the checked-in model artifacts directly. The optional FastAPI process serves the chase model. Set **ML_SERVICE_URL** on the Node host only when using the separate service. The player estimator uses imported IPL batting innings in MongoDB.

```sh
python -m pip install -r ml-service/requirements.txt
python -m uvicorn app:app --app-dir ml-service --host 127.0.0.1 --port 8000
```

Train from the original Cricsheet IPL JSON ZIP. Both scripts save model version, archive fingerprint, chronological splits, baseline comparisons and evaluation results. The bundled models were trained with NumPy 2.4.6 and scikit-learn 1.8.0. Fetch the archive matching the recorded SHA-256 for exact dataset reproduction. Later releases will produce different evaluations. [Cricsheet downloads](https://cricsheet.org/downloads/)

```sh
python ml-service/train.py /path/to/ipl_json.zip
python ml-service/train-player.py /path/to/ipl_json.zip
```

## Troubleshooting

| Symptom | Check |
|---|---|
| MongoDB binary download blocked on first local start | Set **MONGOMS_SYSTEM_BINARY** to a local MongoDB 8 executable, or set **MONGODB_URI** to a running local/Atlas instance for demo mode. |
| Database unavailable or **/ready** returns 503 | Check database availability, network access, credentials and the signing secret. Check the database named by the selected mode. |
| Phone cannot reach the development URL | Connect both devices to the same Wi-Fi and use the Network URL printed by Vite. Permit the Node dev server on the computer's private network if your firewall blocks it. |
| Login succeeds then expires after deployment | Use HTTPS, ensure the public frontend origin matches **FRONTEND_URL**, and preserve cookies and the signing key across restarts. |
| No current scores or a stale snapshot | Check the provider key, the last ingest time, quota, and admin ingestion logs. An empty provider response is shown as empty coverage. |
| Local dev port already in use | Stop the previous dev process with Ctrl+C before starting demo or history mode. Default ports are 5174 for Vite and 4300 for the API. |
| Missing batting figures or DNA results | Import more matches in the selected format. Role-specific similarity also requires sourced role metadata. |
| Prediction service unavailable | Confirm the model artifact exists and is active. When **ML_SERVICE_URL** is configured, check its **/health** and model version. |

