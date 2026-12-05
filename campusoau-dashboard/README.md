# CampusOAU Dashboard (Next.js, JavaScript)

```bash
npm install
# .env.local:
# BACKEND_API_URL=http://localhost:5001
# NEXT_PUBLIC_FIREBASE_API_KEY=...
# NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
# NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
# NEXT_PUBLIC_FIREBASE_APP_ID=...
npm run dev      # http://localhost:3000
```
Start the Express backend on port 5001 first. Browser -> Next.js route handlers -> backend.
Enable Google as a sign-in provider in Firebase Authentication, add the dashboard host to Firebase's authorized domains, and copy the Firebase web app configuration into `.env.local`. For local development, open the dashboard at `http://localhost:3000`; if you use `127.0.0.1`, add `127.0.0.1` to Firebase Authentication's authorized domains as well. Add your deployed dashboard host before testing Google sign-in in production. `NEXT_PUBLIC_FIREBASE_PROJECT_ID` must match the project used by the backend Firebase Admin credentials.
The backend verifies Google ID tokens and owns users, passwords, email OTPs, event data, and role permissions. The dashboard sends requests through same-origin Next.js route handlers; it does not use mock records or a separate Prisma database.
Organizer signup sends an email OTP and completes the existing backend organizer onboarding. Admin accounts must be provisioned by an administrator. The login page uses the existing backend role policy.
Password recovery requires `RESEND_API_KEY` on the backend. The backend Firebase Admin credentials must also belong to the same Firebase project; keep those private and never put them in the dashboard `.env.local`.
The CampusOAU JWT lives only in an HttpOnly cookie; the backend decides every 401/403.
