DUKAANBUDDY - INSTALLABLE MODULE (PHONE + LAPTOP, WORKS OFFLINE)

Voice/typed udhaar ledger (English + Tamil), customer dashboard, daily totals,
purchase list, backup/restore. Installable like an app (PWA). No build step.

FILES
  assistant.html / dashboard.html / purchase.html   the three screens
  script.js  style.css                              shared logic + responsive styling
  manifest.webmanifest  sw.js  icons/               app install + offline support
  serve.py  start-windows.bat  start-mac-linux.sh   one-click laptop launcher

RUN ON LAPTOP (easiest)
  Windows : double-click start-windows.bat      (needs Python 3 installed)
  Mac/Linux: ./start-mac-linux.sh
  Browser opens http://localhost:8000/assistant.html  (use Chrome or Edge for voice)
  Click "Install app" in the header (or the install icon in the address bar)
  to get a desktop app window.
  Alternative: VS Code + Live Server extension -> open assistant.html.

USE ON PHONE (as a real app)
  Phones need HTTPS for the microphone and for installing. Put this folder on any
  free HTTPS static host, e.g.:
    - Netlify Drop (app.netlify.com/drop): drag the folder in, get a link
    - GitHub Pages / Cloudflare Pages / Vercel
  Then open the link on the phone:
    Android Chrome: menu -> Install app / Add to Home screen
    iPhone Safari : Share -> Add to Home Screen
  After the first visit it opens offline. Typing always works; voice needs internet
  (the browser's speech service) and works best in Android Chrome.
  (Opening the laptop's http://192.168.x.x link on the phone works for typing and
  the dashboard, but not for mic/install because it is not HTTPS.)

WHAT'S NEW IN THIS VERSION
  - Installable app + offline (service worker), app icons, home-screen shortcuts
  - Phone layout: bottom tab bar, big tap targets, no iOS zoom-on-focus, safe areas
  - Laptop layout: wide cards, sticky header
  - Dashboard: customer search; add Credit / Payment manually (no voice needed)
    inside the customer dialog; overpayment blocked; Undo last entry
  - Dashboard: customer form now has an optional Phone number (instead of Tamil name);
    add/edit the number later inside the customer dialog; tap it to call; searchable
  - Gibberish commands now say "I could not understand" (not "customer not found")
  - No auto-speak on page load

FULL VOICE OPERATION (new)
  Tap the mic once, then just talk. The assistant speaks each question and re-opens the mic
  by itself (tick/untick "Hands-free" under the reply box).
    You: "Add customer"            Bot: "What is the customer's name?"
    You: "Suresh"                  Bot: "Add new customer Suresh? Say yes or no."
    You: "Yes"                     Bot: "Customer Suresh added."

    You: "Add credit"              Bot: "Which customer?"
    You: "Ramesh"                  Bot: "How much credit for Ramesh?"
    You: "Two fifty"  / "250"      Bot: "Add credit of Rs250 for Ramesh? Say yes or no."
    You: "Yes"                     Bot: "Saved. Ramesh's new pending balance is ..."
  Also works: "Ramesh paid" (asks amount), "Balance" (asks whose), "Add 250 credit to Ramesh".
  Say "cancel" / "no" at any time to stop. Tamil: choose தமிழ் in the language box
  (சரி = yes, வேண்டாம் = no). Spoken replies need a voice installed on the device.

TEST COMMANDS (typed or spoken)
  Add customer | Add credit | Record payment | Add customer Ramesh -> yes
  Add 250 credit to Ramesh -> yes | Ramesh paid 100 -> yes | Ramesh balance
  Show today's summary | Add rice to purchase list | Show purchase list

DATA
  Stored in this browser/device only (localStorage); phone and laptop do NOT sync.
  Use Dashboard -> Download Backup regularly, and Restore Backup to move data between
  devices. Clearing site data erases it.

UPDATING: if you edit any file, change CACHE_VERSION in sw.js so installed apps refresh.
