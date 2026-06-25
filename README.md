# DSA Shorts — Pattern Quiz 🧠⚡

A **TikTok/Reels-style** way to drill coding-interview patterns. Swipe through a vertical
feed of problems, tap the **data structure(s) & algorithm(s)** you think apply, and reveal
**why** each pattern fits — designed to replace doom-scrolling with productive reps.

Built as an installable **PWA**: add it to your iPhone home screen and use it offline.

![icon](icons/icon-192.png)

## Features
- 📱 **Vertical swipe feed** (full-screen cards, swipe up = next) — Shorts/Reels muscle memory.
- ✅ **Multi-select quiz** — pick *all* patterns that fit (problems often have several), with
  neutral, teaching-first feedback (got / missed / close / over-picked) instead of harsh grading.
- 💡 **"Why it fits" reveal** — per-pattern rationale, signal phrases to read for, why common
  distractors *don't* fit, the canonical approach, and time/space complexity.
- 🔥 **Gamified**: daily streak, daily-goal progress ring, XP & levels, combo bonuses, confetti.
- 🧪 **Three modes**: Quiz (multi-select), Single-tap (instant), Learn (passive auto-reveal feed).
- 🗂️ **Filters** by difficulty; **save** cards to a review deck; **spaced repetition** scheduler.
- 🔀 **Smart or Shuffle** order; **↺ Try again** to re-attempt a revealed card (no double-count).
- 🔎 **Show example** (input → output) toggle per card, with a "show example by default" setting.
- 🎨 **Liquid-glass UI** — animated aurora background, frosted panels, SF-Pro typography, dark/light.
- ♿ Reduce-motion support, high-contrast text, keyboard shortcuts, ARIA labels.
- 🔌 **Offline** via service worker; installs to the home screen on iOS/Android/desktop.

## Run locally
A service worker only registers over `http(s)`, so serve the folder (don't just open the file):

```bash
cd dsa-shorts
python3 -m http.server 8000
# then open http://localhost:8000
```

(For a quick look without the SW you can also just open `index.html` in a browser.)

Keyboard: `↑/↓` or `k/j` navigate · `1–9` toggle a pattern · `Enter` reveal/next · `e` example · `r` try again · `s` save.

## Deploy free

### GitHub Pages
1. Create a repo (e.g. `dsa-shorts`) and push this folder:
   ```bash
   git add . && git commit -m "DSA Shorts"
   git branch -M main
   git remote add origin https://github.com/<you>/dsa-shorts.git
   git push -u origin main
   ```
2. Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)`**.
3. Open `https://<you>.github.io/dsa-shorts/`. (All paths are relative, so the subpath just works.)

### Vercel
- **Dashboard:** import the repo at [vercel.com/new](https://vercel.com/new) → Framework Preset **Other** →
  Root Directory `./` → **Deploy** (it's a static site, no build step).
- **CLI:** `npm i -g vercel && vercel && vercel --prod`.

## Install on your iPhone (PWA)
1. Open the deployed **https** URL in **Safari**.
2. Tap **Share ⬆️** → **Add to Home Screen** → **Add**.
3. Launch from the icon — full-screen, offline-capable, no browser chrome.

## Add / edit questions
All content lives in [`data.js`](data.js) as plain objects — no build step. Each card:

```js
{
  slug: "two-sum", title: "Two Sum", num: 1, difficulty: "Easy",
  category: "Arrays & Hashing",
  patterns: ["Hash Map / Set"],          // correct answer(s); must exist in patternPool
  paraphrase: "…your own wording…",       // do NOT paste LeetCode's text
  example: { input: "nums = [2,7,11,15], target = 9", output: "[0, 1]", note: "…optional…" },
  signals: ["…phrases that hint the pattern…"],
  whyTagsFit: { "Hash Map / Set": "…why this pattern applies…" },
  whyNot: { "Two Pointers": "…why a common guess is wrong…" },  // optional
  approach: "…one-line approach…",
  complexity: "O(n) time, O(n) space"
}
```

New pattern labels go in `patternPool` (also used to generate quiz distractors). The schema matches
the larger design spec, so a bigger generated deck can drop in unchanged. **Bump `CACHE` in
[`sw.js`](sw.js)** whenever you change files so clients fetch the new version.

## Project structure
```
dsa-shorts/
├── index.html             app shell + PWA <head> (manifest, apple meta)
├── styles.css             liquid-glass visual system (dark/light, safe-area, reduce-motion)
├── app.js                 feed, quiz/reveal, streak/XP, spaced repetition, settings, SW reg
├── data.js                question deck (paraphrased prompts + rationales)
├── manifest.webmanifest   PWA manifest (name, icons, standalone)
├── sw.js                  offline service worker (app-shell cache)
├── icons/                 192/512 (+maskable), apple-touch (180), favicons
└── tools/make_icons.py    regenerate icons (Pillow)
```

Regenerate icons after changing the brand: `python3 tools/make_icons.py`.

## Content & copyright
Problem prompts here are **original paraphrases** written for study — no LeetCode text is
reproduced — and every card links out to the official problem. This project is not affiliated
with or endorsed by LeetCode.

## License
Code: [MIT](LICENSE).
