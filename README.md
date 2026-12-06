# GATE 2027 Study Tracker

A mobile-first, offline-first Progressive Web App for GATE Civil Engineering preparation.

## Features
- Daily and weekly study-hour dashboard
- Quick study-session logging
- Subject-wise topic status (Not started / In progress / Completed / Revise)
- Lecture, concept study, PYQ, revision, mock-test and analysis activity categories
- Weekly target and deficit calculation
- 12-week activity heatmap and weekly history
- Mock-test score and accuracy log
- JSON backup/restore and CSV export
- Offline support through a service worker

## Install on Android
A PWA must be served from HTTPS (or localhost) for installation and offline service-worker support. The simplest route:
1. Extract this ZIP.
2. Upload the files to a static HTTPS host such as GitHub Pages, Netlify, or Cloudflare Pages.
3. Open the HTTPS URL in Chrome on your iQOO.
4. Chrome menu (⋮) → **Install app** or **Add to Home screen**.
5. Launch it from the home screen.

You can also preview `index.html` locally, but installing as a PWA and offline caching require HTTPS.

## Data storage
Study data is stored in browser `localStorage` on the device/browser profile. It is not uploaded to a server. Clearing Chrome site data, uninstalling/resetting the browser, or switching phones can remove it. Use **Settings → Export backup** regularly and import the JSON on a new device/browser.

## Notes
- Default weekly target: 21 hours; daily target: 3 hours.
- Edit targets under Settings.
- Default topic lists are a starting checklist; customise them in the app by updating statuses. The subject list is a practical GATE CE tracker, not a claim that it exactly mirrors the latest official syllabus.
- No login, cloud sync, analytics, or third-party services.
