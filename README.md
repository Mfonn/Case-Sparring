# Neuro-Sparring Command HUD
**Privacy-First Multi-Agent Pre-Op Rehearsal & OR Efficiency System on Fly.io Sprites**

> Built for **Fly.io Hack-mas (Dec 26–31, 2026)** on top of an earlier static surgical huddle wireframe (`pre-op-huddle-builder.html`), adding a deterministic multi-agent FastAPI backend, zero-leak Sprites Connectors, an interactive SVG OR Floor Planner, and multimodal PII guardrails.

### Clinical Problem
Neurosurgical teams routinely lose **20–30 minutes** to operating room "Equipment Tetris" (microscope booms blocking infrared neuronavigation line-of-sight) and silent crisis assumptions.

### Multi-Agent Architecture & Compute Efficiency
* **Scale-to-Zero Sprite Runtime:** Runs inside a hardware-isolated **Fly.io Sprite** (`https://sprites.app`) that **automatically sleeps at zero compute cost when idle** and wakes instantaneously on request.
* **Multimodal PII Firewall (Text, Images & Audio):**
  * **Text:** Client + server regex scrubbing blocks names, MRNs, dates, phone numbers, and emails.
  * **Images (Vision + Pillow EXIF Guard):** Scans pixels via **Gemini Vision** to **reject images containing burned-in patient names, MRNs, dates, financial/document identifiers, or human faces**, while **Pillow EXIF Guard** strips hidden GPS/device metadata from clean scans.
  * **Audio:** Ephemeral in-memory transcription via **Deepgram `nova-3-medical`**—zero raw voice files stored on disk.
* **Deterministic Orchestrator Router:**
  1. **OR Geometry Agent (Pure Python Math):** Detects infrared neuronavigation line-of-sight blockages and sterile-field encroachment across draggable OR equipment (Operating Bed with arm boards, 2 surgical boom lights, curved C-Arm, Microscope, Optical Nav Tower, and up to 2 Surgeons).
  2. **Non-Directive Surgical Sounding Board (Gemini Connector):** Surfaces historical delay patterns and trade-offs in 3 concise bullets—leaving 100% of clinical decisions to the surgeon—and generates printable **Case-Specific Department Playbooks** (Surgeon, Anaesthesia, Nursing, Neuromonitoring, Radiology, Neuro-ICU).
  3. **Vault & Dictation Agent (WorkOS, Box & Deepgram Connectors):** Authenticates surgeons via **WorkOS AuthKit** and manages up to **10 private case slots** per surgeon in **Box**.

### Multi-Tenant Data Governance (Surgeon, Hospital & Platform)
Rather than trapping clinical data in personal consumer accounts, the architecture supports **three clean governance tiers** out of the box:
* **Hospital / Department Vault (Recommended Production Model):** An organization-owned **Box** account holds institutional oversight and continuity when staff rotate, while **WorkOS + FastAPI RBAC** partitions access into isolated surgeon folders (`Hospital-Vault / Surgeon_<id> / Case_01..10`).
* **Individual Surgeon Partition:** Surgeons log in once via WorkOS without managing separate storage credentials.
* **Platform / Vendor Isolation:** Our SaaS runtime processes requests inside ephemeral **Fly.io Sprites** with zero-leak Connectors—never holding raw hospital keys or unredacted PII.

### Quick Start
1. Open the live app: `https://sprites.app`
2. Click **Enter Command Center** (WorkOS AuthKit) or **1-Click Sample Craniotomy Demo**.
3. Run tests locally on the Sprite: `pytest`
