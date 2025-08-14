## Project Title
My Mobile App (PWA) — Notes CRUD + Auth + Cat Facts

## Overview
A mobile-friendly web application built with HTML/CSS/JS, Firebase (Auth + Firestore), and a third-party API. It supports user authentication (email/password and Google), CRUD for personal items, and integrates the public Cat Facts API. The app is responsive and installable as a Progressive Web App (PWA).

## Requirements Mapping
- Authentication: Firebase Auth (email/password + Google)
- CRUD: Firestore collection `users/{uid}/items`
- Third-party API: `https://catfact.ninja/fact`
- Responsive/mobile-friendly: Fluid layout, touch-friendly controls, PWA shell

## System Architecture
- Client (PWA): `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`
- Firebase:
  - Auth: Session state, Google provider
  - Firestore: User-scoped `items` collection
- Third-party API: Cat Facts fetched client-side

Flow:
1. User opens app → Service Worker caches shell → Manifest enables install
2. Auth state checked → Shows auth form or app view
3. On sign-in → Firestore listener subscribes to `users/{uid}/items`
4. CRUD actions write to Firestore; UI updates via realtime snapshots
5. Cat Fact button fetches from external API and renders text

## Technology Stack
- Frontend: Vanilla HTML/CSS/JavaScript (ES modules)
- Hosting: Any static server (e.g., `python3 -m http.server`)
- Authentication: Firebase Auth (Email/Password, Google)
- Database: Cloud Firestore
- PWA: Web App Manifest + Service Worker (cache-first shell)

## Database Design
- Collections:
  - `users/{uid}/items`
    - Fields: `title` (string), `note` (string), `createdAt` (timestamp)
- Security (recommended):
  - Only authenticated user can read/write their own `items`
  - Example Firestore rules:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/items/{itemId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## UI Overview (Screenshots)
Place screenshots into `docs/screenshots/` and reference below:
- Auth screen: `screenshots/auth.png`
- Items list: `screenshots/list.png`
- Add item: `screenshots/add.png`
- Cat fact: `screenshots/catfact.png`

## Build & Run
- Configure Firebase:
  - Copy `mobile-app/firebase-config.sample.js` to `mobile-app/firebase-config.js`
  - Set your values from the Firebase Console
  - Enable Email/Password and Google providers; create Firestore database
- Serve locally (from repo root):

```bash
python3 -m http.server 8000
```

- Open: `http://localhost:8000/mobile-app/`

## Testing Strategy & Logs (excerpt)
- Auth: sign up, sign in, sign out, Google sign-in
- CRUD: create, list (realtime), update, delete; persistence across reloads
- API: fetch cat fact, handle network errors
- PWA: service worker installs, offline shell loads

Example manual test log:

```text
[Auth] Sign up with new email → Success → Redirect to app view
[CRUD] Add item "Test" → Appears at top with timestamp → Success
[CRUD] Edit item title to "Updated" → UI reflects change → Success
[CRUD] Delete item → Removed from list → Success
[API] Click "Get Cat Fact" → Fact appears → Success
[PWA] Toggle network offline → App shell loads → Items cached via SW only if previously fetched
```

## Risks & Mitigations
- Missing Firebase config → App loads but auth fails → Provide sample config and docs
- Firestore rules → Provide recommended rules in docs
- PWA installability requires valid icons → Provided placeholders

## Project Reflections
- Why vanilla stack: fast to load, minimal dependencies
- Trade-offs: client-only limits; serverless favours speed over custom server logic
- Future work: offline mutation queue; unit tests; theming; pagination