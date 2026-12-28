# Gus

## Pixel Pets (pixelpets.js), 4 games
- Tenths in Pixels (4.NF.C.5-1), Bars and Pixels (4.NF.C.5-2), Pull the Light (5.NBT.B.7-2), A Bit of a Bit (5.NBT.B.7-4).
- My change to the plan: the pixels the child lit hop together into a pet made of exactly that many pixels, for wins and for misses.
- Weak: in Pull the Light the screens of a product over 1 are small on a phone (about 9 px a pixel). The point keys are small arrows; the sign can be tapped or swiped too.
- Weak: 25 pixels one by one is a lot of taps in Bars and Pixels round 2 (2 bars and 5 pixels is the short way). Not tested with a real child.
- Note for the lead: on this machine Playwright 1.63 throws inside the sandboxed frame when a context has serviceWorkers: 'block', so I ran the checks with a local stand-in without that option. No repo file changed.
- Later: Pip, a pixel cat, is the host now, and round 1 to 4 of Tenths in Pixels show what a bar and a pixel are worth.

## Ferry Dock (ferrydock.js), 5 games
- Load Every Ferry (4.NBT.B.6-1), Send the Fleet (4.NBT.B.6-2), Full Boats Only (4.NBT.B.6-3), The Spyglass (5.NBT.B.6-1), Build the Deck (5.NBT.B.6-2).
- Five different jobs: share trucks, buses and cars; send 100, 10 or 1 boats; only a full boat sails; a pier to scale with a zoom lens; an area deck to scale.
- Weak: in Load Every Ferry the loads on 6 ferries are tiny colored blocks; the number on each ferry's board carries it.
- Weak: in The Spyglass with 256 boats the blocks of ten are 3 units wide, so a finger lands near it and the +10 and -10 keys do the rest.
- Weak: Full Boats Only is easy to finish by swiping until the boat will not go. That is the idea, but it does not ask the child to write r 3 alone.

## Crystal Cave (crystalcave.js), 6 games
- No Copycats (4.NF.B.3-2), Crack a Whole One (4.NF.B.3-3), Copy the Shard (4.NF.B.4-1), Tip the Carts (4.NF.B.4-2), One Cut Fits Both (5.NF.A.1-1), Same Shards First (5.NF.A.1-3).
- My change to the plan: No Copycats is about three friends who eat the same amount but never the same pieces.
- Weak: 1 + 4 and 4 + 1 count as the same way (the friend says copycat). A teacher could see it the other way.
- Weak: in Tip the Carts the shards on a cart are drawn narrower than in the rack; only the rack is to scale. The rack is a choice of two.
- Weak: One Cut Fits Both needs 19 to 23 taps in the last round; a slide over the picture turns the wheel faster. Any cut that fits both is right (12 or 24).
- Same Shards First is the longest job of all my games: turn the wheel, then crack, then take out.

## Wizard Kitchen (wizardkitchen.js), 5 games
- Zap It Small (4.MD.A.1-1), Fill One, Copy It (4.MD.A.1-2), The Recipe Scroll (4.MD.A.1-3), Slide the Snake (5.MD.A.1-1), The Soup Lift (5.MD.A.1-2).
- My change to the plan: the child cooks and watches. Too little makes a teeny guest, too much boils over; the soup lift stays put, rises gently or goes through the roof.
- Weak: Zap It Small is a choice of three wands plus zapping; the total is counted for the child.
- Weak: in Slide the Snake the board has 7 places, so a digit pushed off the board bounces back (2,400 can only slide right).
- Weak: gallons on a lift are weighed against quarts, which is right for water but not said.

## Changed after the first save
- All my worlds teach with their own `lesson` lines. lesson.py is clean on all 20 games.
- Fixed a real bug in Pixel Pets and Ferry Dock: a sprite with both `drag` and `tap` also gets a click when a drag ends, so one drag added two.
  Any shell with `drag: true` and `tap` on the same sprite has this. My fix is the small `still(sprite)` helper in my shells. The robot does not see it, because it checks `drag` and `tap` apart.

