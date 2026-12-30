<p align="center">
  <img src="public/newlogo.png" alt="Tuday logo" width="144" />
</p>

<h1 align="center">Tuday</h1>

<p align="center"><strong>Make Every Teaching Day Count.</strong></p>

<p align="center">
  <a href="package.json"><img src="https://img.shields.io/badge/version-2.2-FF5900?style=flat-square" alt="App version 2.2" /></a>
  <a href="https://tudayy.vercel.app/"><img src="https://img.shields.io/badge/Open_Tuday-FF5900?style=flat-square&amp;logo=vercel&amp;logoColor=white" alt="Open Tuday" /></a>
  <img src="https://img.shields.io/badge/PWA-installable-202020?style=flat-square&amp;logo=pwa&amp;logoColor=white" alt="Installable PWA" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-202020?style=flat-square&amp;logo=react&amp;logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-7-202020?style=flat-square&amp;logo=vite&amp;logoColor=646CFF" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-202020?style=flat-square&amp;logo=tailwindcss&amp;logoColor=06B6D4" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/shadcn%2Fui-202020?style=flat-square&amp;logo=shadcnui&amp;logoColor=white" alt="shadcn/ui" />
  <img src="https://img.shields.io/badge/Firebase-12-202020?style=flat-square&amp;logo=firebase&amp;logoColor=DD2C00" alt="Firebase 12" />
</p>

<p align="center">
  <a href="https://tudayy.vercel.app/">Live app</a> ·
  <a href="#run-locally">Local setup</a> ·
  <a href="#install-on-your-phone">Install on your phone</a> ·
  <a href="https://github.com/garodiaa/tuday/issues">Report an issue</a>
</p>

Tuday is a mobile-first workspace for private tutors to track classes, record tuition payments, and keep student notes in one place. Its name brings together **Tutor + Today**: a simple way to stay on top of everyday teaching.

When you teach several students, small details add up: which days you taught, what you covered, whether a payment arrived, and what to prepare next. Tuday keeps those records alongside each student's calendar, so you can pick up where the last class ended.

## At a glance

Built for independent tutors teaching online or in person. Sign in with Google, add a student, and record your first class—on your phone or computer.

## What you can do

- **Set weekly teaching days.** Choose optional weekdays when adding a student, or change them later with the student’s edit button. Matching calendar dates appear in light orange; only classes marked as taught count toward the monthly total. Clearing all weekdays removes the schedule highlight without changing class records.
- **Open straight to the calendar.** Switch students, browse months with fixed-position arrows, or jump back to today.
- **Track teaching days.** Mark completed classes and see how many days you taught each student. A small **৳ badge** marks payment received; a separate dot marks a class note.
- **Keep daily class notes.** Record topics covered, homework, or observations on a specific date.
- **Record payment dates.** Mark tuition received on the calendar. Payment tracking currently records a paid flag per date; it does not calculate balances or generate invoices.
- **Manage your students.** Add, rename, reorder, hide, restore, or delete students. Hiding a student preserves their sessions and notes.
- **Review the month.** See students together in a compact overview with editable date grids and monthly notes. Each student starts with 12 dates, and rows are added as they fill up. Clearing a date removes the class but keeps any note or payment on it.
- **Keep student-specific reminders.** Save freeform notes and to-do text for each student.
- **Use it across devices.** Sign in with Google to access your Firestore-backed records, switch between light and dark themes, and install Tuday as a PWA on supported browsers.
- **Protect unfinished work.** Keep note drafts while switching students or tabs, and confirm before discarding class edits or signing out with unsaved changes.
- **See connection and save status.** A compact header indicator shows online, offline, saving, saved, unsaved, and failed states beside the theme toggle.
- **Get started in English or Bangla.** The public homepage has an example calendar to try, an FAQ, and installation steps. English is the default at `/`; the Bangla version is at `/bn`. The signed-in workspace is in English.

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
| Quality checks         | ESLint, Playwright, production service-worker checks |

