# Smart Placement Readiness Score

**Edvinci AI Hackathon 2026 · PS-01 Education**
**Author: Komma Sasikumar Yadav (solo)**

- **Repository:** https://github.com/KmSasikumar/placement-readiness

## Problem

Students preparing for campus placements usually don't know *how ready* they
actually are. Resume feedback, aptitude practice and interview preparation live
in separate places, so a student can't see their overall readiness or what to
fix first. This app combines all three into one honest score with a concrete
improvement plan — and it works fully offline, so it is usable on low-end
devices and poor networks. The resume text never leaves the device.

## Features

1. **Resume analysis** — Paste resume text (or load the sample resume) and pick
   a target role: Frontend Developer, Backend Developer, Full Stack Developer,
   Data Analyst, or AI/ML Engineer. Skills are extracted by keyword/alias
   matching against a weighted skill map per role (~14 skills each). You see
   matched skills and the **skill gap** — missing skills ranked by weight, each
   with a concrete one-line learning action.
2. **Aptitude mini-quiz** — 10 questions (quantitative, logical, verbal) with
   instant scoring and an explanation for every answer after submission.
3. **Mock interview self-rating** — 6 questions for the selected role
   (3 generic + 3 role-specific); rate each answer 1–5.
4. **Overall Placement Readiness Score** — One big percentage with a band
   (Not Ready / Developing / Placement Ready / Strong), a per-area breakdown,
   and an improvement plan generated from your weakest area plus your top
   missing skills.
5. **Ask your documents (RAG)** — Paste or upload (.txt/.md) your resume, a
   job description or preparation notes and ask questions about them. Documents
   are chunked and indexed as TF-IDF vectors entirely in the browser; answers
   are extractive — sentences retrieved from your own text with citations,
   similarity scores and the full retrieved passages. A second RAG pass
   generates **skill-gap evidence**: for every missing skill it retrieves and
   quotes the exact JD sentence that demands it (skills the JD never mentions
   get no fabricated evidence). No server, no API key, fully offline.
6. **EN / हिन्दी / తెలుగు toggle** — Main UI headings and buttons switch
   between English, Hindi and Telugu.
7. **Offline-first, accessible UI** — No server, no CDN, no web fonts; system
   fonts only. Responsive layout, labelled controls, keyboard-focus styles,
   light/dark mode support.

## How scoring works

- **Resume score (40%)** — Each role skill has a weight (1–3). The score is
  weighted coverage: `sum(weights of matched skills) ÷ sum(all skill weights) × 100`.
  Matching is case-insensitive over skill aliases with word boundaries, so
  "JavaScript" does not falsely count as "Java".
- **Aptitude score (30%)** — Percentage of the 10 quiz questions answered
  correctly. Unanswered questions count as incorrect.
- **Mock interview score (30%)** — Average self-rating (1–5) converted to a
  percentage: `average ÷ 5 × 100`.
- **Overall** — `Resume × 0.4 + Aptitude × 0.3 + Mock × 0.3`, rounded.
  Bands: **< 40** Not Ready · **40–64** Developing · **65–84** Placement Ready ·
  **≥ 85** Strong.
- **Improvement plan** — Names the weakest of the three areas with a practice
  tip, then lists learning actions for the top 3 missing skills by weight.

All scoring functions (`extractSkills`, `resumeScore`, `aptitudeScore`,
`mockScore`, `readinessScore`, `bandFor`, `improvementPlan`) are pure and
exported from `app.js`, so they are unit-tested directly under Node.

## Run instructions

No build step and no dependencies. Either:

- **Static hosting / local server (recommended):** serve this folder with any
  static server, e.g. `python3 -m http.server 8000`, then open
  `http://localhost:8000`. The same folder can be dropped onto any static host
  (GitHub Pages, Netlify, Vercel, etc.) as-is.
- **Offline:** after the first load the app needs no network at all — all data
  (roles, quiz, questions, translations) is bundled in `data.js`.

Run the tests (Node.js, no dependencies):

```bash
node tests/test.mjs
```

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and accessible landmarks |
| `styles.css` | Responsive styling, system fonts, light/dark mode |
| `app.js` | Pure scoring functions (exported) + browser UI wiring |
| `data.js` | Role skill maps, quiz, mock questions, sample resume, EN/HI/TE strings |
| `tests/test.mjs` | Node test suite for the scoring logic |

## AI tools declaration

This project was built with AI assistance — **Muse** (Anthropic) was used to
help write the code, skill maps, quiz content and translations. The demo
narration is **AI-generated using Sarvam TTS**. All design decisions, problem
selection and final review are the author's.

## Pre-existing code declaration

Built fresh for Edvinci AI Hackathon 2026. No pre-existing project code was
reused; every file in this repository was created for this hackathon. No
third-party libraries, frameworks, fonts or CDN assets are used.

---

Author: **Komma Sasikumar Yadav** (solo participant)
