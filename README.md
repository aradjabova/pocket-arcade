# Pocket Arcade

Six ad-free games made for iPhone. No ads, no tracking, no accounts, no waiting for lives. Scores and saved games stay on your own phone.

| Game | How to play |
| --- | --- |
| **Sprout Survivor** | Drag anywhere to move. Sprout attacks on its own. Collect gems, pick an upgrade each level, and survive the swarm. Coins from each run buy permanent upgrades. |
| **Cosmo Merge** | Drag to aim, lift to drop. Two matching planets merge into the next size up. Keep the jar below the line. Your jar is saved if you close it. |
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
- `survivor.html`, `merge.html`, `blocks.html`, `2048.html`, `breaker.html`, `stack.html`: one file per game
- `common.css`, `common.js`: shared look, sound and saved scores
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: home screen app and offline support

Plain HTML, CSS and JavaScript. No build step, nothing to install.

When you change a game, bump the version in `sw.js` (for example `pocket-arcade-v2` to `v3`) so phones pick up the new copy.