The app displays **version 2.2**, defined by `appVersion` in [`package.json`](package.json). This is separate from the npm package version. Update the version badge above when changing `appVersion`.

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
VITE_SITE_URL=https://tudayy.vercel.app
# Optional: add a Google Form respondent link when ready.
VITE_FEEDBACK_URL=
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
| `npm run test:pwa` | Build and verify sitemap/robots routing with an active service worker, plus offline loading of the app shell and workspace |

Browser tests require Microsoft Edge. They mock authentication and database boundaries, so they do not read or write a real Firebase account. The PWA check runs against a local production preview. Screenshots and traces are written to the ignored `test-results/` directory.

## Saving, drafts, and privacy

Student note drafts stay in memory while switching students or tabs. Closing an edited class entry or signing out with unsaved drafts asks for confirmation. Reloading or closing a tab with edits requests the browser’s unsaved-changes warning. Drafts are not durable backups and can be lost if the browser or operating system closes the app without a warning.

An internet connection is needed for Google sign-in and syncing records. Once records have loaded on a device, a copy is kept there so they can be read offline. Saves started while offline are blocked; an in-flight save is kept and sent after reconnecting. Signing out deletes the offline copy, and waits for unsent changes first.

Each save changes only the edited date or field, so edits from two devices do not overwrite each other’s classes.

Firebase Authentication handles Google sign-in, and Cloud Firestore stores teaching records under the signed-in account. The browser retains the sign-in session, theme preference, and, until sign-out, an offline copy of the records. Google Analytics is configured in [`index.html`](index.html), and Vercel Web Analytics counts page views in production builds through [`src/App.jsx`](src/App.jsx) (enable it under **Analytics** in the Vercel project); no custom analytics events containing student names or lesson notes are implemented.

## Data and project structure

By default, student documents live at `users/{uid}/students/{studentId}`. Each document holds the student's name and display order, visibility state, dated session records (`taught`, `topic`, `feePaid`), freeform to-do text, and monthly overview notes. Overview dates come from the session records; an `overview` field on older documents is no longer used.

The optional `teachingDays` field stores recurring weekdays as numbers (`0` = Sunday through `6` = Saturday). Existing records without this field have no default schedule. Changes apply to the calendar's recurring highlights across all months, without rewriting sessions or payment records.

`VITE_FIRESTORE_BASE_PATH` can change the collection prefix. If you change it, update the Firestore rules to match; the included rules cover the default `users/{uid}/…` structure.

