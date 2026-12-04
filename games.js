// Pocket Arcade game list: one place for names, shelves, pictures, pitches and how-to tips.
// Used by the home screen (shelves, Continue playing, Favorites) and by the first-open preview card.
// To add a game: add one entry here (file, shelf, pic) and its page. soon: true shows it under Coming soon.
window.ARCADE_GAMES = [
  // Adventures
  { id: 'farm', file: 'farm.html', name: 'Cozy Acres', what: 'Island farm', shelf: 'adv', pic: 'acres', best: 'acres_best', label: 'Farm level',
    pitch: 'Grow crops, raise animals and turn a little island into a busy village.', tips: ['Drag anywhere to walk, tap to act', 'Pick a tool from the bar first', 'Visit family farms and send gifts'] },
  { id: 'dungeon', file: 'dungeon.html', name: 'Deep Burrow', what: 'Dungeon adventure', shelf: 'adv', pic: 'burrow', best: 'dun_best', label: 'Deepest floor',
    pitch: 'Dig 25 floors down, beat 5 bosses and rescue the lost critters.', tips: ['Tap a square to walk there', 'Tap a monster to attack it', 'Orange squares get hit next turn'] },
  { id: 'critters', file: 'critters.html', name: 'Critter Quest', what: 'Catch and battle', shelf: 'adv', pic: 'critters', best: 'crit_tower', label: 'Tower floor',
    pitch: 'Pick a starter, catch critters and beat three island champions.', tips: ['Leaf beats Splash, Splash beats Sun, Sun beats Leaf', 'Tap the ring at the right time to catch', 'The yellow NEXT banner shows where to go'] },
  { id: 'diner', file: 'diner.html', name: 'Fish and Diner', what: 'Fish and cook', shelf: 'adv', pic: 'diner', best: 'diner_best', label: 'Best night', suffix: ' 🪙',
    pitch: 'Fish by day, run Grandpa\'s seaside diner by night, and fix it up with what you earn.', tips: ['Tap the water to cast, tap on "!" to hook', 'Hold to keep the fish in the green bar', 'Tap customers to cook, tap the grill to serve'] },

  // Action
  { id: 'survivor', file: 'survivor.html', name: 'Star Ranger', what: 'Space survivor', shelf: 'act', pic: 'starranger', best: 'surv_best', time: true,
    pitch: 'Hold the outpost against the swarm. Pick upgrades and evolve your weapons.', tips: ['Drag to move, you fire by yourself', 'Pick 1 of 3 upgrades each level', 'Survive as long as you can'] },
  { id: 'dash', file: 'dash.html', name: 'Rooftop Rush', what: 'Endless runner', shelf: 'act', pic: 'rooftop4', best: 'dash_best', suffix: 'm',
    pitch: 'Race across the rooftops at sunset. Chain coin combos, grab power ups and run as far as you can.', tips: ['Tap to jump, tap again to double jump, swipe down to slide', 'Grab coins in a row for combo bonuses', 'Magnet, shield and rocket shoes help you go farther'] },
  { id: 'hop', file: 'hop.html', name: 'Sky Climb', what: 'Jump and climb', shelf: 'act', pic: 'skyclimb', best: 'hop_best',
    pitch: 'Jet up the giant tower from the city rooftops, through the clouds and the storm, all the way to outer space.', tips: ['Hold the left or right side to steer', 'Turn on tilt to steer by tilting', 'Springs launch you higher, cracked grates break'] },
  { id: 'breaker', file: 'breaker.html', name: 'Gem Breaker', what: 'Brick breaker', shelf: 'act', pic: 'gembreaker', best: 'breaker_best',
    pitch: 'Smash through walls of gems deep in an old mine with power ups and your mine cart.', tips: ['Drag to move the paddle', 'Lift your finger to launch the ball', 'Clear every brick to win the level'] },
  { id: 'stack', file: 'stack.html', name: 'Sky Tower', what: 'Stack the tower', shelf: 'act', pic: 'skytower', best: 'stack_best',
    pitch: 'Drop each floor right on top of the last and build the tallest tower.', tips: ['Tap to drop the sliding floor', 'Overhangs get cut off', 'Perfect drops keep the floor wide'] },
  { id: 'evolve', file: 'evolve.html', name: 'Abyss', what: 'Eat and evolve', shelf: 'act', pic: 'abyss2', best: 'evo_best',
    pitch: 'Start tiny on a sunny reef. Eat, grow and evolve, then dive down to rule the deep.', tips: ['Drag to swim', 'Eat anything smaller than you', 'Flee the red ones'] },
  { id: 'dragon', file: 'dragon.html', name: 'Dragon Slayer', what: 'Dragon shooter', shelf: 'act', pic: 'dragonslayer', best: 'drag_best', label: 'Best stage',
    pitch: 'Blast the giant serpent piece by piece before it reaches the fence.', tips: ['Drag to move, your knight fires by itself', 'Break the body to reach the head', 'Chests drop coins and power ups'] },

  // Battle and strategy
  { id: 'defense', file: 'defense.html', name: 'Garden Defense', what: 'Tower defense', shelf: 'bat', pic: 'defense2', best: 'td_best0', label: 'Best endless wave',
    pitch: 'Plant towers to stop the bugs in an 8-chapter story with Fern and Pip.', tips: ['Tap an empty spot to plant a tower', 'Tap a tower to upgrade or move it', 'Stars unlock Garden Lab upgrades'] },
  { id: 'army', file: 'army.html', name: 'Army March', what: 'Idle battler', shelf: 'bat', pic: 'army', best: 'army_best', label: 'Best level',
    pitch: 'Level up your troops and push back the goblin horde.', tips: ['Tap a unit card to level it up', 'Tap the field to throw a fire bomb', 'Pick a power up every few levels'] },
  { id: 'veggie', file: 'veggie.html', name: 'Veggie Heroes', what: 'Garden battle', shelf: 'bat', pic: 'veggie', best: 'veg_best', label: 'Levels cleared',
    pitch: 'Grow vegetable heroes and stop the junk food invasion.', tips: ['Drag a hero card onto a patch', 'Tap a patch to upgrade it', 'Use Rain when things get busy'] },
  { id: 'idle', file: 'idle.html', name: 'Bloom Squad', what: 'Idle battler', shelf: 'bat', pic: 'bloomsquad', best: 'idle_best', label: 'Best stage',
    pitch: 'Free four heroes and heal a world drained of color. Earns while away.', tips: ['Tap the battle to attack', 'Level up heroes to reach new forms', 'Tap a glowing portrait for a special'] },

  // Puzzles
  { id: 'bakery', file: 'bakery.html', name: 'Bake Shop', what: 'Match 3 story', shelf: 'puz', pic: 'bakeshop', best: 'bake_best', label: 'Levels baked',
    pitch: 'Fix up Grandma Rose\'s bakery. 300 story levels, no lives, no timers.', tips: ['Swipe a treat to swap it with its neighbor', 'Match 4 or 5 for special treats', 'Spend stars on fix-ups to grow the story'] },
  { id: 'blocks', file: 'blocks.html', name: 'Block Fit', what: 'Block puzzle', shelf: 'puz', pic: 'blockfit', best: 'blocks_best',
    pitch: 'Drag pieces onto the grid and clear full rows and columns.', tips: ['Drag a piece onto the grid', 'Fill a row or column to clear it', 'Clear several at once for a combo'] },
  { id: '2048', file: '2048.html', name: '2048', what: 'Merge numbers', shelf: 'puz', pic: '2048', best: '2048_best',
    pitch: 'Swipe to slide the tiles. Matching tiles merge into bigger ones.', tips: ['Swipe in any direction', 'Keep your biggest tile in a corner', 'Free undo if you slip'] },
  { id: 'merge', file: 'merge.html', name: 'Cosmo Merge', what: 'Drop and merge', shelf: 'puz', pic: 'cosmo', best: 'merge_best',
    pitch: 'Drop planets into the jar. Two of a kind merge into a bigger one.', tips: ['Drag to aim, let go to drop', 'Merges in a row give combo points', 'Do not cross the line at the top'] },
  { id: 'arrows', file: 'arrows.html', name: 'Arrow Escape', what: 'Traffic puzzle', shelf: 'puz', pic: 'arrows', best: 'arrows_best', label: 'Streets cleared',
    pitch: 'Unjam Gridlock City. Tap cars to drive them out the way their arrow points.', tips: ['Only tap cars with a clear road ahead', 'Bumping another car costs a heart', 'Long cars block a lot, free them early'] },
  { id: 'bottles', file: 'bottles.html', name: 'Bottle Sort', what: 'Pour and sort', shelf: 'puz', pic: 'bottles', best: 'bottles_best', label: 'Orders done',
    pitch: 'Help Granny Mira brew potions: pour the colors until each bottle holds one.', tips: ['Tap a bottle, then tap where to pour', 'Pour only onto the same color or an empty bottle', 'Coins fix up the potion shop'] },
  { id: 'conveyor', file: 'conveyor.html', name: 'Color Conveyor', what: 'Color puzzle', shelf: 'puz', pic: 'conveyor', best: 'conveyor_best', label: 'Paintings',
    pitch: 'Send color shooters around the belt to zap a pixel painting back together.', tips: ['Tap a shooter to send it around the belt', 'It zaps the first block it faces of its color', 'Don\'t let the dock fill up'] },
  { id: 'sudoku', file: 'sudoku.html', name: 'Sudoku', what: 'Number logic', shelf: 'puz', pic: 'sudoku', best: 'sudoku_solved', label: 'Solved',
    pitch: 'Fill the grid so every row, column and box has 1 to 9.', tips: ['Tap a square, then a number', 'Notes mode for pencil marks', 'Hints are there if you get stuck'] },
  { id: 'nonogram', file: 'nonogram.html', name: 'Picture Logic', what: 'Picture puzzle', shelf: 'puz', pic: 'picturelogic', best: 'nono_done', count: true, label: 'Pictures',
    pitch: 'Use the number clues to fill squares and reveal a hidden picture.', tips: ['Numbers show runs of filled squares', 'Mark squares you know are empty', 'Start with the biggest numbers'] },

  // Cozy and creative
  { id: 'colorstory', file: 'colorstory.html', name: 'Color Story', what: 'Color by number', shelf: 'cozy', pic: 'colorstory', best: 'color_done', label: 'Pictures',
    pitch: 'Paint by number to bring gray Brightwater Village back to life.', tips: ['Pick a color, then tap or swipe its numbers', 'Find shows where the color goes', 'Each picture restores a place in the village'] },
  { id: 'stickers', file: 'stickers.html', name: 'Sticker Book', what: 'Sticker scenes', shelf: 'cozy', pic: 'stickers', best: 'stickers_done', label: 'Trips',
    pitch: 'Peel stickers and press them into place to fill your travel scrapbook.', tips: ['Drag a sticker up onto its matching shape', 'Fill a page to stamp the trip', 'Then decorate with bonus stickers'] },
  { id: 'crossstitch', file: 'crossstitch.html', name: 'Cross-Stitch Cottage', what: 'Stitch pictures', shelf: 'cozy', pic: 'crossstitch', best: 'stitch_done', label: 'Frames',
    pitch: 'Stitch little patterns for Grandma June and frame them around her cottage.', tips: ['Pick a thread, then tap or swipe its symbols', 'Each finished piece is framed in a room', 'No wrong taps for 3 stars'] },
  { id: 'wash', file: 'wash.html', name: 'Wash It Clean', what: 'Satisfying clean', shelf: 'cozy', pic: 'wash', best: 'wash_best', label: 'Jobs done',
    pitch: 'Spray away mud and moss for the neighbors and watch everything shine.', tips: ['Press and drag to spray', 'The water lands just above your finger', 'Bigger nozzles clean faster'] },
  { id: 'town', file: 'town.html', name: 'Little Town', what: 'Town builder', shelf: 'cozy', pic: 'town',
    pitch: 'Tap the sea to build a little island town, one block at a time.', tips: ['Pick a tool at the bottom, then tap the sea', 'The line under your goal says what to do next', 'Goals unlock boats, lamps, a windmill and a lighthouse'] },

  // Family and classics
  { id: 'chess', file: 'chess.html', name: 'Chess Academy', what: 'Learn chess', shelf: 'fam', pic: 'chess', best: 'chess_points', label: 'Chess points',
    pitch: 'Learn chess step by step, then play the computer or a friend.', tips: ['Tap a piece, then a square', 'Hint explains a good move', 'Lessons teach every piece'] },
  { id: 'solitaire', file: 'solitaire.html', name: 'Solitaire', what: 'Card classic', shelf: 'fam', pic: 'solitaire', best: 'sol_done', label: 'Wins',
    pitch: 'Relaxed solitaire with a daily deal, unlimited undo and islands to sail to.', tips: ['Tap a card to send it to the best spot', 'Draw 1 deals can always be won', 'Every win sails your ship to a new island'] },
  { id: 'fourinrow', file: 'fourinrow.html', name: 'Four in a Row', what: 'Drop four', shelf: 'fam', pic: 'fourinrow', best: 'c4_best', label: 'Beaten',
    pitch: 'Climb a ladder of 8 opponents or play a friend. Line up four to win.', tips: ['Tap a column to drop a disc', 'Block their three in a row', 'Win without undo for more stars'] },
  { id: 'dailyword', file: 'dailyword.html', name: 'Daily Word', what: 'Word a day', shelf: 'fam', pic: 'dailyword', best: 'word_best', label: 'Best streak',
    pitch: 'One word a day for the whole family, plus practice words any time.', tips: ['Green: right letter, right spot', 'Yellow: in the word, wrong spot', 'Share your colors with the family'] },
  { id: 'drawguess', file: 'drawguess.html', name: 'Draw and Guess', what: 'Family drawing', shelf: 'fam', pic: 'drawguess',
    pitch: 'Pass the phone: one person draws a secret word, everyone else shouts guesses.', tips: ['Add everyone\'s names first', 'Drawer picks 1 of 3 words', 'Tap Guessed! and pick who got it'] },
  { id: 'wave', file: 'wave.html', name: 'Wave Guess', what: 'Party game', shelf: 'fam', pic: 'wave', best: 'wave_best', label: 'Best score',
    pitch: 'One clue, one dial. How close can your group get to the hidden target?', tips: ['The clue giver peeks, then gives one clue', 'Everyone drags the needle together', 'Bullseye is 4 points'] }
];
window.ARCADE_SHELVES = [
  { id: 'adv', name: 'Adventures' }, { id: 'act', name: 'Action' }, { id: 'bat', name: 'Battle and strategy' },
  { id: 'puz', name: 'Puzzles' }, { id: 'cozy', name: 'Cozy and creative' }, { id: 'fam', name: 'Family and classics' }
];
