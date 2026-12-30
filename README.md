# Neuro-Sparring Command HUD

**A pre-op rehearsal and OR preparation agent for neurosurgical teams, running on Fly.io Sprites**

> Built for **Fly.io Hack-mas (Dec 26, 2026 to Jan 1, 2027)**, starting from an earlier static surgical huddle wireframe (`pre-op-huddle-builder.html`). The hackathon work adds a FastAPI backend, Sprites Connectors, the case-prep agent, an OR floor planner and PII screening.

**Live app:** https://http--neuro-sparring--default--mfon.sprites.app/huddle

> **Demo only. Use fictional or fully de-identified data.** This is not a medical device and does not make clinical decisions.

## What it does

1. The surgeon enters a case, implants and navigation setup, then types or dictates briefing notes.
2. The surgeon can add up to three references (PDF, text, or a PubMed, PMC or DOI link).
3. The **Case-Prep Agent** flags missing items and OR layout issues, then drafts questions and six department briefs.
4. The surgeon reviews the draft and approves it.
5. The case is saved and archived to Box.

## Features

### Case-Prep Agent and sounding board
* Non-directive by design: it raises trade-offs and leaves every clinical decision to the surgeon.
* Drafts printable briefs for Surgeon, Anaesthesia, Nursing, Neuromonitoring, Radiology and Neuro-ICU.
* Nothing is filed by the agent until the surgeon approves.

### OR Floor Planner
* Drag equipment around the theatre, including up to two surgeons.
* Checks navigation line of sight and sterile-field encroachment using plain Python geometry.

![OR floor planner](1.png)

### PII screening
* **Text:** pattern matching screens for identifiers such as MRNs, dates, phone numbers and emails.
* **Images:** Gemini Vision screens for faces, names and patient IDs. If the scan is unavailable, the image is rejected. Pillow then removes EXIF metadata.
* **Audio:** the app transcribes speech in short chunks and does not save the recordings.

Screening can miss things. It does not replace careful de-identification.

![An image with a face and name being rejected](2.png)

### Live dictation and references
* Deepgram `nova-3-medical` adds text to the notes box every few seconds.
* Links provide the abstract only. Uploaded documents are shortened to their opening section.
* AI citations must be checked against the original paper.

## Connectors

The app runs on a **Fly.io Sprite**, which sleeps when idle and wakes on request. Sprites Connectors keep API keys off the Sprite.

| Service | Used for |
| --- | --- |
| Gemini | Sounding board, briefs and image screening |
| Deepgram | Medical speech-to-text |
| Box | Case archive, in one shared Box account |
| WorkOS AuthKit | Sign-in screen |

![WorkOS sign-in screen](3.png)

## Try it

1. Open the live app.
2. Click **Enter Command Center**.
3. Enter a fictional case.
4. Add a reference and dictate a short note.
5. Click **Run Agent**, review the briefs, enter a duration and approve.

## Current limitations

* **No access control yet.** Profile numbers separate demo users in the browser, but do not protect their cases.
* Each profile is limited to 10 case slots.
* Cases are stored on the Sprite and copied to a shared Box account, not to each surgeon's own account.

## Roadmap

* Verified WorkOS sessions on every request.
* An organisation-owned Box vault with role-based access for each surgeon.
* Security and data protection review before any real patient data, including obligations under the Nigeria Data Protection Act.
