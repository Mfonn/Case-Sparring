# Case sparring

A local, offline-first thinking tool for neurosurgical and A&E clinicians. It takes a de-identified case, challenges the clinician's reasoning in specialist language, helps them weigh options and plan, and produces a de-identified team brief.

> **It is not a medical device.** It never diagnoses, recommends treatment or ranks options. It asks questions; the clinician decides. Use **de-identified cases only**.

**Status:** working prototype for clinician feedback. The challenge questions are a first draft and need review by practising neurosurgeons before any real use.

---

## Contents

1. [What it does](#what-it-does)
2. [Workflow](#workflow)
3. [Quick start](#quick-start)
4. [Deploy on GitHub Pages](#deploy-on-github-pages)
5. [Repository layout](#repository-layout)
6. [Architecture](#architecture)
7. [Data and privacy](#data-and-privacy)
8. [Security notes](#security-notes)
9. [Accessibility](#accessibility)
10. [Browser support](#browser-support)
11. [Extending it](#extending-it)
12. [Manual test checklist](#manual-test-checklist)
13. [Known limitations](#known-limitations)
14. [Roadmap](#roadmap)
15. [Licence, credits and maintainers](#licence-credits-and-maintainers)

---

## What it does

| Step | Purpose |
|---|---|
| 1. Case | De-identified summary (typed or recorded), a synthetic MRI slice or local image, and reference links |
| 2. Reflect | Voice memo and written notes on the clinician's own reasoning |
| 3. Challenge | Short, specialist questions by type of case, decision point and "whose eyes" |
| 4. Decide | Decision question, findings relied on, unknowns, Options A and B, evidence direction, decision and confidence |
| 5. Plan | Approach, critical steps, bailout, post-op watch, consent, plus a readiness checklist |
| 6. Brief and record | De-identified team brief (copy or read aloud), history saved on the device, outcome review later |

## Workflow

```mermaid
flowchart TD
    A["1 Case<br/>de-identified summary, image, links"] --> B["2 Reflect<br/>voice memo and notes"]
    B --> C["3 Challenge<br/>surgical questions"]
    C --> D["4 Decide<br/>options, evidence, choice"]
    D --> E["5 Plan<br/>bailout, readiness check"]
    E --> F["6 Brief and record"]
    F --> G["Team brief<br/>copy or read aloud"]
    F --> H[("History<br/>this browser only")]
    H -. "outcome review later" .-> C
    P{{"Identifier check"}} -.-> F
```

Guardrails applied across the workflow:

- An identifier check runs before a brief is built or saved.
- The tool asks questions. The clinician decides.
- Nothing is sent anywhere by the application code.

---

## Quick start

The page is a single static HTML file with no dependencies and no build step.

> **Do not just double-click the file.** Microphone access (voice memos and dictation) requires a *secure context*: `https://` or `http://localhost`. Many browsers block it on `file://` pages.

### Option A: Python (nothing to install on most machines)

```bash
git clone <your-repo-url>
cd <your-repo-folder>
python3 -m http.server 8000
```

Open <http://localhost:8000> in Chrome or Edge.

### Option B: Node

```bash
npx serve .
```

### Option C: VS Code

Install the *Live Server* extension, then right-click `index.html` and choose **Open with Live Server**.

### First run

1. Allow microphone access when the browser asks.
2. Pick a slice from the library, or choose a local image (check that no name, ID or date is visible on it).
3. Work down the six steps. Use **Clear session** when you finish.

---

## Deploy on GitHub Pages

1. Name the main file `index.html` and keep the `assets/` folder beside it.
2. Push to GitHub.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. After a minute the site is available at `https://<user>.github.io/<repo>/`. GitHub Pages serves over HTTPS, so the microphone works.

**Before you publish:**

- Treat the repository and the Pages site as **public** unless you are on a plan that restricts Pages.
- Commit **synthetic images only**. Never commit real scans, even "anonymised" ones.
- Confirm the licence and attribution requirements of the synthetic images (see [Licence](#licence-credits-and-maintainers)).

---

## Repository layout

```text
.
├── index.html            # the whole application (HTML, CSS, JavaScript)
├── assets/
│   ├── brain_case_1_slice_1.webp
│   ├── brain_case_1_slice_2.webp
│   ├── brain_case_1_slice_3.webp
│   └── ...               # brain_case_{1..4}_slice_{1..3}.webp (12 files)
└── README.md
```

The image library expects exactly these file names: `brain_case_<1-4>_slice_<1-3>.webp`. If a file is missing, the page shows "Image not found" instead of failing.

---

## Architecture

- **Single page, vanilla JavaScript.** No framework, no bundler, no package manager.
- **No backend and no network calls** from the application code. The only network activity is the browser loading the page itself, and links the user chooses to open.
- **State** lives in the DOM (form fields) and in memory. The only persistent state is the history list in `localStorage`.

### Main parts of the script

| Part | Role |
|---|---|
| `setupRecorder(...)` | Voice memo for the case and thoughts boxes: `MediaRecorder` keeps audio in memory, `SpeechRecognition` (where available) writes a transcript into the box. Returns a reset function used by Clear session. |
| `setupDictation()` | Text-only dictation for the Decide and Plan boxes. No audio is kept. |
| Reference links | Validates `http`/`https` only, adds `rel="noopener noreferrer"`, tags each source "supports A / B / neither", shows counts. |
| `TR`, `PH`, `EY`, `TD` | Challenge library: type of case, decision point, whose eyes, and keyword patterns that detect the type of case from the notes. |
| `addChallenges(...)` | Builds up to four challenge cards and rotates them on each click. |
| `READINESS`, `updateReadiness()` | Readiness checklist and the "not yet confirmed" summary. |
| `looksPersonal`, `linkLooksPersonal`, `containsPersonalData()` | Identifier check across all text fields and links. |
| `buildBriefText()` | Assembles the plain-text team brief from the fields. |
| `loadHistory`, `storeHistory`, `renderHistory` | History in `localStorage`, with outcome marking and delete. |
| `clearSession()` | Resets every field, the link list, the checklist, recorders, dictation and speech. History is kept. |

### Data flow

```mermaid
flowchart LR
    U["Clinician<br/>types or speaks"] --> F["Form fields<br/>in the page"]
    F --> G{"Identifier<br/>check"}
    G -- "clear" --> B["Team brief<br/>(on screen)"]
    G -- "clear" --> L[("localStorage<br/>history")]
    G -- "flagged" --> W["Warning shown,<br/>nothing built or saved"]
    M["Microphone"] --> R["Audio kept in memory only"]
    M --> S["Browser speech service<br/>(transcript)"]
    S --> F
```

### History record

Stored in `localStorage` under the key `case-sparring-history` as a JSON array:

```json
{
  "id": 1765400000000,
  "month": "Dec 2026",
  "label": "sagittal reconstruction review",
  "choice": "Option A name",
  "conf": "4",
  "brief": "TEAM BRIEF (de-identified)\n...",
  "outcome": "same"
}
```

`outcome` is one of `""`, `"better"`, `"same"`, `"worse"`. Only the month is stored, not a full date.

---

## Data and privacy

| Data | Where it lives | Leaves the device? |
|---|---|---|
| Typed notes and fields | Page memory | No, unless the clinician copies the brief |
| Voice memo audio | Browser memory until cleared or the page closes | No |
| Speech transcript | Written into the text box | **The browser's speech service may process the audio** (see below) |
| Local image | Object URL in memory | No |
| History (label, choice, brief, outcome) | `localStorage` in this browser | No |
| Reference links | Page memory; saved only as source names inside a brief | Only when the user opens a link |

**Speech recognition caveat.** In Chrome and Edge the Web Speech API may send audio to the browser vendor's cloud service, as far as is publicly documented. This is not sovereign. For patient-adjacent use, replace it with a local speech model (see [Roadmap](#roadmap)).

**Regulatory note.** Check the Nigeria Data Protection Act 2023 and your hospital's policies with a data protection adviser before any pilot. As far as we know, software that supports clinical decisions may be regulated as a medical device by NAFDAC; confirm the position with a regulatory adviser. This tool is positioned as a reasoning aid that makes no clinical recommendation.

---

## Security notes

| Concern | What the code does | What is still your responsibility |
|---|---|---|
| Cross-site scripting | User text is inserted with `textContent` and DOM APIs, never `innerHTML` | Keep it that way when you extend the page |
| Unsafe links | Only `http` and `https` are accepted; links open with `noopener noreferrer` | Review the sources you add |
| Personal data in text | A regular-expression check blocks briefs and saves that contain a name with a title, a long number, an email or a phone-like number | The check is a reminder, not a guarantee. It will miss some names. |
| Personal data in links | Blocks `@` and query parameters such as `name=`, `patient=`, `id=` | Do not paste links to patient-specific pages |
| Data at rest | History is in `localStorage`, **unencrypted** | Use a device with a screen lock and disk encryption. Delete history when done. |
| Shared computers | **Clear session** wipes the screen; **Delete all history** wipes the store | Do not use shared browser profiles |

### Recommended hardening

Add a Content Security Policy once you move the CSS and JavaScript into separate files (an inline script needs `'unsafe-inline'`, which weakens the policy):

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; img-src 'self' blob:; media-src blob:;
               style-src 'self'; script-src 'self'; connect-src 'none';
               base-uri 'none'; form-action 'none'">
```

Also consider hosting from a domain where nothing else is served, so browser storage is not shared with other apps.

---

## Accessibility

- Larger text and high contrast toggles, with `aria-pressed` state.
- Every control is a native element, reachable by keyboard, with visible focus styles.
- Status messages use `aria-live` regions.
- Voice input and read-aloud support users who prefer not to type or read.

Not yet tested with real screen-reader users. Before claiming accessibility, test with NVDA, VoiceOver and TalkBack, and ask visually impaired clinicians to try the full workflow.

---

## Browser support

| Feature | Chrome / Edge | Safari | Firefox |
|---|---|---|---|
| Layout, links, history | Yes | Yes | Yes |
| Voice memo (`MediaRecorder`) | Yes | Mostly | Yes |
| Speech-to-text (`SpeechRecognition`) | Yes | Partial | No |
| Read aloud (`speechSynthesis`) | Yes | Yes | Yes |

Where speech-to-text is missing, the Dictate buttons hide themselves and typing still works. Chrome or Edge is recommended for demonstrations.

---

## Extending it

### Add a type of case

1. Add an entry to `TR` with a `name` and a list of short questions `q`.
2. Add a pattern to `TD` so the type is detected from the notes.
3. The selector fills itself from `TR`.

### Add a decision point or a "whose eyes" voice

Add an entry to `PH` or `EY`. Keep each entry to three short questions so the rotation works.

### Change the readiness checklist

Edit the `READINESS` array. The summary and the brief update automatically.

### Tune the identifier check

Edit `looksPersonal` and `linkLooksPersonal`. Add test phrases to your own checklist whenever you change them.

### Writing style for questions

- One line, ideally under twelve words.
- A question, never an instruction or a recommendation.
- Written in the language a consultant would use, and reviewed by one.

---

## Manual test checklist

- [ ] Page loads from `localhost` and from the GitHub Pages address
- [ ] All 12 images load; a missing image shows the notice
- [ ] Local image upload previews; a non-image file is rejected
- [ ] Voice memo records, plays back and stops; the transcript appears (Chrome or Edge)
- [ ] Dictate buttons work and stop cleanly
- [ ] Add link: accepts `https://…`, rejects `javascript:` and plain text
- [ ] Source support tags update the count line
- [ ] Generate challenges rotates cards on repeated clicks; "Sounds like…" appears for a head-injury or spine summary
- [ ] Readiness list updates the "not yet confirmed" count
- [ ] Brief builds; Copy and Read aloud work
- [ ] Identifier check blocks: a name with a title, a 6-or-more-digit number, an email address, a link with `?name=`
- [ ] Add to history saves; outcome buttons toggle; Delete removes one item; Delete all needs a second tap
- [ ] Clear session empties every field and stops recording and speech, and keeps history
- [ ] High contrast and larger text apply everywhere
- [ ] Full keyboard walk-through with no mouse
- [ ] Phone browser: layout and microphone permission

---

## Known limitations

- The challenge library is a draft and has not been clinically reviewed.
- Keyword detection is simple pattern matching and will miss unusual wording.
- The identifier check is not a guarantee.
- Speech recognition depends on the browser and may use a cloud service.
- History is per browser and per device, with no sync or backup, and is not encrypted.
- There are no automated tests yet.
- Evidence images are not attached to briefs or history in this version.

---

## Roadmap

1. Clinician review of every question, with named reviewers and a changelog.
2. Hands-free voice control: say "start" and "stop" to begin and end a note.
3. Local speech-to-text on the device, so audio never leaves the machine.
4. Encrypted export and import of history.
5. A guardrail layer around any future AI feature, such as deterministic checks that block diagnoses and prescriptions.
6. Research-only imaging support using MONAI-based tools, with local validation before any clinical use.
7. Consultant-written question packs per subspecialty.
8. Automated tests for the identifier check, the brief builder and history.

---

## Licence, credits and maintainers

- **Licence:** choose one before publishing (for example MIT or Apache-2.0) and add a `LICENSE` file.
- **Images:** the synthetic brain slices were prepared with MONAI-related tooling. MONAI's code is open source, but datasets and models can carry their own licences. Record the exact source, licence and any required attribution here before publishing: `TODO`.
- **Maintainer:** `TODO: name and contact`.
- **Clinical reviewers:** `TODO: names, dates reviewed`.

> This repository contains no patient data and must never be used to store any.
