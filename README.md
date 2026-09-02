# EdLog

Mobile-first tutor/student session tracker built with:

- React + Vite
- TailwindCSS + DaisyUI
- Firebase Auth (Google sign-in) + Firestore
- React Router (PWA-ready)

## Features

- **Calendar** — tap any date to open the session editor:
  - Mark the day as **Taught** and add a topic/note (shows as a green day + dot)
  - **Fees** button to mark salary given — a dollar icon appears on that date
  - Monthly "Days Taught" counter
- **Overview** — per-student 4×4 date grid for the month, plus a monthly note
- **Students** — manage your student list:
  - Add, rename, and delete students
  - **Drag the handle** to reorder students in any sequence you like
  - **Hide/unhide** inactive students: hidden students disappear from the
    dashboard and overview (their data stays safe) and can be restored anytime
    from the Hidden Students section
- **Notes** — a private reminders/todo note per student
- Dark mode toggle, smooth animations, and an installable PWA

## Data model

Each student is a Firestore document with:

| Field           | Purpose                                            |
| --------------- | -------------------------------------------------- |
| `name`          | Display name                                       |
| `order`         | Custom sort position (drag to reorder)             |
| `hidden`        | `true` when archived/hidden from the dashboard     |
| `sessions`      | Map of `YYYY-MM-DD` → `{ taught, topic, feePaid }` |
| `todo`          | Notes/reminders text                               |
| `overview`      | Per-month date-grid values                         |
| `overviewNotes` | Per-month note text                                |

## Setup

1. Create a local env file:
   - Copy `.env.example` → `.env`
   - Fill in your Firebase Web App config values

2. Install & run:
   - `npm install`
   - `npm run dev`

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build (also generates the service worker)
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint

## Firebase / Firestore

The app reads config from Vite env vars (`VITE_*`).

Firestore data is stored under:

- Default: `users/{uid}/students`
- You can change this by setting `VITE_FIRESTORE_BASE_PATH` (see `.env.example`).

Enable **Google** as a sign-in provider in Firebase Console → Authentication.

### Firestore Security Rules

If you see "Missing or insufficient permissions", publish rules like this (for the default path):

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

## Deploy (Vercel)

- Import the GitHub repo into Vercel
- Add the same `VITE_FIREBASE_*` env vars in Vercel Project Settings → Environment Variables
- Build command: `npm run build`
- Output directory: `dist`
