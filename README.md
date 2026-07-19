# Happy Girlfriend's Day — Pihu 💛

A six-chapter, mobile-first, frontend-only interactive love story built for
a long-distance Girlfriend's Day gift. No backend, no build step — it runs
straight from static files on GitHub Pages, Netlify, or Vercel.

---

## Project Overview

The site tells one continuous story in six chapters (The Beginning → The
First Memories → Falling in Love → Long Distance → Dreams Together →
Forever), tracked by a chapter indicator that updates as you scroll and a
soundtrack that crossfades between chapters. It includes a starfield/
constellation landing scene, a photo gallery with a fullscreen swipeable
lightbox, flip-card "reasons I love you," a favorites grid, a live
long-distance clock + route animation, secret letters, an expanded
relationship timer, an interactive bucket list, a wish-sky constellation,
and a cinematic confetti finale — all wired to **one configuration file**.

Everything personal (her name, your dates, songs, photos, letters,
reasons, favorites, timeline, wishes, bucket list, quotes) lives in
`config/config.js`. Nothing else needs to change to make this yours.

---

## Folder Structure

```
├── index.html              Page structure only — no inline logic
├── config/
│   └── config.js            ⭐ Every editable value lives here
├── css/
│   └── style.css            Design system: tokens, layout, components
├── js/
│   ├── utils.js              Shared helpers (DOM, motion, focus-trap, throttling)
│   ├── player.js             The single global audio manager
│   ├── chapters.js           Chapter indicator + scroll-reveal
│   ├── gallery.js            Chapter 2: memory strip + fullscreen lightbox
│   ├── content.js            Chapters 3–5: reasons, favorites, distance,
│   │                          letters, timer, bucket list, wish sky
│   ├── finale.js             Chapter 6 + ambient tap-heart/hover effects
│   └── landing.js            Loading screen, landing scene, hero, and the
│                              "Click to Begin" flow that starts everything
└── assets/
    ├── images/               Photo placeholders (see below)
    │   └── gallery/
    ├── music/                Song placeholders (see below)
    ├── icons/                Optional custom icons / favicon
    └── fonts/                Optional self-hosted fonts
```

**Load order matters** in `index.html`: `config.js` → `utils.js` →
`player.js` → `chapters.js` → `gallery.js` → `content.js` → `finale.js` →
`landing.js`. `landing.js` loads last because its "Click to Begin" handler
calls into all the other modules — don't reorder the `<script>` tags.

---

## Customization Guide

Open **`config/config.js`**. Every field has a comment. The main things
you'll want to change:

| What | Field |
|---|---|
| Her name | `name` |
| Nicknames | `nicknames` |
| Relationship start date | `relationshipStart` (`YYYY-MM-DD`) |
| Distance in km | `distanceKm` |
| Two clocks (Long Distance chapter) | `timezones.you.tz` / `timezones.her.tz` (IANA zone names, e.g. `"Asia/Kolkata"`) |
| Songs | `songs` — five keys, each with `src`, `title`, `artist` |
| Which song plays in which chapter | `chapterSoundtrack` |
| Photo gallery | `memories[]` — `img`, `title`, `date`, `description` |
| Reasons I love you (flip cards) | `reasons[]` — `front`, `back` |
| Favorites grid | `favorites[]` — `icon`, `title`, `description` |
| Secret letters | `letters[]` — `label`, `body` |
| Bucket list | `bucketList[]` — `icon`, `label` |
| Wish sky | `wishes[]` — plain strings |
| Final message | `finalMessage`, `finalSign`, `finalSequence` |
| A few of her favorites (color/flower/food/movie) | `favoriteColor`, `favoriteFlower`, `favoriteFood`, `favoriteMovie` |
| Short quote lines | `quotes[]`, and optionally `chapters[].quote` per chapter |

No other file needs editing for day-to-day personalization.

---

## Replacing Assets

**Images** — drop files into `assets/images/` using the exact filenames
referenced in `config.js` (or update the paths in `config.js` to match
your files):

```
assets/images/hero.jpg
assets/images/gallery/photo01.jpg
assets/images/gallery/photo02.jpg
...
```

You don't need to touch any HTML or JS: every image placeholder in the
site (`hydrateImage()` in `utils.js`) automatically tries to load the
configured path and swaps itself for a real `<img>` the moment the file
exists. If the file is missing or fails to load, the placeholder stays
put instead of showing a broken-image icon — the site never looks broken.

**Songs** — drop mp3 files (≈128kbps is plenty for mobile) into
`assets/music/`:

```
assets/music/intro.mp3
assets/music/memories.mp3
assets/music/letters.mp3
assets/music/our-song.mp3
assets/music/ambient.mp3
assets/music/ending.mp3
assets/music/button-click.mp3   (optional UI sound, path only — not wired to a control by default)
```

The player reads titles, artists, and paths straight from
`config.songs` — the playlist drawer is generated automatically from
whatever keys exist there.

**Editing captions / letters** — all in `config/config.js`, under
`memories[]` (captions/dates) and `letters[]` (letter text).

---

## Running Locally

No build tools required. Any static file server works:

1. **VS Code Live Server** — open the project folder in VS Code, right-click
   `index.html`, choose **"Open with Live Server."**
