# THE NULL TEST

A mobile-first, hand-drawn psychological mystery built with Phaser 3 and vanilla JavaScript.

## Play

Open the published game on a phone or desktop:
https://ga-lib.github.io/the-null-test/

The game is an early playable prototype. Progress is stored in the current browser using localStorage.

## Play locally

Serve the repository root with any static web server and open index.html. Phaser is loaded from jsDelivr, so an internet connection is needed.

## Controls

- **OBSERVE:** tap an object to inspect it and record that it was watched during the current interval.
- **INTERACT:** tap an object to reveal available actions, such as examining the desk drawer or testing the exit lock.
- **WAIT:** advance the experiment. Unattended objects may change.
- **JOURNAL:** review evidence and save a hypothesis.
- **PAUSE:** resume or erase the local case file.

The distinction matters: observing an object changes the experiment's record; interacting with it performs an available action.

## Current playable slice

Chapter 1 contains one observation room, three clocks, a desk, a movable chair, a locked exit, a field notebook, deterministic hidden rules, an evidence journal, a hypothesis field, local saves, and two possible interpretations.

The intended evidence path is to compare the clocks, leave objects unattended across intervals, examine the desk drawer after the chair moves, then test the exit lock.

## Development

- No paid services or API keys.
- Room art is drawn with Phaser Graphics.
- Phaser 3 is loaded from jsDelivr.
- GitHub Actions runs syntax checks and Node tests, then publishes the site to GitHub Pages.
- The game is a prototype, not a finished release.