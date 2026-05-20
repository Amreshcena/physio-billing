# Recommended Improvements

## 🔒 Security & Auth
- **Export/Import backup** — allow downloading all data as a JSON file and re-importing it (essential since localStorage is wiped if browser data is cleared)
- **PIN lock on re-open** — auto-lock after 30 min of inactivity, requiring a 4-digit PIN (not full re-login) — good for phone use
- **Username change** — currently only password can be changed in-app; add username edit too

## 💾 Data & Storage
- **IndexedDB instead of localStorage** — localStorage has a ~5 MB limit; IndexedDB supports much larger datasets and is more robust for long-term use
- **Cloud sync** — optional Firebase/Supabase backend so data is backed up and accessible across devices
- **CSV / Excel export** — export bill history as a spreadsheet for accounting
- **Auto-backup reminder** — remind user to export data every 30 days

## 🧾 Billing
- **Bill editing** — currently bills can only be deleted, not edited after saving
- **Duplicate bill detection** — warn if a bill for the same patient on the same date already exists
- **Partial payment tracking** — mark bills as Partial / Pending / Paid with payment date
- **GST / tax field** — optional tax percentage applied to services
- **WhatsApp share** — share a bill summary directly via WhatsApp Web API

## 📊 Reports & Analytics
- **Dashboard tab** — show monthly revenue chart, top patients, session count this month
- **Patient history view** — tap a patient chip to see their full billing history
- **Year-end summary** — total revenue, sessions, top patient for the year

## 🖨 Print / PDF
- **True PDF export** — use `jsPDF` + `html2canvas` for in-browser PDF download (no print dialog)
- **Signature upload** — allow uploading a signature image file directly (base64 stored in settings) instead of a URL path

## 📱 UX / Mobile
- **Bottom navigation bar** — on mobile, a fixed bottom nav is more thumb-friendly than a top horizontal scroll
- **Swipe to delete** — swipe left on a bill row to reveal a delete button (mobile gesture)
- **Dark mode** — toggle for low-light use
- **Haptic feedback** — on save/delete actions (mobile web vibration API)
- **Keyboard shortcuts** — Ctrl+S to save bill, Ctrl+P to print (desktop)

## 🔧 Tech
- **TypeScript** — add type safety across all utils and components
- **Vite instead of CRA** — Create React App is deprecated; migrating to Vite gives faster builds and HMR
- **React Query / Zustand** — replace manual localStorage refresh pattern with a proper state manager
- **Unit tests** — add Jest tests for helpers.js and billRenderer.js (the most critical business logic)
