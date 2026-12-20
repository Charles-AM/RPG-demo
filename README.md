# Filler Arc Survivor

**Chapter 01 · Petals Before the Blade**

Nari is a third-class disciple on crowd duty at Mount Hua. A duel is about to spill into the courtyard. Watch for the petals, listen for three bells and decide how to spend your one burst of Petal Step.

![Nari at Mount Hua](art/title.webp)

## Play locally

Open `index.html` in a modern browser with the `art` folder and scripts alongside it. No build, account, API key or package installation is required. For a stable save location, run the following in the project folder and visit [localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

- Tap the ground to run or walk with WASD or the arrow keys. Hold Shift to run.
- Follow the gold marker. Tap it, select the objective button or press E to approach and interact.
- Choose one action at each bell. Exploration has no countdown. Only story choices consume Petal Step.
- Press Escape to pause. Settings include sound and reduced motion.
- Collect three endings across eight paths. Surviving reveals the first bell clue.

Progress saves after each choice in the current browser and origin. Closing mid-walk returns you to the last decision checkpoint. Direct file storage depends on browser settings. Private sessions, clearing site data and changing origins can lose access to progress. A blocked save still allows play for the session.

## Structure and tests

This first chapter uses plain JavaScript, CSS sprite sheets, parallax scenery and synthesized bell tones. Artwork was AI-generated for this project. The movement currently uses six poses and the dialogue uses three expressions. The other four worlds and the shared epilogue are future work.

- `story.js` defines the scenes, rules, endings and save format.
- `game.js` handles controls, camera, animation, audio and checkpoints.
- `index.html` and `style.css` provide the screens and responsive layouts.

Run from the root with Node 20 or newer.

```sh
node --test story.test.js
node game.smoke.cjs
```

The smoke harness uses a minimal DOM and clock simulation. It covers each path at three viewport dimensions, resuming during a transition and blocked storage. It does not render CSS. For visual QA, check desktop and portrait touch layouts, Nari’s feet during movement, the three portraits, both animation settings and reload after the second bell.

## Single-file playtest

Run `node pack.cjs` followed by `node game.smoke.cjs --offline`. Open `dist/Filler-Arc-Survivor.html` in a browser. This portable build includes all six assets, styles and game logic. No server or network is needed to play. Keep the same file location and browser for the best chance of retaining local progress.
