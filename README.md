# CricIQ cricket intelligence and analytics

Start the customized web and mobile application from this workspace in PowerShell.

```powershell
npm run setup
npm run dev
```

Open the Local URL printed in the terminal. On a phone connected to the same Wi-Fi, open the Network URL. The default development port is **5174**. The demo stores data locally and needs no provider account. To explore real cricket, stop the demo and run **npm run dev:history**. This loads 23 verified matches across IPL, Test, ODI and T20I into a separate local database.

Production setup uses **criciq/.env** or the host's secret settings. The template in **backend/.env.example** lists the same variables. Both root and backend npm startup commands launch the unified code in **criciq**.

- [Application guide](criciq/README.md)
- [Deployment and external accounts](criciq/docs/DEPLOYMENT.md)
- [Feature coverage, limitations and verification](criciq/docs/VERIFICATION.md)
- [API specification](criciq/docs/openapi.json)
