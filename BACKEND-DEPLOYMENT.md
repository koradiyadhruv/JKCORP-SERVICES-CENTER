# Visitor analytics and inquiry/booking backend deployment

The Flask API is deployable on Render using the repository-root `render.yaml` Blueprint. It configures the `backend/` service, Gunicorn, health check, generated admin token, CORS for GitHub Pages, and a persistent disk for the SQLite database.

## Deploy
1. Sign in to Render with the GitHub account that can access this repository.
2. Choose **New + → Blueprint** and select `koradiyadhruv/JKCORP-SERVICES-CENTER`.
3. Review the `jkcorp-api` service and persistent disk in `render.yaml`, then apply the Blueprint. The configured plan may have a charge; confirm current Render pricing before applying.
4. Copy the service HTTPS URL from Render and test `<service-url>/api/health`.
5. Set the website's `jkcorp-api-url` meta tag in `index.html` to that service URL (no trailing slash), then commit. Do not put the generated `ADMIN_TOKEN` in frontend files.

## API endpoints
- `GET /api/health`: health check.
- `POST /api/visits` / `GET /api/visits`: visitor event and public aggregate counters.
- `POST /api/inquiries`: submit a customer inquiry.
- `POST /api/bookings`: submit a booking request (not a confirmed appointment).
- `/api/admin/*`: protected endpoints; use the generated `ADMIN_TOKEN` only on a trusted admin device.

Render provisioning and GitHub Pages publication require account/repository authorization and must be completed from their dashboards. SQLite persistence depends on the configured persistent disk; keep the disk attached when redeploying.
