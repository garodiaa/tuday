<p align="center">
  <img src="public/newlogo.png" alt="Tuday logo" width="144" />
</p>

<h1 align="center">Tuday</h1>

<p align="center"><strong>Make Every Teaching Day Count.</strong></p>

Tuday is a mobile-first workspace for private tutors to track classes, record tuition payments, and keep student notes in one place. Its name brings together **Tutor + Today**: a simple way to stay on top of everyday teaching.

When you teach several students, small details add up: which days you taught, what you covered, whether a payment arrived, and what to prepare next. Tuday keeps those records alongside each student's calendar, so you can pick up where the last class ended.

## What you can do

- **Track teaching days.** Mark completed classes on a monthly calendar and see how many days you taught each student.
- **Keep daily class notes.** Record topics covered, homework, or observations on a specific date.
- **Record payment dates.** Mark tuition received on the calendar. Payment tracking currently records a paid flag per date; it does not calculate balances or generate invoices.
- **Manage your students.** Add, rename, reorder, hide, restore, or delete students. Hiding a student preserves their sessions and notes.
- **Review the month.** See students together in a compact overview with editable date grids and monthly notes.
- **Keep student-specific reminders.** Save freeform notes and to-do text for each student.
- **Use it across devices.** Sign in with Google to access your Firestore-backed records, switch between light and dark themes, and install Tuday as a PWA on supported browsers.

## A typical teaching day

1. Sign in with Google and add your students.
2. Select a student and tap a date on their calendar.
3. Mark the class as taught, add a note, and record payment if received.
4. Use the overview to review the month and the notes area to prepare for the next class.

## Built with

| Layer                  | Technology                                        |
| ---------------------- | ------------------------------------------------- |
| Interface              | React 19, React Router, React Icons               |
| Styling                | Tailwind CSS 4, shadcn/ui, Radix UI, Lucide icons |
| Authentication         | Firebase Authentication with Google sign-in       |
| Data                   | Cloud Firestore                                   |
| Build and installation | Vite 7, vite-plugin-pwa                           |
| Hosting configuration  | Vercel                                            |

## Run locally

Use Node.js **22.12+** and npm, plus a Firebase project with a registered web app.

```sh
git clone https://github.com/garodiaa/tuday.git
cd tuday
npm ci
```

Copy `.env.example` to `.env` in the project root and fill in the Firebase web app configuration from your Firebase project settings:

```dotenv
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIRESTORE_BASE_PATH=users
```

In the Firebase console:

1. Enable **Authentication → Sign-in method → Google**.
2. Add `localhost` and your deployed hostname to Authentication's authorized domains as needed.
3. Create a Cloud Firestore database.
4. Publish the rules in [`firestore.rules`](firestore.rules) through the Firestore Rules editor. These rules restrict each user's records to their authenticated user ID.

Start the development server and open the URL printed by Vite:

```sh
npm run dev
```

Restart the development server after changing `.env`.

## Commands

| Command            | Purpose                                                              |
| ------------------ | -------------------------------------------------------------------- |
| `npm run dev`      | Start the development server                                         |
| `npm run build`    | Build the app, PWA manifest, and service worker into `dist/`         |
| `npm run preview`  | Preview the production build locally                                 |
| `npm run lint`     | Check the source with ESLint                                         |
| `npm run test:e2e` | Check desktop/mobile flows in Microsoft Edge with isolated test data |

## Data and project structure

By default, student documents live at `users/{uid}/students/{studentId}`. Each document holds the student's name and display order, visibility state, dated session records (`taught`, `topic`, `feePaid`), freeform to-do text, and monthly overview data.

`VITE_FIRESTORE_BASE_PATH` can change the collection prefix. If you change it, update the Firestore rules to match; the included rules cover the default `users/{uid}/…` structure.

```text
public/          Logo source, browser icons, and installable-app icons
scripts/         Logo asset generation
src/
  assets/        Optimized in-app logo
  components/    Calendar, navigation, notes, and session controls
  hooks/         Authentication and live student data
  lib/           Firebase initialization, environment, and date helpers
  pages/         Main teaching dashboard
  routes/        App routing
  services/      Student data operations
firestore.rules  Per-user database access rules
vite.config.js   Build and PWA configuration
```

## Deploy to Vercel