## Bonus world, being built now by Gus (please pick something else)
Gus | marblemill | Marble Mill | A wooden marble machine on a workshop wall. Drop sorters (2, 3, 4 or 5 fair chutes) into it, open the trapdoors, pick the cup, press Release and WATCH: every marble rolls, clicks and lands. 2/3 of 12 marbles means 3 fair chutes with 2 doors open. Two sorters in a row multiply fractions: 1/2, then 3/4 of that. The wrong cup runs over or stays half empty. | 5.NF.B.4-1 5.NF.B.4-2 (second games)
- Done: Marble Mill (marblemill.js), 2 games: Fair Chutes (5.NF.B.4-1) and Two Sorters (5.NF.B.4-2). The runs are SVG motion, so the marbles fall at the same speed on every phone; with less motion on, the end picture shows at once.
- Weak: the green line under the game gives the sum away while the marbles are still rolling. The kit prints it the moment a round is won.
- Weak: 5 or more marbles rolling over a small cup lie in a neat row on the bench. They do not bounce off each other.

## Reasons and "Watch one first"
- Every question in my five worlds now has a reason (the circus is in town, the stew cooks for 3 hours, Frog gets 2/3 of the marbles), and each kind of round has its own `how` lines.
- Checked last: check.py on all 22 games and lesson.py on all 22, clean. The opening example was looked at in 3 games (Two Sorters, Full Boats Only, The Soup Lift).
- Not tested: a real phone, a real child, and sound (this machine has none).

## Shrink Ray (shrinkray.js), 5 games
Doctor Crumb, a hamster with wild hair, and an old movie ray. Load it, zap, and watch every lens do its step.
- shrink-ray-tiny-doors (4.NBT.A.1-2): one ÷ 10 lens for every place. 700, 70, 7. A looking glass shows whether the pet fits its door.
- shrink-ray-slab-strip-crumb (5.NBT.A.1-2): a slab is 1, a strip 0.1, a crumb 0.01, true to scale. Pick 1/10 or x 10.
- shrink-ray-the-zero-hen (5.NBT.A.2-1): lenses slide the digits, Henrietta lays a 0 in each empty place. One round needs no egg.
- shrink-ray-which-door (5.NF.B.5-1): every pet has a fraction lens. Send it to under, just or over BEFORE the zap.
- shrink-ray-build-a-lens (5.NF.B.5-2): fill lenses slice by slice so each pet gets smaller, stays, or grows.
Weak spots:
- Tiny Doors: the snail is always drawn the same size at the start, 40 cm or 9,000 cm. After one lens it is a speck; that is honest (10 times) but small on a phone.
- Tiny Doors and the hen can be solved by counting zeros; only the lesson and the slide say why.
- Slab, Strip, Crumb: a crumb is about 5 pixels wide on a phone. A dashed ring marks the crumbs. "Gone?" is shown for smaller than a crumb.
- Zero Hen: the green sign shows the finished number while the hen is still laying.
- Which Door: four pets in one door stand on top of each other; the lens cards stay readable.
- Build a Lens: any number of slices on the right side of a whole is accepted, on purpose.

## Taps land on the real thing (Deesha's rule, 2:50 PM)
Checked with real taps on the object and next to it: Zap It Small (the very bar you tap breaks), Tip the Carts (the very cart you tap tips, any order), Full Boats Only (the boat),
Crystal Cave lamps (a whole crystal cracks, a loose shard comes out, only the open lamp takes a shard), the cutting wheels, the copy tray (tap a placed shard to take one off), Build a Lens (the lens).
Shrink Ray warm-up: the ray itself, not the whole room. A swipe over the carts, bars or boat still works anywhere near them.
Note for Dash: shrinkray is saved (5 games, all its skills). Nothing left to do there.
