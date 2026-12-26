# Retro Arcade

Seven small games that run in a phone's web browser and can be installed to the home screen like an app. They work offline once installed.

- **Firefly Frenzy** (`firefly.html`): a maze-chase game. You're a firefly collecting glow-orbs in a night garden while four beetles chase you. Eat a moonflower and the beetles flee, so you can catch them for bonus points. Swipe or use the on-screen arrows.
- **The Lighthouse at Gull Point** (`adventure.html`): an 80s-style text adventure. Type commands like `NORTH`, `TAKE ROPE` or `OPEN DRAWER` to relight the lighthouse before a ship hits the rocks. Type `HELP` for instructions and `HINT` if you get stuck. Progress saves automatically. Once it's solved, type `NEW` for a randomly generated adventure (haunted manor, jungle temple, space station, pirate island, wizard's tower or polar base). Each one has a different map, puzzles and hiding places. The generator lives in `adventure-gen.js`.

- **SWARM** (`swarm.html`): an arcade shooter. Drag to steer, hold to fire, and hide behind the shields.

- **Daily Word Search** (`wordsearch.html`): find 12 hidden words in a 12×12 grid. There is a new topic and puzzle every day (easier early in the week, harder at the weekend), plus random puzzles whenever you like.
- **Neon Bricks** (`bricks.html`): a brick breaker. Slide a finger to move the paddle; catch capsules for power-ups. The ball starts slow and speeds up each level.
- **Asteroid Drift** (`asteroids.html`): slide a finger anywhere to move the ship; it aims and fires at the nearest rock by itself. Starts with three slow rocks and gets busier each wave.
- **Starfall Pinball** (`pinball.html`): tap the left or right half of the screen to flip, hold and release to launch. Star lanes raise the multiplier, comet targets relight the ball saver, and three black-hole hits start multiball. Six missions in turn light the planets and set off a Supernova (triple points), with an extra ball, a skill shot and rank titles along the way.

## Install on your phone
1. Open the GitHub Pages link on your phone.
2. **iPhone (Safari):** tap Share, then **Add to Home Screen**.
   **Android (Chrome):** tap ⋮, then **Add to Home screen** or **Install app**.

## Hosting
These are plain HTML files with no build step. To publish them, open the repository's **Settings → Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
