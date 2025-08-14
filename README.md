# My Mobile App (PWA)

A mobile-friendly web app using HTML/CSS/JS + Firebase Auth/Firestore. Features auth, CRUD, Cat Facts API, and PWA support.

## Quick Start
1. Copy `mobile-app/firebase-config.sample.js` → `mobile-app/firebase-config.js` and fill values from Firebase Console.
2. Enable Email/Password and Google providers in Firebase Auth. Create Firestore DB.
3. Serve locally from repo root:

```bash
python3 -m http.server 8000
```

4. Open `http://localhost:8000/mobile-app/`.

## Docs
See `docs/TECHNICAL_DOCUMENTATION.md` and `docs/TESTING_LOGS.md`.
