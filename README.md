# JM Physiotherapy – Billing App (React PWA)

A fully offline-capable, installable billing management app for JM Physiotherapy Home Care.

---

## Project Structure

```
physio-pwa/
├── public/
│   ├── index.html          # HTML shell with PWA meta tags
│   ├── manifest.json       # PWA manifest (name, icons, theme)
│   ├── sw.js               # Service worker (offline caching)
│   ├── icon-192.png        # App icon (192×192) — ADD YOUR OWN
│   └── icon-512.png        # App icon (512×512) — ADD YOUR OWN
├── src/
│   ├── index.js            # React entry point
│   ├── App.js              # Root component (nav, routing, auth gate)
│   ├── index.css           # All global styles (exact original design)
│   ├── components/
│   │   ├── Toast.jsx       # Toast notification
│   │   ├── Modal.jsx       # Reusable overlay modal
│   │   ├── ServiceRow.jsx  # Service line item in entry form
│   │   └── InstallBanner.jsx  # PWA install prompt banner
│   ├── views/
│   │   ├── LoginView.jsx   # Login screen
│   │   ├── EntryView.jsx   # New bill entry form
│   │   ├── DailyView.jsx   # Daily bills list + view/delete
│   │   ├── MonthlyView.jsx # Monthly invoice generator
│   │   └── SettingsView.jsx # Settings + patients + password
│   ├── hooks/
│   │   ├── useToast.js     # Toast state management hook
│   │   └── usePWAInstall.js # PWA install prompt hook + SW registration
│   └── utils/
│       ├── helpers.js      # Date formatters, toWords, constants
│       ├── auth.js         # Login / logout / changePassword (SHA-256)
│       ├── storage.js      # localStorage CRUD for bills/patients/settings
│       └── billRenderer.js # HTML generators for daily & monthly bills
├── netlify.toml            # Netlify deploy config (SPA routing)
├── vercel.json             # Vercel deploy config (SPA routing)
└── package.json
```

---

## Quick Start (Local)

```bash
cd physio-pwa
npm install
npm start
# Opens http://localhost:3000
```

---

## Default Login

| Field    | Value        |
|----------|-------------|
| Username | `admin`      |
| Password | `physio2024` |

**Change your password immediately** in Settings → Change Password after first login.

Passwords are stored as SHA-256 hashes in `localStorage` — never in plain text.

---

## Add App Icons

Add two PNG icons to `public/`:
- `icon-192.png` (192×192 px)
- `icon-512.png` (512×512 px)

Use a teal background (`#095f5f`) with "JM" text to match the app theme.
Free tool: https://www.pwabuilder.com/imageGenerator

---

## Deploy to Netlify (Free, Recommended)

1. Push the project to a GitHub repository
2. Go to https://app.netlify.com → "Add new site" → "Import from Git"
3. Select your repo
4. Build command: `npm run build`
5. Publish directory: `build`
6. Click **Deploy site**

Your app will be live at `https://your-site-name.netlify.app` in ~2 minutes.
Netlify gives you a free HTTPS URL — required for PWA install to work.

### Custom domain (optional)
In Netlify → Domain settings → Add custom domain.

---

## Deploy to Vercel (Alternative)

```bash
npm install -g vercel
cd physio-pwa
vercel --prod
```

Or connect via https://vercel.com/new

---

## PWA Installation

Once deployed on HTTPS:

**On Android (Chrome):**
- Open the app URL → tap the "Install" banner or browser menu → "Add to Home Screen"

**On iPhone (Safari):**
- Open the URL in Safari → Share button → "Add to Home Screen"

**On Desktop (Chrome/Edge):**
- Click the install icon in the address bar, or use the in-app banner

---

## Features

- ✅ **Login screen** with single-user auth (SHA-256 hashed password)
- ✅ **New Bill Entry** — date, patient, services, auto bill numbering
- ✅ **Daily Bills** — filter by patient/month, view, print, delete
- ✅ **Monthly Invoice** — auto-generated from daily entries, printable
- ✅ **Settings** — clinic info, default services, patient management
- ✅ **Change Password** — in-app password update
- ✅ **PWA** — installable on phone/desktop, works offline
- ✅ **Print / PDF** — professional A4 bill layout with color headers
- ✅ **All data in localStorage** — no server required, fully private

---

## Recommendations for Future Improvements

See IMPROVEMENTS.md for a detailed list.
