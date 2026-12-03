# Pocket Arcade

Twenty-one ad-free games made for iPhone. No ads, no tracking, no accounts, no waiting for lives. Scores and saved games stay on your own phone.

| Game | How to play |
| --- | --- |
| **Dragon Shooter** | Drag to move. Your knight fires on its own. Break the numbered dragon body, then destroy the head before it reaches the fence. Coins buy upgrades, and clearing stages unlocks new weapons. |
| **Sprout Survivor** | Drag anywhere to move. Sprout attacks on its own. Collect gems, pick an upgrade each level, and survive the swarm. Coins from each run buy permanent upgrades. |
| **Cosmo Merge** | Drag to aim, lift to drop. Two matching planets merge into the next size up. Keep the jar below the line. Your jar is saved if you close it. |
| **Sky Hop** | Hold the left or right side to steer while you bounce up. Springs, moving and crumbling platforms, and dandelions that carry you up. |
| **Sprout Dash** | Tap to jump, tap again to double jump, swipe down to slide. |
| **Tide Pool** | Eat smaller creatures, avoid bigger ones, and pick a new trait each time you evolve. |
| **Bake Shop** | Bakery match-3 with striped treats, golden whisks and level goals. No lives or timers. |
| **Sudoku** | Four difficulties, notes, undo and hints. Every puzzle has exactly one answer. |
| **Picture Logic** | Nonograms: fill squares to match the number clues and reveal a picture. Endless random puzzles too. |
| **Critter Quest** | Creature collector: pick 1 of 3 starters, catch 28 critters, beat 3 Champions for 3 Badges, then climb the Champion Tower. Daily Trek and rare Sparkle critters. |
| **Deep Burrow** | Story dungeon crawler: tap to walk, rescue Sprout's lost family across 25 floors and 5 bosses, grow Sprout with cards and gear, and upgrade the Home Burrow between runs. |
| **Garden Defense** | Story tower defense: 8 chapters, 8 plant towers with special forms, Garden Lab and endless mode. |
| **Chess** | Play the computer at four levels with a coach that explains good and bad moves, hints and a danger view. Or learn step by step with 19 hands-on lessons and checkmate puzzles. Two-player mode too. |
| **Veggie Heroes** | Plant veggie heroes on garden patches (tap or drag) and stop the junk food before it reaches your garden. Upgrade patches with stars. |
| **Army March** | Idle battler: troops march out to stop goblins. Level up 5 units, pick power-up cards, throw fire bombs, and retire for medals from level 15. |
| **Sprout Squad** | Idle battler with a story (The Great Wilt): 5 heroes with 4 forms each, weapons, relics, 5 worlds that get their color back, and Replant to grow stronger. Earns while you are away. |
| **Cozy Acres** | Pixel island farm: pick a girl or boy farmer, drag to walk, farm 18 crops, raise 6 kinds of animals, build and expand, sail to 2 more islands with a mine, and visit family farms to leave hearts and send gifts. |
| **Block Fit** | Drag pieces onto the 8x8 board. Fill a row or column to clear it. Clear several in a row for combo points. Your game is saved if you close it. |
| **2048** | Swipe to slide tiles. Matching numbers merge. Free undo. |
| **Brick Breaker** | Drag to move the paddle, lift your finger to launch. Endless levels, plus multi ball, wide paddle and extra life power ups. |
| **Stack Up** | Tap to drop each block. Overhangs get cut off. Three perfect drops in a row grow the block back. |

## Put it online with GitHub Pages (free)

1. Create a new public repository on GitHub, for example `pocket-arcade`.
2. Upload every file in this folder to the repository (Add file, then Upload files).
3. In the repository, go to **Settings > Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
5. After a minute or two your arcade is live at `https://YOUR-USERNAME.github.io/pocket-arcade/`.

## Add it to your iPhone home screen

1. Open your GitHub Pages link in Safari.
2. Tap **Share**, then **Add to Home Screen**.
3. Open **Arcade** from your home screen. It runs full screen and keeps working offline.

## Password lock

Every game page is encrypted, so nobody can play the games or read their code without the password, even by opening the files here on GitHub. Each phone asks for the password once and then remembers it. The home screen app counts as its own browser on iPhone, so it asks one more time there.

Only the locked pages belong in this repository. To change a game, unlock the pages back into editable files, edit them, then lock them again (Python with the `cryptography` package):

```
python3 lock.py unlock . ../arcade-source "your password"
python3 lock.py lock ../arcade-source ../arcade-locked "your password"
```

## Back up your progress

Scores and saved games live on each phone. On the arcade home screen, tap **Make backup code** and keep the code in Notes. Paste it into **Restore from code** on a new phone or after clearing Safari.

## Files

- `index.html`: the arcade home screen
- One `.html` file per game, plus `art-` for the pictures used in Bake Shop, Critter Quest, Cozy Acres, Army March, Dragon Shooter and Veggie Heroes
- `common.css`, `common.js`: shared look, sound and saved scores
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: home screen app and offline support

Plain HTML, CSS and JavaScript. No build step, nothing to install.

When you change a game, bump the version in `sw.js` (for example `pocket-arcade-v2` to `v3`) so phones pick up the new copy.
