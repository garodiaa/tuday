## EdLog

Mobile-first tutor/student session tracker built with:

- React + Vite
- TailwindCSS + DaisyUI
- Firebase Auth (anonymous) + Firestore
- React Router

### Setup

1. Create a local env file:

- Copy `.env.example` → `.env`
- Fill in your Firebase Web App config values

2. Install & run:

- `npm install`
- `npm run dev`

### Firebase / Firestore

The app reads config from Vite env vars (`VITE_*`).

Firestore data is stored under:

- Default: `users/{uid}/students`
- You can change this by setting `VITE_FIRESTORE_BASE_PATH` (see `.env.example`).

#### Firestore Security Rules

If you see “Missing or insufficient permissions”, publish rules like this (for the default path):

```txt
rules_version = '2';
service cloud.firestore {
	match /databases/{database}/documents {
		match /users/{uid}/students/{studentId} {
			allow read, write: if request.auth != null && request.auth.uid == uid;
		}
	}
}
```

### Deploy (Vercel)

- Import the GitHub repo into Vercel
- Add the same `VITE_FIREBASE_*` env vars in Vercel Project Settings → Environment Variables
- Build command: `npm run build`
- Output directory: `dist`
