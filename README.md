# Neuro-Sparring Command HUD
**Privacy-First Multi-Agent Pre-Op Rehearsal & OR Efficiency System on Fly.io Sprites**

> Built for **Fly.io Hack-mas (Dec 26–31, 2026)** on top of an earlier static surgical huddle wireframe (`pre-op-huddle-builder.html`), adding a deterministic multi-agent FastAPI backend, zero-leak Sprites Connectors, an interactive SVG OR Floor Planner, and multimodal PII guardrails.

### Clinical Problem
Neurosurgical teams routinely lose **20–30 minutes** to operating room "Equipment Tetris" (microscope booms blocking infrared neuronavigation line-of-sight) and silent crisis assumptions.

### Multi-Agent Architecture (Zero-Leak by Design)
* **Isolated Runtime:** Runs inside a hardware-isolated **Fly.io Sprite** (`https://sprites.app`) scaling to zero when idle.
* **Multimodal PII Guardrail:** Client + server regex scrubbing for text, **Pillow EXIF stripping + Gemini Vision scan** rejecting images with burned-in patient identifiers/faces, and ephemeral in-memory audio transcription (zero raw audio stored).
* **Deterministic Orchestrator Router:**
  1. **OR Geometry Agent (Pure Python Math):** Detects infrared neuronavigation line-of-sight blockages and sterile-field encroachment across draggable OR equipment (Operating Bed with arm boards, 2 surgical boom lights, curved C-Arm, Microscope, Optical Nav Tower, and up to 2 Surgeons).
  2. **Non-Directive Surgical Sounding Board (Gemini Connector):** Surfaces historical delay patterns and trade-offs in 3 concise bullets—leaving 100% of clinical decisions to the surgeon—and generates printable **Case-Specific Department Playbooks** (Surgeon, Anaesthesia, Nursing, Neuromonitoring, Radiology, Neuro-ICU).
  3. **Vault & Dictation Agent (WorkOS, Box & Deepgram Connectors):** Authenticates surgeons via **WorkOS AuthKit**, transcribes continuous voice notes via **Deepgram `nova-3-medical`**, and manages up to **10 private case slots** per surgeon in **Box (`Neuro-Sparring-Vault`)**.

### Quick Start
1. Open the live app: `https://sprites.app`
2. Click **Enter Command Center** (WorkOS AuthKit) or **1-Click Sample Craniotomy Demo**.
3. Run tests locally on the Sprite: `pytest`
