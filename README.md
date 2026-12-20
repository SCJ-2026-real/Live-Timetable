# Live Timetable

A simple, installable class timetable that tells you **what's on right now, where, and what's next**. No accounts, no backend, no build step: just a handful of static files you can host for free on GitHub Pages.

- **Live "Right now" card** with room, teacher, time left and a progress bar
- **"Next up"** card that rolls over to tomorrow (or Monday) automatically
- **Week view** with a tab for each day
- **Batch support**: students type their roll number once and get their own lab/tutorial sessions
- **Installable** on iPhone, Android and desktop, and **works offline**
- **Light and dark mode**, following the device setting
- **One file to edit**: everything lives in [`config.js`](config.js)

---

## Quick start

1. **Get the code**: click *Use this template* on GitHub (if enabled), or fork / clone the repo.
2. **Edit [`config.js`](config.js)**: replace the sample data with your own (see [Customising](#customising)).
3. **Preview locally** (optional):
   ```bash
   python3 -m http.server 8000
   # then open http://localhost:8000
   ```
   Any static server works (`npx serve`, VS Code Live Server, etc.). Just opening `index.html` by double-click also works for a quick look, but offline/install features need `http://localhost` or HTTPS.
4. **Publish** with [GitHub Pages](#deploying-on-github-pages) and share the link.

---

## Customising

All changes go in **`config.js`**. It's plain JavaScript with comments explaining each part. The file has five sections:

### 1. Branding

```js
app: {
  title: "Example University",
  subtitle: ["Department of Computer Science", "Class Timetable · Semester 1"],
  badge: "LT",          // shown when there's no logo
  logo: "",             // optional, e.g. "assets/logo.png"
  accent: "#2563eb",    // main colour
  use24h: false,        // true = 14:30, false = 2:30 PM
  footer: "Effective 01-01-2027\nClass incharge: Prof. Alex Morgan."
}
```

To use a logo, add the image to the repo (for example `assets/logo.png`) and set `logo: "assets/logo.png"`.

### 2. Subjects

```js
subjects: {
  MATH: { name: "Mathematics", teacher: "Prof. Alex Morgan", color: "#f5b301" },
  PROGL: { name: "Programming Lab", teacher: "", color: "#16b8b0" }
}
```

The key (`MATH`) is a short ID you'll reuse in the schedule. Optionally add `type: "Tutorial"` (or any label) to override the default tag, which is *Lecture* for normal classes and *Practical* for batch sessions.

### 3. Rooms *(optional)*

Rooms display as `Room 101` by default. Give any room a custom label:

```js
rooms: { "LAB-1": "Computer Lab 1", "Online": "Online" }
```

### 4. Batches *(optional)*

If your class splits into groups for labs or tutorials, define a **batch set**. You can have as many sets as you need (for example, one with 3 lab batches and another with 2 tutorial batches):

```js
batchSets: {
  lab: {
    label: "Lab sessions",
    batches: [
      { name: "Batch 1", from: 1,  to: 20 },
      { name: "Batch 2", from: 21, to: 40 },
      { name: "Batch 3", from: 41, to: 60 }
    ]
  }
}
```

`from` / `to` are roll-number ranges. They're optional, but if present, students can type their roll number and every set is selected for them automatically. Delete the whole `batchSets` block if your class never splits.

### 5. Weekly schedule

Days are `mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`. Leave a day out to mean "no classes". Times are **24-hour** `"HH:MM-HH:MM"`.

```js
schedule: {
  mon: [
    // A normal class
    { time: "08:30-09:30", subject: "MATH", room: "101" },

    // A break
    { time: "10:30-11:00", break: true },

    // A batch split: one entry per batch, in the same order as the batch set.
    // Use null for a batch that has nothing in that slot.
    { time: "11:00-13:00", split: "lab", sessions: [
        ["PROGL", "LAB-1"],
        ["PHYL",  "LAB-2"],
        ["WORK",  "WS-1"]
    ] }
  ]
}
```

> **Mistakes are caught for you.** If something in `config.js` is wrong (an unknown subject, a bad time, the wrong number of sessions…) the app shows a plain-English list of what to fix instead of a blank page.

---

## Deploying on GitHub Pages

1. Create a new repository on GitHub and push these files to it.
   > GitHub doesn't allow spaces in repository names, so a repo called "Live Timetable" becomes **`Live-Timetable`**. That's fine, and your site will live at `https://<your-username>.github.io/Live-Timetable/`.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose branch **`main`** and folder **`/ (root)`**, then **Save**.
4. After a minute or two your site is live at the URL shown on that page.

**Updating later:** edit `config.js` on GitHub (pencil icon) or push a commit. Open the app while online and the new timetable appears. No version numbers to bump.

---

## Installing on a phone or computer

HTTPS is required, which GitHub Pages provides automatically.

| Device | Steps |
| --- | --- |
| **iPhone / iPad** | Open the link in **Safari** → Share → **Add to Home Screen** |
| **Android** | Open in **Chrome** → menu (⋮) → **Install app** / **Add to Home screen** |
| **Desktop** | In Chrome or Edge, click the **install** icon in the address bar |

After the first visit the app works offline.

**Optional Android APK:** paste your live URL into [pwabuilder.com](https://www.pwabuilder.com) and download the Android package.

---

## Project structure

```
Live-Timetable/
├── index.html              Page shell
├── config.js               ← The one file you edit
├── app.js                  App logic (clock, matching, rendering)
├── style.css               Look and feel
├── sw.js                   Service worker (offline support)
├── manifest.webmanifest    Install metadata (name, colours, icons)
├── icons/                  App icons (192, 512 and 180 px Apple icon)
├── LICENSE
└── README.md
```

---

## Optional: rename and re-brand the installed app

`config.js` controls everything *inside* the app. The few places that control how it looks **when installed** are static, so edit them by hand if you want to change them:

| What | Where |
| --- | --- |
| Name under the home-screen icon | `name` / `short_name` in `manifest.webmanifest` and `apple-mobile-web-app-title` in `index.html` |
| Browser tab title | `<title>` in `index.html` |
| Splash/toolbar colour | `theme_color` / `background_color` in `manifest.webmanifest` and `theme-color` in `index.html` |
| Home-screen icon | Replace the files in `icons/` with your own PNGs at the same sizes (192×192, 512×512, 180×180) |

---

## Troubleshooting

**The page shows "Check your config.js".** Read the list: each line tells you exactly which entry to fix.

**The page is completely blank or says config didn't load.** There's probably a typo in `config.js`, usually a missing comma or quote. Open the browser console (F12) to see the line number.

**My changes don't show up.** Make sure the change is committed and GitHub Pages has finished deploying (Actions tab or Settings → Pages), then reload while online. As a last resort, clear the site data or reinstall the app.

**"Add to Home Screen" is missing.** You must be on the HTTPS GitHub Pages URL (not a local file), and on iPhone you must use Safari.

**Times look wrong.** Use 24-hour format in `config.js`: `13:30`, not `1:30 PM`.

**This is my first repo.**

**Thank you for at least reading it.**

---

## License

[MIT](LICENSE). Free to use, copy and modify.
