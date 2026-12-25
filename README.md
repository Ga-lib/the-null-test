# THE NULL TEST

A complete, mobile-first analog-horror psychological mystery built with Phaser 3 and vanilla JavaScript.

## Play

https://ga-lib.github.io/the-null-test/

The complete five-chapter experience includes eight main endings, a replay archive, three persistent secrets, and an additional hidden finale. Progress is stored locally in the browser that you use to play.

## Field guide

- **OBSERVE** records an object as watched during the current interval. Looking at an opened desk again can reveal new evidence.
- **INTERACT** performs available actions. The desk drawer becomes accessible after the chair moves; the exit lock can be tested after recovering the desk record and enough evidence.
- **WAIT** advances the experiment. Changes happen only when relevant objects are unattended.
- **JOURNAL** reviews collected evidence and stores a hypothesis. A hypothesis is not proof.
- **PAUSE** lets you resume or erase the local case file.

The intended investigation is not a linear checklist. Compare the three clocks, test what changes when you look away, inspect the desk after the chair moves, then revisit the opened drawer before filing a final interpretation.

## Evidence and endings

Chapter 1 contains seven possible evidence entries, including a contradictory second message in the desk. The exit leads to two competing interpretations:

- **The Facility Test:** the room is a controlled experiment measuring the observer.
- **The Adaptive Room:** something in the room learned to imitate the observer.

Your selected interpretation is saved with the case file and changes the evidence discovered in the Memory Archive. The archive interpretation then changes the Subject Interview. All three choices combine into one of eight distinct final outcomes.

## Chapter 2 — Memory Archive

The archive's camera feeds, cassette, and FILE 00 react to the Chapter 1 interpretation. The evidence is not identical across playthroughs: the facility-test path reveals an operator and calibration records, while the adaptive-room path reveals a learned shadow and imitation data.

## Chapter 3 — The Subject Interview (hidden)

A third room becomes available only after completing the Memory Archive and inspecting the one-way mirror after FILE 00 is decoded. Follow the reflection to enter the interview room. Play the subject recording, wait for the room to respond, decode SESSION 00, and file a final interpretation. The chapter has its own evidence log and hypothesis. Its dialogue and subject recording reflect both earlier decisions. The final report combines all three choices into eight possible named outcomes.

## Development

- No paid services or API keys.
- All three rooms use original SVG artwork, with Phaser Graphics for state changes and selection feedback.
- Ambient dust, phosphor flicker, signal tears, and a low synthesized room tone reinforce the surveillance atmosphere.
- Keyboard shortcuts 1–5 mirror the five investigation controls; Escape closes open panels.
- Phaser 3 is loaded from jsDelivr.
- GitHub Actions checks JavaScript syntax, runs the rule-engine tests, and deploys to GitHub Pages.
- The service worker caches the core game files for repeat visits; the initial load needs an internet connection.

## Eight post-session epilogues

The final interview now resolves into eight distinct epilogue scenes. Each three-choice path has its own visual composition, environmental reveal, and post-credit line. The selected epilogue is stored in the local case file and can be reopened when the completed investigation is resumed.

## Chapter 4 — The Carrier Room (hidden finale)

The fourth chapter unlocks after viewing the post-session epilogue. The receiver reel contains the three decisions from the completed case. Observe the console, play the reel, wait while the receiver is unattended, decode the carrier, and recover four records to open the floor hatch. The final choice reframes the entire investigation: either the rooms assembled a message for a future listener, or the listener was always part of the record.


## Post-game system — Case Archive

The Case Archive stores completed run signatures, named outcomes, and final carrier verdicts. Starting a new investigation archives the completed run before resetting chapter progress; permanent discoveries survive replay. Three hidden records can be found across replays and specific choice paths: GHOST SESSION, ZERO FILE, and OBSERVER SIGNATURE. The archive is available from the pause menu and final carrier report. Existing version-5 saves migrate forward without losing current investigation progress.

## Case backup and restore

Open the in-game menu and choose **EXPORT CASE BACKUP** to download a JSON copy of your current investigation, completed-run archive, and discovered secrets. Keep this file somewhere separate from the browser. On another device or after clearing browser data, choose **IMPORT CASE BACKUP** and select the saved JSON file. Import replaces the case currently stored on that device, so export the current case first if you may need it. Backups are local files; no account or server upload is involved.

## Hidden Chapter 05 — Origin Room

Collect all three permanent secret records (GHOST SESSION, ZERO FILE, and OBSERVER SIGNATURE), then open **CASE ARCHIVE** and enter **ORIGIN ROOM**. The three-stage interrogation records your interpretation of the network's origin and seals a permanent verdict in the case archive. Your answers are saved between sessions.

## Chapter 5 — The Origin Room (playable hidden chapter)

The Origin Room is a separate environmental investigation, unlocked only after all three permanent secret records are recovered. Inspect the terminal and signal mirror, leave the mirror unwatched for an interval, recover the authorless spool, then inspect the observation window to complete the four-record puzzle and open the exit. The three-question origin interrogation is gated behind the environmental finale. Progress is saved locally and included in case backups.


## Release 1.0.0 — installation and final chapter polish

THE NULL TEST can be installed from a compatible mobile browser using **Add to Home Screen** / **Install app**. The web app manifest provides the app name, standalone display mode, theme color, and original icon. The service worker caches the local game shell, artwork, and Phaser runtime for repeat visits. The first visit requires an internet connection for the runtime and web fonts; if fonts are unavailable, the game falls back to system monospace fonts. Chapter 5 has accessible object controls and a four-record evidence gate before the final origin verdict.