1. Import [garodiaa/tuday](https://github.com/garodiaa/tuday) into Vercel.
2. Set the same environment variables used in `.env` for the deployment environment.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Add the deployed hostname to Firebase Authentication's authorized domains and publish the Firestore rules to the configured Firebase project.

The included [`vercel.json`](vercel.json) routes requests through the app entry point. Environment variables are included at build time, so redeploy after changing them.

Once deployed over HTTPS, supported browsers can install Tuday through their **Install app** or **Add to Home Screen** option. The PWA includes browser, Apple touch, and Android maskable icons.

## Troubleshooting sign-in after a domain change

If Google sign-in reports `auth/unauthorized-domain`, add your new hostname in the Firebase project used by the deployment: **Authentication → Settings → Authorized domains → Add domain**. Enter only the hostname (for example, `your-app.vercel.app`), without `https://` or a path. Add each hostname used to access the app, including a `www` variant if applicable. Reload Tuday and sign in again after saving.

Changing the Vercel domain alone does not require changing `VITE_FIREBASE_AUTH_DOMAIN`; keep the auth domain from your Firebase web app configuration. Updating Firebase's authorized-domain list does not require a Vercel rebuild.

## Interface

Tuday uses shadcn/ui components in `src/components/ui`, with grey, orange, black, and white design tokens in `src/index.css`. The desktop sidebar becomes bottom navigation on mobile. Light and dark mode preferences are saved on the device.

`components.json` configures the component registry; add components with `npx shadcn@latest add <component>`. The `@/` alias points to `src/`.

Browser tests use Playwright with Microsoft Edge installed locally. They intercept authentication and database modules, so tests do not read or modify a real Firebase account. Screenshots and failure traces are written to the ignored `test-results/` directory.

## Logo assets

[`public/newlogo.png`](public/newlogo.png) is the source artwork. The app uses an optimized copy, with separate exports for the favicon, Apple touch icon, and PWA icons.

After replacing the source artwork, regenerate the assets from the project root in Windows PowerShell:

```powershell
./scripts/generate-logo-assets.ps1
```

## Feedback and contributions

To receive feedback through Google Forms, create and publish a form with a feedback field, then set `VITE_FEEDBACK_URL` to its respondent link in your local `.env` and Vercel environment variables. Restart the dev server or redeploy after changing it. Without a link, **Feedback** stays visible as a disabled placeholder.

The profile displays `appVersion` from `package.json` (currently `2.2`), independently of the npm package version.

## Search visibility

The service worker excludes `/sitemap.xml` and `/robots.txt` from its app-shell fallback so opening these URLs displays the actual documents. Run `npm run test:pwa` to verify this with an active production service worker and check that the app shell still opens offline. After deploying a service-worker update, reopen the homepage online to let the browser install it before retrying the sitemap.

The public address is https://tudayy.vercel.app/. Set `VITE_SITE_URL` if the production domain changes, then rebuild. The build generates a canonical URL, Open Graph and Twitter sharing metadata, WebApplication structured data, `robots.txt`, and `sitemap.xml`. The initial HTML contains public product information before JavaScript loads; student records remain behind sign-in and are never included in the sitemap or initial HTML.

After deployment, verify ownership of the site in [Google Search Console](https://search.google.com/search-console), submit `https://tudayy.vercel.app/sitemap.xml`, and request indexing of the homepage. Indexing and ranking are controlled by Google and are not guaranteed. Make sure Vercel deployment protection is disabled for the public production site.

## iPhone and iPad installation

Sign-in uses Firebase's Google popup flow. Blocked or cancelled popups show a retryable message on the welcome screen; a pending popup times out after 45 seconds. Authentication and initial record loading show recovery errors after 15 seconds instead of keeping the launch animation running indefinitely. Installed apps also offer a browser link if sign-in fails. Test Google authentication on a real installed iPhone app after deployment; automated tests mock the provider. Redirect sign-in is not enabled because Safari requires additional hosting/auth-domain configuration for that flow.

Student note drafts are kept separately in memory while switching students or tabs. Closing an edited class entry or signing out with unsaved drafts asks for confirmation. Reloading or closing a tab with edits requests the browser's unsaved-changes warning; drafts are not durable offline backups. Connection and save indicators show offline, saving, unsaved, failed, and saved states. Saves started while offline are blocked; a save already in flight can wait for reconnection.

Open Tuday in Safari, choose **Share → Add to Home Screen**, enable **Open as Web App** if shown, and tap **Add**. Installation help is also available on the welcome and profile screens. The app includes a 180px Apple touch icon, a standalone manifest with a stable app ID/start URL, safe-area spacing, and touch-friendly form text sizing.

Before a release, test on a real iPhone: install over HTTPS, open from the icon, sign in with Google, save a class and note, close and reopen, and check portrait/landscape layouts and the keyboard. An internet connection is needed for authentication and syncing. Desktop mobile emulation does not verify iOS installation or Google sign-in inside the installed app.

Report bugs or suggest improvements through [GitHub Issues](https://github.com/garodiaa/tuday/issues). For a bug report, include the steps to reproduce it, the expected behavior, and your browser or device. Before opening a pull request, run `npm run lint` and `npm run build`.