```text
public/          Logo source, browser icons, and installable-app icons
scripts/         Logo asset generation and production PWA checks
src/
  assets/        Optimized in-app logo
  components/    Calendar, homepage, profile, notes, and shadcn UI components
  hooks/         Authentication, connection status, and live student data
  lib/           Firebase, environment, date helpers, and shared homepage copy
  pages/         Main teaching dashboard
  routes/        App routing
  services/      Student data operations
tests/           Workspace, draft protection, and authentication browser tests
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

Tuday uses shadcn/ui components in `src/components/ui`, with grey, black, white, and **#FF5900** orange design tokens in `src/index.css`. **Bitcount Prop Single** provides the dotted brand type; **DM Sans** keeps dates, student names, notes, and other reading text clear. The desktop sidebar becomes bottom navigation on mobile, with a persistent underline for the active section.

`components.json` configures the component registry; add components with `npx shadcn@latest add <component>`. The `@/` alias points to `src/`.

## Homepage languages

All homepage text, in both languages, lives in [`src/lib/landingContent.js`](src/lib/landingContent.js); keep the `en` and `bn` entries in the same shape. The install steps, which contain formatting, are in [`src/components/InstallSteps.jsx`](src/components/InstallSteps.jsx). The language comes from the address (`/` or `/bn`), and a visitor’s choice is remembered on their device.

The privacy page is at `/privacy` and `/bn/privacy`, with its text in the same file. Update it, including its date, whenever Tuday starts storing, sending, or measuring something new.

The build also writes a static file for each of these pages, with its own metadata and content for search engines and link previews, and lists them in the sitemap. [`vercel.json`](vercel.json) maps the addresses to the files. Bangla text uses **Anek Bangla**.

## Logo assets

[`public/newlogo.png`](public/newlogo.png) is the source artwork. The app uses an optimized copy, with separate exports for the favicon, Apple touch icon, and PWA icons.

After replacing the source artwork, regenerate the assets from the project root in Windows PowerShell:

```powershell
./scripts/generate-logo-assets.ps1
```

## Feedback and contributions

To receive feedback through Google Forms, create and publish a form with a feedback field, then set `VITE_FEEDBACK_URL` to its respondent link in your local `.env` and Vercel environment variables. Restart the dev server or redeploy after changing it. Without a link, **Feedback** stays visible as a disabled placeholder.

Report bugs or suggest improvements through [GitHub Issues](https://github.com/garodiaa/tuday/issues). Include the steps to reproduce the issue, expected behavior, and your browser or device. Before opening a pull request, run `npm run lint` and `npm run build`, plus relevant browser tests. Run `npm run test:pwa` for service-worker or installation changes.

Developed by [@garodiaa](https://github.com/garodiaa).

## Search visibility

The service worker excludes `/sitemap.xml` and `/robots.txt` from its app-shell fallback so opening these URLs displays the actual documents. Run `npm run test:pwa` to verify this with an active production service worker and check that the app shell still opens offline. After deploying a service-worker update, reopen the homepage online to let the browser install it before retrying the sitemap.

The public address is https://tudayy.vercel.app/. Set `VITE_SITE_URL` if the production domain changes, then rebuild. The build generates a canonical URL, Open Graph and Twitter sharing metadata, WebApplication structured data, `robots.txt`, and `sitemap.xml`. The initial HTML contains public product information before JavaScript loads; student records remain behind sign-in and are never included in the sitemap or initial HTML.

After deployment, verify ownership of the site in [Google Search Console](https://search.google.com/search-console), submit `https://tudayy.vercel.app/sitemap.xml`, and request indexing of the homepage. Indexing and ranking are controlled by Google and are not guaranteed. Make sure Vercel deployment protection is disabled for the public production site.

## Install on your phone

Tap **Add to Home Screen** on the welcome screen, in the workspace header, or in Profile. On Android (and desktop Chrome or Edge) this opens the browser’s install dialog. Apple doesn’t let websites trigger installation, so on iPhone and iPad the button shows the Share menu steps. The button is hidden when Tuday is already running as an installed app.

To install without the button:

**iPhone or iPad**

1. Open Tuday in Safari.
2. Tap **Share → Add to Home Screen**.
3. Enable **Open as Web App** if shown, then tap **Add**.

**Android**

1. Open Tuday in Chrome.
2. Open the three-dot menu.
3. Choose **Install app** or **Add to Home screen**, then confirm.

Tuday includes an Apple touch icon, Android maskable icons, a standalone manifest, and safe-area spacing for phones.

### Sign-in recovery

Google blocks sign-in from browsers built into apps such as Messenger, Facebook, and Instagram. Tuday detects common ones and asks the user to open the link in Safari or Chrome.

Sign-in uses Firebase's Google popup flow. Blocked or cancelled popups show a retryable message on the welcome screen; a pending popup releases the button after 45 seconds, and a sign-in completed after that still opens the workspace. Authentication and initial record loading show recovery errors after 15 seconds instead of keeping the launch animation running indefinitely. Installed apps also offer a browser link if sign-in fails. Test Google authentication on a real installed iPhone app after deployment; automated tests mock the provider. Redirect sign-in is not enabled because Safari requires additional hosting/auth-domain configuration for that flow.

Before a release, test on a real iPhone: install over HTTPS, open from the icon, sign in with Google, save a class and note, close and reopen, and check portrait/landscape layouts and the keyboard. An internet connection is needed for authentication and syncing. Desktop mobile emulation does not verify iOS installation or Google sign-in inside the installed app.
