## Firebase FCM

- The service account and `FIREBASE_PROJECT_ID` must both belong to `event-63391`.
- For local development, put the Firebase Admin JSON file at `config/firebase-service-account.json`. The ignored `.env` should set `FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json` and `FIREBASE_PROJECT_ID=event-63391`. Start the backend from `campus-backend` with `npm run dev`. The credential file is ignored by Git; never commit it.
- For Render, open the backend Web Service's **Environment** settings and add `FIREBASE_SERVICE_ACCOUNT` with the complete raw JSON from the Firebase Admin service-account file, plus `FIREBASE_PROJECT_ID=event-63391`. The value must be the JSON contents, not a local file path. Save and redeploy. Do not put credential contents in `.env.example`, source code, or chat.
- Never use or commit `firebase-base64.txt`; revoke any service-account key that was committed or shared, then create a replacement.
- `services/notification.service.js` sends FCM pushes through the client initialized in `config/firebase.js`, so both credential sources are handled automatically.
- The service account needs permission to send Firebase Cloud Messaging messages.
- The backend reads FCM registration tokens from each user's `fcmTokens` array. The mobile app or web dashboard must register its token with `POST /api/notifications/register-token`.

## Event review and dashboard AI

- Organizers create events with `approvalStatus: "pending"`; those events are not published until an admin approves them. Admin-created events are published immediately unless `saveDraft: true` is sent.
- An organizer edit returns the event to pending review and hides it from the public directory until it is approved again. Existing events without an `approvalStatus` remain compatible: published events are treated as approved and unpublished events as drafts.
- Admin event review uses `GET /api/admin/events?status=pending` and `PATCH /api/admin/events/:id/review` with `{ "action": "approve" }` or `{ "action": "reject", "note": "..." }`.
- Admins can verify an organizer separately from verifying their email with `PATCH /api/admin/users/:id/verify` and `{ "verified": true }`. Organizer verification does not alter email verification or login access.
- The AI features use `config/ai-router.json` for ordered `fast` and `smart` model fallbacks. Set any provider keys from `.env.example`; `OPENAI_AI` remains supported as a legacy fallback for `OPENAI_API_KEY`. Provider/model status is available to admins at `GET /api/ai/health`; it never returns API keys.
- `GET /api/ai/digest` returns an AI summary built from live, role-scoped dashboard counts. Organizers only receive their own event data.
- `POST /api/ai/rag` retrieves current events and venue data from MongoDB before answering. Organizers receive only their own event records; admins receive dashboard-wide event and organizer summaries.
- `POST /api/ai/describe` generates an event description, `POST /api/ai/draft-event` turns organizer notes into a validated draft, and `GET` or `POST /api/ai/search` supports natural-language event search.

## Campus venues and images

- Set `GEOAPIFY_API_KEY` on the backend. `GET /api/venues/search-places?q=...` and `GET /api/venues/reverse-geocode?lat=...&lng=...` return only verified results inside the configured OAU bounds in `config/campus.config.js`.
- The venue form stores the coordinates from a selected Geoapify result in React state; admins never type coordinates. Venue create/update accept the selected `lat`/`lng` and validate them against OAU bounds before writing the existing GeoJSON `Venue` model. Saving does not make a second Geoapify request, so a Geoapify lookup failure cannot break the save step.
- Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` on the backend. Authorized admins and organizers request `POST /api/uploads/signature` with `{ "kind": "venue" }` or `{ "kind": "event" }`, then upload directly to the returned Cloudinary folder. The API secret is never sent to the browser. Event posters are stored as `coverImage` plus their Cloudinary public ID.
- Walking graph edges use `Path` records. Admins can add a verified edge with `POST /api/navigation/paths`; authenticated users can request the shortest existing graph path with `GET /api/navigation/route?from=<venueId>&to=<venueId>`. No graph edges are fabricated when a venue is added.