2. **Or from a terminal:**
   ```bash
   python3 -m http.server 8000
   # then open http://localhost:8000
   ```
   (Opening `index.html` directly via `file://` mostly works too, but a
   local server is safer for testing `fetch`-based image/audio checks.)

---

## GitHub Pages Deployment

1. Create a new GitHub repository.
2. Upload this project's contents to the repository root (keep the
   folder structure — `index.html` at the top level).
3. Commit and push:
   ```bash
   git init
   git add .
   git commit -m "Girlfriend's Day site"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
4. In the repository, go to **Settings → Pages**.
5. Under **Build and deployment → Source**, select **Deploy from a branch**.
6. Choose the **`main`** branch and **`/ (root)`** folder, then **Save**.
7. Wait 1–2 minutes for the first deployment to finish.
8. Your site will be live at `https://<you>.github.io/<repo>/`.

---

## Netlify Deployment

**Option A — drag and drop:**
1. Create a free Netlify account.
2. From the Netlify dashboard, drag the project folder onto the
   "deploy" area.
3. Netlify hosts it instantly at a generated URL.

**Option B — connect GitHub:**
1. Push the project to a GitHub repository (see above).
2. In Netlify, **Add new site → Import an existing project → GitHub**.
3. Select the repository. Leave the build command empty and the publish
   directory as `/` (this is a static site, no build step).
4. Deploy — future pushes to `main` redeploy automatically.
5. Optional: **Domain settings → Add custom domain**.

---

## Vercel Deployment

1. Create a free Vercel account and connect your GitHub account.
2. **Add New → Project**, select the repository.
3. Framework preset: **Other** (static site — no build command needed).
4. Output directory: leave as the project root (`.`).
5. Deploy. Vercel gives you a `*.vercel.app` URL immediately, and future
   pushes redeploy automatically. Add a custom domain under **Project →
   Settings → Domains** if you like.

---

## Browser Compatibility

Tested against:

- **iOS Safari** (17+) — including the in-app browsers below, which use
  Safari's WebKit engine under the hood on iOS.
- **Android Chrome** (current)
- **Samsung Internet** (current)
- **Instagram in-app browser** (iOS & Android)
- **Facebook Messenger in-app browser**
- **WhatsApp in-app browser**
- **Desktop Chrome, Firefox, Safari, Edge** (current) — the layout is
  phone-first but remains centered and usable on desktop widths.

The site feature-detects rather than assumes: `Element.animate()`
(fireflies/shooting stars), `IntersectionObserver`, and `localStorage`
(bucket-list persistence) all degrade gracefully — the page keeps working
even if one of them is unavailable in an unusual webview.

---

## Instagram Browser Notes

Instagram's in-app browser (and several other in-app webviews) blocks
autoplaying audio, including muted audio in some cases, unless playback
starts from a direct user gesture. That's why the site opens on a
**"Click to Begin"** screen instead of trying to autoplay: the tap on
that button is the user gesture that unlocks the single shared `<audio>`
element for the rest of the session. If playback is still blocked for any
reason, the player UI stays fully interactive (play/pause/next/prev all
still work) — it just won't have started automatically.

---

## Performance Notes

- Images and songs are **lazy and optional** — the page never blocks
  waiting on a slow/missing asset; the loading screen has a hard timeout.
- Scroll-driven effects (hero parallax) are throttled to
  `requestAnimationFrame`, not run on every raw scroll event.
- Resize-driven work (starfield rebuild, wish-sky star layout) is
  **debounced** — mobile browsers fire `resize` repeatedly while the
  address bar shows/hides, and rebuilding on every one of those events
  would be wasted work.
- `IntersectionObserver` is used for scroll-reveal and chapter tracking
  instead of scroll-position math, and reveal observers disconnect
  themselves once an element has appeared.
- The music player never creates more than one `Audio()` instance —
  "crossfades" are a fade-out/swap-source/fade-in on the same element,
  which is both lighter-weight and safer in in-app browsers that don't
  like multiple concurrent media elements.
- `prefers-reduced-motion` is respected globally: decorative animation
  (starfield heart, floating hearts, fireflies, shooting stars, parallax,
  typing effect, confetti) is skipped or shortened for anyone who has
  that OS-level preference set.

---

## Accessibility

- Every interactive element (cards, envelopes, stars, buttons) is a real
  `<button>` or has `role`, `tabindex`, and an `aria-label`.
- The lightbox and wish-sky popup are focus-trapped while open, lock
  background scroll, and return focus to the element that opened them
  on close.
- `aria-live` regions announce the typed hero greeting and the letter
  text as it "writes itself."
- Color contrast targets WCAG AA against the dark background.
- A "Skip intro" link is the first focusable element on the page.

---

## Credits

- [canvas-confetti](https://github.com/catdad/canvas-confetti) (ISC
  license) — the only third-party runtime dependency, used for the
  finale and bucket-list confetti bursts.
- [Fraunces](https://fonts.google.com/specimen/Fraunces) and
  [Caveat](https://fonts.google.com/specimen/Caveat) via Google Fonts —
  display and script typefaces.
- [Inter](https://fonts.google.com/specimen/Inter) via Google Fonts —
  body/UI typeface.
- Everything else (starfield, constellation, parallax, flip cards,
  lightbox, music player, timers, wish sky, confetti sequencing) is
  hand-written vanilla JS/CSS — no framework, no build step.

Made with 💛 for Pihu.
