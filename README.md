# Resonate — Deploy to the web (no command line needed)

This folder is a complete, ready-to-run React project. Follow these steps exactly.

## Step 1 — Put this folder on GitHub

1. Go to github.com and sign up (free) if you don't have an account.
2. Click the **+** icon top-right → **New repository**.
3. Name it `resonate-app`, leave it **Public**, click **Create repository**.
4. On the new repo page, click **uploading an existing file**.
5. Drag in **every file and folder from this project** (keep the folder
   structure — `src/`, `public/`, `package.json`, etc. all need to go in,
   not just App.js).
6. Click **Commit changes**.

## Step 2 — Deploy on Vercel

1. Go to vercel.com and sign up using your GitHub account (one click).
2. Click **Add New → Project**.
3. Pick the `resonate-app` repo you just created.
4. Vercel auto-detects it's a React app — leave all settings as default.
5. Click **Deploy**. Wait about a minute.
6. You'll get a live link like `resonate-app-yourname.vercel.app`.

## Step 3 — Use it on your phone

Open that link on your phone's browser. To make it feel like a real app:
- **iPhone (Safari):** tap the Share icon → "Add to Home Screen"
- **Android (Chrome):** tap the ⋮ menu → "Add to Home screen"

That's it — it'll have its own icon and open full-screen like an app.

## Notes

- Demo admin passcode: `9999`
- Demo member PINs: see the login screen dropdown (e.g. Adaeze = `1010`)
- Email/WhatsApp sending is drafted into an on-screen "outbox" only — it
  doesn't send real messages yet. That needs a backend service connected
  with real credentials (e.g. SendGrid for email, Twilio for WhatsApp),
  which is a separate setup step for later.
