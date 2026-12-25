# THE NULL TEST

**A mobile-first analog-horror psychological mystery.** Investigate an abandoned research facility, test what changes when it is left unobserved, and decide whether the evidence describes an experiment, an imitation, or something stranger.

- **Play:** https://ga-lib.github.io/the-null-test/
- **Repository:** https://github.com/Ga-lib/the-null-test
- **Release:** v1.0.0

THE NULL TEST is a browser game built with Phaser 3 and vanilla JavaScript. It uses original SVG environments, a phosphor-green CRT visual language, surveillance imagery, signal distortion, and a hand-crafted mystery. There are five playable chapters, branching decisions, replayable investigations, persistent secrets, and multiple layers of endings.

## Quick start

1. Open the [game](https://ga-lib.github.io/the-null-test/) in a modern browser.
2. Start a new investigation, or resume the case saved in that browser.
3. Use the on-screen controls to investigate each room. The game is designed for portrait mobile screens but also supports desktop browsers.
4. Your progress is stored locally in the browser. It is not synced to an account or server.

For an app-like experience, use your browser's **Add to Home Screen** or **Install app** option when available. The web app manifest supplies the app name, icon, theme color, and standalone display preference.

## Controls and field guide

- **OBSERVE** — Watch an object during the current interval. Some evidence appears only when an object is revisited or when it has been left unattended.
- **INTERACT** — Touch or operate an object when an action is available.
- **WAIT** — Advance the room's experiment. Environmental changes depend on what is and is not being observed.
- **JOURNAL** — Review recovered evidence and record a hypothesis. A hypothesis is an interpretation, not proof.
- **PAUSE** — Open the menu to resume, manage the local case, or export/import a backup.

On desktop, keyboard shortcuts **1–5** mirror the five investigation controls. **Escape** closes open panels.

The investigation is not intended to be a simple checklist. Compare observations, test the effect of looking away, revisit objects after the room changes, and consider contradictions before choosing an interpretation.

## The five chapters

### Chapter 1 — The Room

Begin with three clocks, a desk, a chair, a locked door, and a notebook. Observe the clocks, leave selected objects unattended, and compare what changes between intervals. The desk and its second message complicate the first explanation. Your final interpretation determines which evidence appears in the next chapter.

The two interpretations are:

- **The Facility Test** — the room is a controlled experiment measuring its observer.
- **The Adaptive Room** — something in the room has learned to imitate its observer.

### Chapter 2 — The Memory Archive

The archive contains camera feeds, a cassette, FILE 00, a mirror, and a sealed exit. Its evidence responds to the Chapter 1 interpretation: one route exposes calibration records and an operator; the other reveals imitation data and a shadow that behaves incorrectly. Choose whether the network is a memory engine or a false-record system.

### Chapter 3 — The Subject Interview (hidden)

Complete the Memory Archive, decode FILE 00, and inspect the one-way mirror to uncover the interview room. Investigate the subject chair, recording, and SESSION 00 transcript before making the third decision. Dialogue and evidence react to both earlier choices. The three chapter decisions combine into **eight distinct main outcomes**.

### Chapter 4 — The Carrier Room (hidden finale)

After viewing the Chapter 3 post-session epilogue, follow the signal to the Carrier Room. Investigate the signal console, reel deck, receiver, acoustic wall, and floor hatch. The reel carries the three earlier decisions; observing, waiting, and decoding reveal the records needed to open the hatch. The final choice reframes whether the signal was a message sent outward or a record that had already contained its receiver.

### Chapter 5 — The Origin Room (hidden finale)

Recover all three persistent secret records — **GHOST SESSION**, **ZERO FILE**, and **OBSERVER SIGNATURE** — to unlock the Origin Room. This is a separate playable environment, not just an ending menu. Investigate its terminal, signal mirror, record pedestal, observation window, and exit. Leave the mirror unobserved for an interval, recover the room's evidence, and open the exit before the three-stage origin interrogation becomes available.

The interrogation produces one of **eight Origin Room verdicts**, saved with the completed investigation.

## Choices, endings, and replay

- The first three chapters produce eight named main outcomes from their combined A/B decisions.
- The Carrier Room adds its own final interpretation.
- The Origin Room adds a separate eight-way verdict.
- Chapter choices alter later dialogue, recordings, and evidence; different paths are not merely cosmetic labels.
- The post-session epilogues provide distinct scenes for the eight main outcomes.
- **CASE ARCHIVE** preserves completed-run signatures, decisions, outcomes, and discovered secrets.
- **NEW INVESTIGATION** starts a replay while retaining permanent discoveries and the completed-run archive.
- The archive can display the saved Origin Room verdict for a completed run.

Three persistent secret records are required for the Origin Room. One is replay-only; another depends on a particular choice path; the third is discovered by inspecting the receiver after the final verdict. Explore different routes and revisit rooms to uncover them.

## Save data and case backups

Progress is saved in the browser's local storage on the device and browser where you play. Clearing site data, changing browsers, or moving to another device can make the local case unavailable.

To preserve or transfer an investigation:

1. Open the in-game pause menu.
2. Choose **EXPORT CASE BACKUP** to download a JSON backup.
3. Keep that file somewhere safe.
4. On the target browser/device, choose **IMPORT CASE BACKUP** and select the JSON file.

A backup includes the current investigation, completed-run archive, and discovered secrets. Import validates the backup and asks for confirmation because it replaces the case currently stored on that device. Export the current case first if you may need it.

Backups are files handled by your browser. **No account or server upload is involved.** The game includes save-schema migration so supported earlier case saves can be upgraded as the game evolves; the current save schema is v8.

## Installation and offline behavior

The game includes a web app manifest, an original app icon, and a service worker that caches the local game shell and artwork for repeat visits. The service worker also attempts to cache the Phaser runtime from jsDelivr so repeat visits have a better chance of working offline.

- **First visit:** an internet connection is required to load the game and its external runtime/web fonts.
- **Repeat visits:** cached local files and the Phaser runtime may be available offline, depending on whether the browser successfully cached them.
- **Fonts:** if the external fonts are unavailable, the game falls back to system monospace fonts.
- **Installation:** browser support and the wording of the install option vary by device and browser.

Offline availability is best-effort, not a guarantee that every browser will launch every feature without a connection.

## Accessibility and compatibility

- Portrait-first, responsive layout with mobile touch controls.
- Accessible HTML controls are provided for the Origin Room hotspots in addition to the Phaser scene interactions.
- Keyboard shortcuts are available on desktop.
- Reduced-motion preferences are respected.
- The automated browser suite currently covers Chromium on a desktop configuration and a Pixel 7 mobile emulation. This is browser emulation, not certification on a physical Android handset.
- Firefox, Safari, and physical-device installation/touch behavior have not been included in the current automated release checks.

## Development and quality checks

- Phaser 3.80.1 is loaded from jsDelivr; the game logic is written in vanilla JavaScript ES modules.
- Environments use original SVG artwork and Phaser Graphics for state changes and interaction feedback.
- No paid services, paid assets, or API keys are required.
- Game progress is local to the browser; there is no game account or server-side save system.
- GitHub Actions checks JavaScript syntax, runs the game logic tests, and deploys the site to GitHub Pages.
- A separate Playwright browser QA workflow runs after successful Pages deployment and can also be triggered manually.
- The browser QA suite checks initial game loading, chapter controls, mobile horizontal overflow, pause-menu backup export, the web app manifest, and service-worker registration.
- The latest release verification passed **37/37 logic tests** and **8/8 Playwright browser tests** on the release commit.

### Useful project links

- [Latest browser QA run](https://github.com/Ga-lib/the-null-test/actions/runs/51824271721)
- [Latest game logic test run](https://github.com/Ga-lib/the-null-test/actions/runs/51824222137)
- [Latest GitHub Pages deployment](https://github.com/Ga-lib/the-null-test/actions/runs/51824222101)

## Credits and project notes

THE NULL TEST is an original indie game project. Its story, chapter structure, branching outcomes, evidence systems, and SVG room artwork were created for this project. The game is delivered as a static site through GitHub Pages.
