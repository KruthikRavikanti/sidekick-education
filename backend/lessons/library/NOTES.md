# Authoring notes (what the checker and robot taught me)

- Every number above ten that is spoken needs a fact, the problem, or a piece that the checker counts as showing it.
  numberpath squares do not count: add counting facts like "11 + 1 = 12".
- numberpath to 20 fits at "full"; on an upright phone it is small but passes.
- choose options can carry "hear" so a K child can listen to a number or word.
- Number words in a row get joined into one number: "thirty, one row" reads as 31, "ninety, one hundred" as 9100. Separate them with words.
- hundredchart hop: times counts the jumps after from (from 70 by 10 times 3 reaches 100).
- A tap turn leaves a ring on the tapped cells. Use the piece's clear before the next part so old rings don't confuse.
- "easy" is a banned word, even in "it's easy to". A piece at full leaves no room at left: put wide pieces at right if something goes left.
- New piece `countboard` (built for K counting): n things (1 to 20) as line | rows | circle | scatter, icon or dot.
  count n marks the next ones with numbers (scatter in reading order); arrange moves them (marks go); start flag;
  taps mark/unmark; tap turn count works. Circle is a wide ring and scatter is at most 3 rows, so both fit the
  290 px zone.
- Every zone is 290 px tall. A piece taller than that is shrunk, so lay things out wide.
- blocks labels now say "1 ten", "1 one".
- New piece `matchrows`: two rows (n up to 12, icon, label, wide, big); pair, extra, line, count; tap groups r0 and r1.
- towers colors: sun, lime, orange. Taps on towers count across all towers, so a tap turn can't target one tower.
- No fork or spoon icons: pick objects that have icons (dogs and bones, cats and hats, fish and ducks).
- polygon shapes take `turn` (degrees) and there is a `turn` op; size 0.4 to 1.
- pictures `big: true` draws things twice the size: use it for one or two things up close.
- New icons: flatcircle, flatsquare, flattriangle, flatrectangle, cube, sphere, cylinder, cone, door.
- Icons on cream cards (pairs, choose buttons) must not be cream or white.
- The checker allows "behind" only as a position word ("behind the box", "behind it").
- "gap" is banned too: say "opening" or "empty space" (avoid "gaps" as well, the checker misses the plural).
- New piece `sticks`: shape triangle|square|rectangle|pentagon|hexagon; placed, gap, bent, clay, guide; place, take, close, bend, straighten; knobs add/take a stick (value = sticks down).

## Measurement (K.MD)
- New piece `weighpans`: pictures in two pans, `held: true` starts level, `release` drops the heavier side. Each side has its own `weight`, so a `big: true` balloon can be light. Its change op is `load` (`put` is a board op and can't be a piece op).
- `lengths` now takes one thing, and each thing can have `start` (units over when not lined up). Use start to make the shorter thing stick out farther, so the "line up the ends" slip is real on screen.
- `beaker` level changes with `pour` (`to`), not `set`.
- `towers` with a label like "tree": set `numbers: false` when the count isn't the point.
- `pictures` groups can each be `big: true` (just that group). Good for "the big pictures aren't more".
- `bins` cards can repeat ("icon:cat" three times) as long as all copies go to the same box in a sort turn.
- Number turns take no `reply` or `must`. In You try, use a choose turn with number options when each answer needs its own reply. Order turns take no `must`.
- K and grade 1 story problems: show pictures, not the `wordproblem` piece. Kids this age hear the story; the word problem text shrinks to unreadable on a phone.
- The `pictures` op `group` (n, icon) adds a new group, good for "more came".
- `coins` takes `values: false` (hide the cents written on coins, to know them by look) and `names: true` (coin names underneath). Penny draws orange: say "the only coin that isn't silver", not "brown".
- `pictures` takes `graph: true` with `per: 1` for a real picture graph (columns from the bottom, names underneath). apple and orange icons look alike: never put both in one picture.
- New piece `weekdays`: Sun to Sat, `today`, `tags` writes yesterday and tomorrow, taps for days. Use `short: true` so a phone can read it.

## K reading
- `write` takes `empty: true`: blanks draw as empty boxes. Use it whenever the answer could be a ? mark (end punctuation).
- In `write`, a blank must be its own token: "The cat [a]" works, "The cat [a]." does not.
- `spellchange`: run `change` before `join`, even with rule none.
- The `net` icon looks like a magnifying glass. Don't use it for the word net.
- `pictures` can't sit at left. Put the word piece (soundboxes, write) at left and pictures at right.
- `scene` positions: on, in, below (say "under"). `word: false` hides its own label.
- New piece `storypage`: a book page (picture + up to 2 lines, or 3 lines with no picture). `point` moves a finger under word i (count all words from 0), `path` draws the reading arrows, `spaces` lights the gaps, `numbers` numbers the words, taps ring words.
- Don't use a `tiles` piece of empty strings as an order turn target: it draws as blobs. Use `shades` with `open: []` and `set` it after, or letter tiles for letters.
- Two words side by side (dog / run, cap / cape): one `tiles` piece with `kind: word` at full. Two `write` pieces at left and right sit at different heights and look off.
- Choose options read aloud by "hear": in a reading lesson where the kid must read the word, make hear say "the first word", not the word itself.
- A step is one of say, do, wait, turn. Put board actions inside a say as {"t": ..., "do": [...]}.
- `evidence` takes `big: true` (bigger print, narrower card). Use it in K to 2 so the sentences can be read on a phone.
- Turn cards: keep the ask under about 20 characters when options are long, and option text under about 18. The robot fails a card whose question wraps past two lines.
- `storypage` takes `bigpic: true` when the lesson is about the picture. `venn` has no write op: give it the card and drop it.

## Dec 14 (K reading, RL.K.6 to 9)
- After every kit rebuild, read the "problem(s)" count. Four style clashes had crept in (bookparts .bk/.pt, matchrows .ex, storypage .pic). Renamed to bpb/bpt, mrx/mrk, spic. Piece ops must not share a board op name (mark, put, show...): storyrows uses tagcol.
- matchrows rings used box-shadow; switched to outline (no shadows rule).
- book piece: big: true gives readable bylines on small screens. Use it whenever a turn asks about the author or illustrator.
- New piece storyrows: two stories as rows of picture panels lined up part by part. Columns tap, tagcol marks same or different. Good for RL.K.9, RL.1.9, RL.2.9 and any compare-two-versions lesson for young readers. twotexts is too wordy for K.
- A "picture shows" lesson needs the picture to show the event, not just the character (Max plus the hat, not Max alone).
- K choose turns with sentence-length options: use 2 options, not 3. Three sentence chips pass the robot but the card shrinks to tiny print on desktop.
- K writing skills: make the finish an order turn that builds the sentence from word chips, then show the result on a storypage (light op colors key words). Checkable, and it feels like writing.
- New icons: panda, truck (pictures.js). web and panels now take big: true for K print sizes.
- storypage limits are only enforced when the robot plays the lesson: 5 words a line, 2 lines with a picture.

## Grade 1
- "gap" is a banned kid word even for geometry. Say "opening".
- New piece solidstack: a tower of cubes, boxes, cylinders, cones and spheres. apart, names, outline (cubes only).
- pie circles take sizes: [3, 1] for a circle cut into pieces that aren't equal. Better than a pie chart for "is it halves?".
- New piece unitline: a thing with paper clips or cubes under it, laid even, with spaces, overlapping, mixed sizes, or short. ticks show unit edges; adjust adds units.
- clock hands are markable parts: hour, minute. Clock numbers spoken above ten (12) need a fact like 6 + 6 = 12 unless the problem says it.
- hundredchart takes big: true (54px cells) for charts of 40 numbers or fewer. Spoken counting runs need n + 1 facts for each number above ten; the chart doesn't back them. 'one hundred, one ten' joins to 101: say 'a hundred, a ten'.
- A number turn's proof must END in the right answer: for 'how many ones in 15' write 15 - 10 = 5, for 'tens in 50' write 50 ÷ 10 = 5. blocks chips: false hides the counts when they'd give the answer away.
- New piece blockspair: two numbers as rods and cubes on one floor with a sign between. Use it instead of two blocks pieces at left and right (those sit at different sizes).
- Every Finish turn should change the board in then (take, hop, answer, join) so the last frame shows the answer, not the starting picture.
- Kindergarten recheck after all kit changes (Dec 15): 126 of 126 passed the checker and robot.
- balance takes big: true (60px weights, 3 a row) and box: '?' for the mystery box label. Use both for K to 2.
- Never ask about zone position (the left one, the right one): on a phone the left and right zones stack top and bottom. Label things A and B, or use one piece.
- write size big overflows when the filled line passes about 22 characters: keep big sentences short. tenses point now takes time (when is the step timing field).
- Word indexes (proofread fix i, storypage light, agreement subject/verb) are not checked by anything: count from 0 and read the last frame's sentence before marking done. L.1.2-1 first capitalized came instead of sam.
- write with no size draws big: a filled sentence over about 22 characters runs off a phone. Use size small for long sentences.
- Icons on cream cards (bins, sort cards) can wash out (snow, rain, rock, bed). For K to 1 sorts with tricky icons, use short word cards.
- vowelsound: use big: true for K to 2, and quiet: true whenever the board must not give the answer away (the sound name shows only after sign, set or a switch).
- bins: use big: true for K to 2 (2 bins go 460 wide; 3 or 4 bins stay 620). All K and grade 1 bins lessons now use it.
- syllables: the joined word now shows with no gap between beats, centered (it used to read "rab bit").
- scoops: the piece is as wide as its sentence now, so short sentences print larger on phones.
- Choose options: keep the two or three options together under about 30 characters, or the turn card shrinks to tiny print on desktop. A retell can be "lost it, found it".
- Reading a printed word with text options lets a kid match letters by eye. Better: key-word picture options (icon:apple for short a, icon:rain for long a), rhymes ("said, like red"), or meaning ("now" / "before").
- text piece for grade 1 passages: size big with wide 560, so phones print it near 16px.
- causeeffect: big: true for K to 2 (560 wide, 25px boxes).
- An order turn into word tiles: start the tiles as "?" (empty strings draw as blobs), and keep items to one short word each.
- diagram: big: true for K to 2 (21px labels, kept inside the frame). twotexts: big: true (25px). A 3-bin big sort stays in one row.
- Every fill-in form piece (theme, fivew, summary, kwl, notes, oreo, stretch, reasoning and the rest built on FORM) takes big: true (600 wide, 25px words). storymap, tchart (ORG) and charactermap take big too. Use big for K to 2.
- page and pointofview take big: true too. Icons that wash out on cream pages: snow, rain, rock, bed. Pick colorful ones (sun, dog, owl, bee).
- write piece: filled blanks make lines longer than the width guess, so keep any line with a blank under about 20 characters, or put the blank on its own line. keyboard now has a shift key (tap value shift).
- polygon and geoboard take big: true. A geoboard is height-limited on the board, so big mostly helps the area legend.
- benchmark cards have fixed pictures (an inch is the top part of a thumb). Say what the card shows. unitline has lay double (every unit twice as long).
- Never write a.m. or p.m. in kid text: the sentence splitter breaks at the dot. Use AM and PM. Number line points need their own k names or the next point replaces the last.
- dotplot and graph take big: true.
- Number lines for count-on or skip-count questions: labels ends, plus a labeled start point, or the line shows the answer.

## Grade 2 adding and subtracting (2.NBT.B)
- Keep the problem and answer short (like "245 + 178 = ?" and "423"). Long ones overflow the top bar on phones. The lesson can explain the idea; the top bar only holds the problem.
- A slip tile has to be the number the slip really makes. Writing each place's total without carrying: 358 + 276 gives 5|12|14 = 51214.
- The strategy piece sizes itself for all its lines, so at one line it looks small and empty. Show the problem with a write piece first, then swap in the strategy piece when the lines start coming.
- Don't use "easy" anywhere. "A friendly number" works instead.

## Grade 2 story problems, facts, odd and even, arrays, symmetry, patterns (2.OA, GA-2)
- New `big` options: tape (470 wide, 58 tall bars, 28px text), wordproblem (500 wide, 29px words), oddeven (dots 1.45x, verdict 28px). Use them for K to 2.
- Never put a "?" in the middle of a spoken line ("Which bar shows 28 + ? = 51?"). The sentence splitter cuts there. Say "the missing number" or "the question mark" out loud; "?" is fine inside options, tiles and piece text.
- Grid dots: unshaded dots were nearly invisible (dark on dark). Player CSS now draws unshaded dots sand and shaded dots orange.
- Mirror piece: reflect shows lime squares only where the flip lands on an empty square. That makes "do the halves match?" visible: lime squares mean no match. To show a real line of symmetry, hide one half and reflect the other.
- Symmetry on everyday shapes: the polygon arrow with fold h is symmetric, fold v is not. Good "any line through the middle" contrast.

## Watch frames on the contact sheet (from Grade 2 reading on)
- The robot now photographs the Watch part one sentence at a time. On the right-answer run it sets window.__botStop; the player holds at the end of each Watch sentence (that sentence's moves done, its caption still up) until the robot has taken the picture and presses play. Real lessons never hold. The sheet puts these frames in a strip under the usual frames (up to 8).
- Lessons before Grade 2 reading were reviewed without Watch frames. Recheck them in the final whole-library pass.
- How big a piece looks: on a laptop the board gives a piece about 280px of height and pieces scale up to fill it, so wide, short pieces look biggest. On a phone the width (about 330px) is the limit, so narrow pieces look biggest. A tall stacked layout makes things smaller on a laptop (tried for collective: reverted).
- write blanks can now sit inside a word or next to a mark (b[a]l, [a].). The width counts filled blanks, so a long answer no longer runs off a phone screen.
- New big options: pronouns (2 or 3 cols), combine, proofread. collective has a stacked big layout, but don't use it (smaller on laptops).
- End a "Your turn!" line with the instruction, not with the example sentence. The bubble shows only the last sentence while the kid answers.

## Grade 2 vocabulary (L.2.3 to L.2.6)
- Don't say "Mrs." or "Mr." in spoken lines. The sentence splitter cuts after the dot, like it does for a.m. Say "your teacher" instead.
- HTML pieces don't grow to fill the board the way drawn (SVG) pieces do, so their font size is what the kid sees. New big options: shades, swapword.
- contextclue clues: a phrase is a [from, to] pair inside the list, like [[6, 10]]. A bare [5, 10] is read as two words named "5" and "10" and the piece refuses it.
- The end line must match what the kid actually picked in Finish it (not a word from the Watch part).

## Grade 2 phonics and fluency (RF.2)
- Spoken letter names can't tell long from short: "ea says E" and "ea says e" both come out as "ee". Name a sound by a key word instead ("ea like team", "ea like bread") on the board and in what's said.
- In write lines a bare ? is a blank. "? makes it go up" turns the ? into an answer box. Say "a question goes up".
- proofread labels a fix as "spelling". For a reading slip (house for horse), use the text piece's replace op instead.
- "pot" isn't an icon. The icon list is in player/pieces.js (const ICONS).

## Grade 2 informational reading (RI.2)
- Tall HTML pieces get shrunk to fit a laptop board (about 280px high). Keep evidence to 3 short sentences and leave out the quote line; drop the needs list from howto. New big option: howto.
- text highlight with match lights only the first match. To mark every "Bees", pass words: [indexes].
- Keep the answer chip to a few words (2 to 4). A full-sentence answer runs off the phone top bar.

## Grade 2 literature (RL.2)
- "cake" isn't an icon (gift, cupcake are). rain and snow wash out on the cream storypage; use umbrella to hint rain.
- The charactermap trait line reads "Ana is ___", so the trait must fit that sentence (determined, not "keeps trying").
- New poem size huge (38px) for one or two short lines. Lines over about 25 letters stay at big.

## Grade 2 writing (W.2), Dec 15
- Opinion lessons use the oreo piece: fill the opinion slot, then reason and example, then the again slot for the conclusion. Its own your-turn uses a second oreo with a new topic.
- Writing "time words" order turns need a tiles piece with "?" tiles as the target; the order fills it.
- A blank at the start of a write line is `[a], we went home.`, not underscores, so the Finish fill lands in it.
- Paraphrase: the "mine" text must share almost no key words with the source, or the piece counts them as copied. "Lava pours out of holes in the ground" shows 0 of 4.
- Keyboard now has a delete key (index 32, press "delete", tap value "delete").
- "Wrong" slipped into a trick line ("a wrong letter"); say "a letter by mistake".
- Problem answers in the top bar stay short (2 to 5 words); long model answers overflow the phone bar.

## Grade 3 measurement and geometry, Dec 15
- New piece: cover (a rectangle with unit tiles; shows gaps or overlaps, snaps to a perfect cover, counts; knob adds tiles).
- Clock now has a mark for every minute (needed for time to the minute); numbers moved in so they don't touch the marks. Earlier clock lessons get the marks too.
- graph `blocks` draws bars as stacked squares, so "each square is 5" matches the picture.
- dotplot `lowest` writes 2/4 as 1/2. write stacks a fraction that sits before a comma.
- perimeter `big` for readable side numbers.
- benchmark kilogram card now says liter (US spelling); lines must match the card (no "big book").
- Don't show a regular polygon with every side labelled when the side is the answer; use polygon with "?" sides.
- Two shapes compared by area must share one unit size: put both in one rectparts, not two shape pieces.
- Spoken counting (5, 10, 15...) needs facts backing every number said.
- The checker can't see whether a picture's numbers match the words. 376 + 458 first had 13 tens on the chart (it's 12). Recount every board state by hand against the speech.
- Number line labels collide when points sit one tick apart; mark neighbors with an empty-label lime point instead.
- numberline labels 'wholes' labels only whole numbers (for fractions past 1).
- hundredchart hop colors times + 1 cells (the start plus each jump). 4, 8, 12, 16, 20 is from 4 by 4 times 4. Fixed a K lesson that colored 100 too early.
- New piece: symlines (a shape with lines through the middle; fold shows whether halves match; all draws every line of symmetry and counts them). Use it for diagonals, which mirror can't do.
- Pick shapes so the picture can't contradict the words: a "scalene" triangle can look right angled; use obtuse when the point is "no right angle".
- Grade 3 math done (75). Number words with commas (6,208) are read as two numbers by the checker; back both parts with facts.

## Grade 3 language (L.3.1, L.3.2)
- A Watch line that names a new example needs its own board step (cry + ing got a spellchange `set` with rule none).
- The finish board must not show the answer. A dialogue piece prints the full punctuation, so the finish uses a write piece and `set` swaps in the punctuated line after the right answer.
- A You try board and its question must be about the same thing. "Which is a plural?" over a board about the dogs' toys became "How many dogs own the toys?"
- The commas `place` piece draws a stray blank before a period; a write piece with a glued blank (`Macon[a] Georgia.`) reads cleaner.
- Answer chips stay short: "went (not go)" instead of the whole fixed sentence.

## Grade 3 word meaning (L.3.3 to L.3.6)
- A shades piece with every word showing gives away which is strongest. For a "which is stronger?" turn, open only the middle word and fill the ends after the answer.
- A frayer sort turn offers all four boxes as targets, which muddles a two-way sort. Use bins with two labels for the sort, and keep the frayer for the Watch.
- The finish board and the end line must name the same things (the helpful sort ends on "Helpful people do things for others!", not on people the board doesn't show).
- A long time phrase filled into a one-line sentence runs off the board; give the blank its own line.
- swapword needs at least two options; big print wraps a six-word sentence badly, so the Watch uses the normal size.

## Grade 3 foundational reading (RF.3.3, RF.3.4)
- A flashcard's back hides the front word, so the back names the word too ("enough: e nuff"), or the kid sees a sound with no word.
- A scoops piece put with its scoops already drawn answers a "where does the scoop end?" turn. Put it with only the last scoop and draw the rest after.
- `replace` swaps the whole token, punctuation included: replace "dessert" with "desert." to keep the period.
- An order turn's card must fit its ask: three items of about 12 letters each is the limit at full width.
- When a poem is highlighted line by line, `clear` before each new line so only the line being read is lit.

## Grade 3 informational reading (RI.3)
- Kit fix: tchart drew as loose text because the organizer CSS lived in storymap.js, and a lesson page only carries the pieces it uses. The shared organizer CSS now sits in helpers.js. A one-off audit found no other piece or helper that leans on CSS from a different piece.
- An evidence piece with four long sentences fails the phone check in big print once a quotation is added; keep big print for short sentences only.
- The webpage piece has no `indexOf`, so a tap turn on it uses `right` with the part's place in the list (address, menu, search, heading, link, sidebar, picture).
- Long answer chips ("Octopuses have amazing ways to survive.") make the turn card fail the fit check. Put the shared start in the ask ("Octopuses have...") and keep the chips short.
- Facts checked for these texts: seasons come from Earth's tilt; octopuses have no bones; camels' wide feet and long lashes; sloths' low-energy leaf diet; monarchs fly south to Mexico in fall; worker bees live about six weeks in summer.

## Grade 3 literature (RL.3)
- A Your page board must not print the answer, even with a question mark ("poem: stanza?"). Use blanks.
- A turn with an empty board looks broken. Put the story, the map or the organizer back up before the turn.
- poem line numbers skip the "" verse breaks: the first line of verse two is the next number after the last line of verse one.
- A tchart beside a text piece shrinks to tiny print. For a sort next to a sentence, use big-print bins.
- Pictures must show what the words say: no hat for "hit the hay". Leave a side without a picture when none fits.
- Fables are retold in our own words (Aesop is public domain). Stories are original.
- "A piece of cake" is explained as "not hard at all" because "easy" is a word Sidekick never says.

## Grade 3 writing (W.3)
- The end line is the last thing the kid hears after the finish, so it must name the finish's answer, not the Watch example ("So recess should be longer!", "The Bee Book!").
- An outline's layer labels can answer a "what comes next?" question. When the labels give it away, ask with an order turn on a plain board.
- fivew always shows all six boxes; for just who, where and what, an outline with three labelled layers reads cleaner.
- A filled sentence that runs long needs the blank on its own line, and an A/B pair of long sentences needs four short lines.
- A step that only changes the board, with no words, flashes past in Watch. Put the change inside a spoken step.
- Chip text and the text filled in after the answer must match word for word.
- Facts checked: emperor penguins live in Antarctica, eat fish and squid, and raise chicks on the ice; owls cannot move their eyes; bees fan nectar dry into honey.

## Grade 4 geometry (4.G)
- New piece: linekinds draws a point, a line segment, a ray and a line side by side with their letters, and can name them, ring endpoints, light arrows, draw the forever part, and write a name like ray DE. It sits low and wide so it scales up on the board.
- On a coordgrid, overlays in sun on top of an orange shape outline are hard to tell apart. Draw a shape as cream sides, then light the sides that matter in sun, lime or orange.
- coordgrid cells are at most 44 px, and the grid is sized to fit 520 by 270. Keep the range small (0 to 8 by 0 to 7) so each cell is big.
- A sentence of 23 words fails the checker; split it into two spoken steps.

## Grade 4 measurement and conversions (4.MD.A)
- elapsed now takes hide: true. The end time shows as a dashed ? until the last jump lands. Use it for every "what time will it be?" problem; without it the board prints the answer. 3.MD.A.1-3 got the same fix in its Watch.
- elapsed always jumps the friendly way: up to the next hour, then whole hours, then the minutes left. The words must follow that order. "Hours first" lessons do not match the board.
- For one plain rectangle, use grid with rows_label and cols_label, not rectparts: rectparts only writes side lengths after a cut. "6 rows of 9" means 6 across the board top to bottom; count the drawn rows before writing the line.
- An unshaded grid is faint on the dark board. For a turn where kids may count, shade it when it goes up and ring it on the right answer.
- Watch lines about perimeter need a perimeter board. Show a fresh example on a write piece (22 ft, length 8 ft) whose answer differs from the turn's.
- "Wrong" hides in replies too ("the wrong formula"). Say "the other formula".
- Chips like 10:75 are useful kid slips. Back the 75 with a fact such as 50 + 25 = 75.

## Grade 4 line plots and angles (4.MD.B, 4.MD.C)
- New piece: anglecompare draws two angles side by side with their own side lengths, can stretch the sides while the opening stays, and can stack both on one corner. Its canvas hugs the angles so they draw large.
- angle now has a two-scale protractor (protractor: "two"), a read op that marks the inside and outside numbers where the ray crosses (pick: in lights the one to use), labelled parts on a split (split labels: true) and a sum line (30° + 45° = 75°). The 0 and 180 labels sit above the baseline so the flat ray never hides the 0.
- circle slice labels are big now: inside the slice when it is 40° or more, just outside the circle for a thin slice.
- The write piece stacks fractions; commas between stacked fractions look like primes. Separate a list of fractions with spaces.
- A dotplot with lowest: false labels every mark in eighths (2/8, 4/8), which makes taking away eighths easy to see. Use lowest: true when the data is in halves and fourths.
- The adjust turn on angle moves 5 degrees a press. Start near the target (90 for 110) so it takes a few presses, not twenty.

## Grade 4 place value (4.NBT.A)
- The checker now reads a number written with comma groups (52,807, 1,000,000) as one number, in speech, in facts and on the board. Facts may be written with commas too ("50,000 + 2,000 + 800 + 7 = 52,807"). Before this, 52,807 was read as 52 and 807.
- MOVING INTO SIDEKICK: this folder, backend/lessons/library/, shadows the app's backend/lessons/library.py module on this branch (a package wins over a module of the same name). The app's lesson_for and enqueue break here, and 18 tests in test_lessons.py fail for that reason alone. Rename the folder (for example backend/lessons/lessonbank/) when the lessons move in.
- A turn's board must not show the answer. For "write it as a numeral", show the words and put the numeral up only after the answer (a put inside then).
- The you-try uses the page board. Ask about the number on the board, not the your-turn number.
- Long choice chips (a whole expanded form) do not fit the card. Ask for one digit's value instead.

## Grade 4 operations (4.NBT.B)
- column handles up to 5 places (ten-thousands). Carries go in as notes above the next place; borrowing across zeros strikes each top digit and notes the new one (6, 9, 9, 10).
- partials needs 2 to 4 rows in the problem. For partial quotients write ["852", "÷ 6"]. With more than about 5 working rows the print shrinks; in a finish keep only the chunks and the answer.
- An area model at left and partials at right fit side by side, so each box can light up with its row.
- Do not write a remainder of 0 on a long division; it reads as R0.

## Grade 4 fractions, part 1 (4.NF.A, 4.NF.B.3)
- pie takes size (0.4 to 1) on each circle, bottom-aligned, to show wholes that are not the same size (half of a small pizza next to a third of a big one).
- fracscale draws shaded bars under each fraction. On a turn that asks for a missing top or bottom, the bars show the answer: use bars: false there.
- mixed writes its amount as soon as pieces are added. In a Watch that builds the sum step by step, write form none before adding and write mixed on the last line.
- Three chips with "of a mile" in them do not fit; two do.

## Grade 4 fractions, part 2 (4.NF.B.4, 4.NF.C)
- The checker reads a fact left to right: write a fraction divided by a fraction with brackets, "(3/4) ÷ (1/4) = 3".
- hundredths with lines: false shows only the ten columns (tenths); switch the lines on to show each tenth is 10 hundredths.
- A numberline tap turn names the right tick with value: [0.5].
- Decimal number turns work with tiles like 0.62, 6.2, 0.062.

## Grade 4 comparing and multistep problems (4.OA.A)
- wordproblem needs big: true, or the story prints tiny on a phone. Its plan op takes the full list of steps each time; call it with one more step per line to build the plan.
- A spoken line must read well aloud: "Is means equals", never "Is: =".
- "Left behind" is a banned use of behind. Say "What about the other 2?"

## Grade 4 factors and patterns (4.OA.B, 4.OA.C). Grade 4 math complete.
- factorpairs lists the factors, which gives away "list the factors" and "prime or composite" questions. On those turns show just the number in big print, and put factorpairs up after the answer.
- factorpairs with every: true lists 1 to n in one row; at 24 the numbers are too small on a phone.
- hundredchart hop can't start at 0; light the multiples with color n: [6, 12, ...].

## Grade 4 language (L.4.1, L.4.2)
- US spelling on the board: adjorder now shows color (it takes color or colour in), sentencecheck says period, circleeq says center. The specs (line 2 of each piece) still use some British spellings; only the writer reads those.
- commas and dialogue take big: true (40px), or the sentence prints about 12px on a phone.
- refers labels its pointing word "pronoun". Where is a relative adverb, so show a where example as plain text, not with refers.
- A spelling turn's board must not print the word being spelled. Keep it neutral ("Which spelling is right?") and add the parts after the answer.
- "gap" is a banned word too: say "a sentence to finish".
- A choice chip that holds a whole punctuated sentence does not fit; ask where the comma goes, or which words get capitals.

## Grade 4 language: word choice, word meaning, figurative language (L.4.3-1 to L.4.6-1)

- Ten lessons: precise words, end marks for effect, formal and informal, context clues, Greek and Latin roots, dictionary, similes and metaphors, idioms and proverbs, synonyms and antonyms, exact action words.
- Kit: `contextclue`, `figure` and `dictionary` take `big: true` (bigger words for phones), like swapword, commas and dialogue. Tests added.
- Give-aways avoided: the end-mark turn shows sentences without their marks (sentencekinds cards carry the mark, so a sort there answers itself); synonyms and antonyms uses plain words, not the opposites piece (its two-way arrow says "opposite").
- Two dictionary entries side by side shrink the left one; one entry whose meanings carry the pronunciation ("MIN-it: 60 seconds") reads better.
- swapword needs at least two options; when two words change at once ("moved quickly" to "sprinted"), show it on a write board instead.

## Grade 4 foundational reading and informational text 1 (RF.4.3-1 to RI.4.4-1)

- Ten lessons: long words by chunks, read to understand, expression, catch and fix, inferring with details, packed nonfiction, main idea vs topic, summarizing, what and why, science and history words. All passages are original and short (about 40 to 50 words).
- Kit: `passage` and `script` take `big: true`. Big print only helps a short passage: a long one gets taller, the board scales it down, and it ends up smaller than before. Keep big passages to about 50 words; otherwise leave big off.
- `evidence` with `big` narrows the card, so long sentences wrap and shrink. With four or five longer sentences, leave big off and shorten the sentences instead.
- `wordparts` colors the base differently from the prefix and suffix, so "tap the base word" on it answers itself. Ask on a plain write board, then show the parts.
- `web` center text over about 15 letters spills out of the circle.

## Grade 4 informational text 2 and literature 1 (RI.4.5-1 to RL.4.2-2)

- Ten lessons: text structure, firsthand and secondhand, graphs and timelines, reasons and evidence, blending two texts, story details, inference from clues, longer chapters (conflict), theme, story summary.
- Kit fix: `argument` lit evidence boxes. The evidence box's own background rule came after the lit-box rule, so a lit evidence box stayed green with dark text (unreadable). Now `.argb.arge.argo` wins. W.3.1-2 lights no boxes, so nothing earlier changes.
- KINDS pieces (accounts, fixup, factopinion and others) show a tip under each box. When a turn's card repeats a tip's words ("who was there"), the tip answers it; pass `tips: false` on that turn.
- The checker bans "wrong" even in idioms ("when things go wrong"). Use "fall apart" or "get in the way".
- A finish that speaks a sentence must also show it on the board.

## Grade 4 literature 2 and opinion writing 1 (RL.4.3-1 to W.4.1-3)

- Ten lessons: character in depth (says, does, thinks), words from myths (Herculean, Midas touch), poem vs play vs story, naming parts (stanza, stage directions), first vs third person, book vs movie, tales from two cultures (Cinderella, Yeh-Shen), opinion opener, reasons with proof, linking words.
- `charactermap` boxes grow to fit their longest card, so long cards shrink the whole piece. Keep cards to about 15 letters.
- `poem` line numbers skip the blank lines between stanzas.
- `twotexts` with big print wants short sentences; at three longer sentences a side, the columns wrap narrow.
- A write board's `line` op adds a line under the others. To show a fixed sentence, put away the board and put a new one; otherwise the blank and the fixed version show together.

## Grade 4 writing 2 (W.4.1-4 to W.4.3-4)

- Ten lessons: opinion ending (no new ideas), grouping facts under headings, fact + definition + example, linking words (another, for example), exact words (prey, dorsal fin, gills), report ending, story opening (narrator, characters, situation), show don't tell, time words, sensory details.
- Kit fix: `write` capped its width at 960 px, about 30 letters at the big 60 px size. A longer line spilled past the board, and past its edges on a narrow board (seen as "artilage is the bendy stuff in your ear"). The robot doesn't catch it. The cap is now 1500, so the player scales a long board down to fit. Rechecked all 23 lessons with a big write line over 30 letters: all pass and look right.
- Even so, keep big write lines to about 30 letters. Break longer sentences across lines. `scan_write_lines.py [limit]` lists lessons with longer lines.
- `swapword` spot counts words from 0. Check it lands on the word being swapped (A0 shark1 has2 a3 thing4).
- To show a showing sentence replacing a telling one, put a fresh board; a `line` op keeps the telling line above it.

## Grade 4 writing 3 (W.4.3-5 to W.4.9-1). Grade 4 complete.

- Seven lessons: story ending that solves the problem, writing for an audience (principal), revising vs editing, typing and spell check, research from two sources, note cards and a source list, evidence for a character trait.
- `register` with `tips: false` made the sort turn card fail the fit check, so the tips stay on for register. They describe the kinds, not the answers.
- Speech must match the board: say "spell check marks a word", not "red squiggle", when the board circles the word.
- Grade 4: 70 math + 67 reading and writing lessons, every frame checked.

## Grade 5 math 1: coordinates, shape families, conversions (5.G.A.1-1 to 5.MD.A.1-2)

- Grade 5 lessons go in `library/5/` (made by hand; `write` doesn't create folders).
- Kit: `coordgrid` takes `big: true` (axis numbers and labels at 20 px instead of 12 to 15). A point label that would run past the right edge now sits left of the point. Tests added. Small grids (6 by 6) draw bigger cells. A grid that is much taller than wide (4 by 9) squeezes labels; use at least 6 across.
- An arrow along an axis is faint (it lies on the axis line), but its label reads.
- `quadfamily` picks one shape at a time, so a tap turn with several right answers can't work on it. Use a choose turn. A square lights square, rectangle, rhombus and parallelogram only (exclusive trapezoid and kite), so trapezoids are left out of these lessons.
- `nested` with four rings and cards is too small to read. Show a hierarchy as lines on a write board, and keep `nested` for two or three rings.
- An `order` turn with four long words ("quadrilateral", "parallelogram") overflows the card; three items fit.
- `unitsteps` is one staircase per base (m, g, L). To switch from meters to grams, put a new piece.

## Grade 5 math 2: multistep conversions, fraction line plots, volume (5.MD.A.1-3 to 5.MD.C.5-2)

- Nine lessons: convert first, then solve; line plot in eighths; sharing liquid evenly (bars reshaded to 1/2 each); cubic units; layers of cubes; counting cubes; naming cubic units; V = l × w × h; V = B × h.
- Kit: `solid` cube size cap raised from 40 to 64 px, so a unit cube or small box draws big enough to see. Only Grade 5 volume lessons use cube solids. Test added.
- A spoken wrong amount ("not 30") needs its own fact (3 × 10 = 30) or the checker flags it.

## Grade 5 math 3: two-box volume, place value, powers of ten, decimals (5.MD.C.5-3 to 5.NBT.A.4-2)

- Eleven lessons: an L made of two boxes; a digit is 10 times / 1/10 of its neighbor; zeros when multiplying by 10, 100, 1,000; which way the digits slide; exponents; reading 0.305; comparing 0.45 and 0.405; rounding 3.478 and 12.65; proving 6.37 rounds to 6.4 on a line.
- New piece `twobox`: two boxes of cubes joined into an L (the top box at the left end). Ops: apart (lift the top box off), shade (top box in lime), dims, count, total. The labels for both boxes sit in one column on the right so they never land on the yellow tops. Tests added.
- `pvshift` now writes its number with commas (47,000). Test added. Lessons that use it were rechecked.
- Number turns take `commas: true` to write tile numbers with commas (47,000, 600,100). It's opt-in because slips like 10012 and 61412 (writing what you hear, not regrouping) must stay as a kid writes them. The catalog lists the field, so the checker knows it.
- `write` has no color action; add a line instead ("hundredths: 5 > 0").
- `expanded` color places count digits from the left including the leading 0 (in 0.305 the 5 is place 3).
- Rounding proofs must be plain arithmetic that ends in the answer: 3.478 + 0.002 = 3.48, 0.849 - 0.049 = 0.8.

## Grade 5 math 4: multiplying, dividing, adding and multiplying decimals (5.NBT.B.5-1 to 5.NBT.B.7-2)

- Six lessons: the placeholder zero in 347 × 26; estimating to catch 90,220; dividing 1,944 by 24 by rounding the divisor; 672 ÷ 16 in chunks on an area model; lining up points for 3.4 + 12.75; 0.6 × 0.4 on a fracarea square (6/10 by 4/10 overlaps in 24 hundredths).
- The speech splitter breaks at every question mark, so a spoken line must never hold an equation with a ? blank ("What number makes 16 × ? = 672?" left "= 672?" alone). Say "What number times 16 makes 672?" instead. A scan found two old turn "after" lines that spoke "5 + ? = 12!" and "45 - ? = 27!" (1.OA.A.1-4, 2.OA.A.1-4); both now say what to do in words and were rechecked.
- In partials rows use the real minus sign (− 2.36), not a hyphen.
- "easy" is banned even in "easy chunk": say "friendly".

## Grade 5 math 5: decimal division, why the point goes there, unlike fractions (5.NBT.B.7-3 to 5.NF.A.2-1)

- Six lessons: 7.2 ÷ 0.8 as 9 hops of 0.8 on a number line; 0.3 × 0.2 on a fracarea square (a tenth of a tenth is a hundredth); common denominators; 2/3 + 1/4 with fracadd; 3 1/4 − 1 2/3 with a whole broken into 12 twelfths on the mixed piece; fraction stories (join means add, use up means subtract).
- fracadd `simplify` writes the mixed number when the answer passes 1 (17/12 = 1 5/12). Use it whenever speech says the mixed form.
- mixed `take` with n = the pieces in the number taken away (1 8/12 is 20 twelfths) shows the subtraction directly.
- Number line hops: one `hop` op per jump, with `when` spread across the step so they draw in order.

## Grade 5 math 6: benchmarks, fractions as division, multiplying fractions (5.NF.A.2-2 to 5.NF.B.4-3)

- Six lessons: checking 1/2 + 1/3 = 2/5 against 1/2 on a number line; 3 ÷ 4 = 3/4 by sharing 3 cookies with 4 friends; 5 pizzas for 4 friends (share the extra too); 2/3 of 12 with fracset; 2/3 × 4/5 and 1/2 × 3/4 ft on fracarea.
- numberline `point` without `k` reuses one default dot, so a second unnamed point MOVES the first. Give every dot that should stay its own `k`. A scan found no older lesson that relied on two unnamed dots at once.
- share `dealt: 1` starts with a round already dealt, so the board matches "each friend has 1 so far".
- `fracdivide` now takes up to 6 wholes and 24 pieces (was 4 and 16), for 4 ÷ 1/5 and 6 ÷ 1/3. Tests added.
- Keep the factor order on fracarea the same as the problem (a is the first factor), so the label reads like the problem.

## Grade 5 math 7: scaling and unit fraction division (5.NF.B.5-1 to 5.NF.B.7-2)

- Six lessons: 5/4 × 20 is more than 20 (tape bars: 4 parts, then 5 parts); 1/2 × 8 < 8 and 4/4 × 9 = 9; 2 1/2 = 5/2 then half of it; 2/3 of 3/4 on fracarea (shade 3/4 first, so a = 3/4); 1/3 ÷ 4 = 1/12; 4 ÷ 1/5 = 20 with fracdivide.
- To show a piece being cut up, keep the original bar and `add` a copy underneath, then split the copy. The cut-up part then lines up under what it came from.
- tape `add` with segs of one color draws the scaled amount under the original, so a longer or shorter bar shows more or less without numbers.

## Grade 5 math 8: division stories, grouping symbols, two patterns (5.NF.B.7-3 to 5.OA.B.3-3). Grade 5 math complete.

- Eight lessons: 3 ÷ 1/4 bags of nuts and 1/2 gallon shared by 4; (4 + 6) × 3; 2 × [5 + (9 − 3)]; twice the sum of 8 and 7; 3 × (1,846 + 250) read without working it; patterns add 3 and add 6 in a table; pairs (A, B) on a graph; B is twice A.
- `simplify` now groups with [ ] and { } as well as ( ), innermost first, and refuses a mismatched pair. Tests added. No older lesson used the simplify piece.
- `coordgrid` takes `ystep`, so y can count by 2 while x counts by 1 (B = 2A fits a square grid instead of a tall thin one). Taps and ovals use it too. Tests added.
- Don't light the next step (`simplify` hint) while the speech is still on the current one; the new row already shows the result in yellow.
- A contrast the speech mentions ("without the parentheses it would be 22") goes on the board as a true equation (4 + 6 × 3 = 22). A left-to-right slip that isn't a true equation is not written; say a plain reminder instead.

## Grade 5 language 1: word jobs, perfect tenses, commas, titles, spelling, dialect (L.5.1-1 to L.5.3-2)

- Twelve lessons: conjunctions, prepositions and interjections on wordjobs; had/has/will have on verbforms; had marks the earlier action; fixing a tense shift with swapword; either/or, neither/nor, both/and; list commas, opener commas, yes/no and name commas; quotation marks for short works and underline for long ones; memory tricks for separate, necessary, definitely, receive, environment; tucking details into one sentence; dialect is on purpose.
- Titles: the text piece shows the fix. `insert` puts curly quotation marks around Fog, and `highlight` with style `under` underlines Poems for Kids. The write piece can't do italics, so don't claim "slanted" on a board that only underlines.
- bins `drop` (card, bin) sorts cards during Watch, so the board shows what the speech says.
- When two choice cards would hold two full sentences, write the sentences on the board as A and B and make the cards A and B.
- wordjobs takes punctuation glued to a word ("Wow!", "hill.").

## Grade 5 language 2: word meaning and long words (L.5.4-1 to RF.5.3-1)

- Eight lessons: gregarious from unlike...shy; photo and bio roots on rootfamily; debris (duh-BREE) and which bat flew on dictionary; a beehive of activity (metaphor) on figure, plus figuretypes drop; don't count your chickens; bass and bass, synonym and antonym of generous; although and moreover; photosynthesis in beats and un + comfort + able.
- combine `join` with `front: true` puts the joining word and the SECOND sentence (b) first. To get "Although I studied hard, I still missed some questions", a must be "I still missed some questions." and b "I studied hard." Getting this backwards flips the meaning. A scan of every front join in the library found the only other one (W.3.1-3) reads right.
- The brief for L.5.6-1 said "I failed the quiz"; failed is banned, so the lesson uses "I still missed some questions".
- When speech gives a pronunciation (bass rhymes with class / face), put it on the board too.

## Grade 5 reading 1: fluency and main ideas (RF.5.4-1 to RI.5.2-1)

- Six lessons: the bee dance summed up paragraph by paragraph; slowing down and reading in scoops for "The Mariana Trench, in the Pacific Ocean, is deeper than Mount Everest is tall"; dessert/desert and house/horse caught and fixed with text `replace`; quoting "For two years, almost no rain fell on the farms" and explaining it; coral reefs (homes, and in danger); bicycles in the 1890s (travel, and freedom for women).
- Informational passages stick to well-known facts and avoid exact statistics (reefs: "a huge number of sea animals", not a percentage).
- A misread word on a finish board must be fixed in the turn's `then`, or it stays wrong on screen after the right answer.

## Grade 5 reading 2: summaries, connections, structures, accounts, sources (RI.5.2-2 to RI.5.7-1)

- Six lessons: emperor penguins summed up (bins: in the summary / leave it out); Lilienthal's gliders inspired the Wright brothers, and their bike shop paid for tests; legislature and photosynthesis defined right beside the word; sequence (caterpillar) vs compare (frogs and toads); a girl's account and a newspaper's account of a bridge opening; the Golden Gate Bridge from a website and a book (1933 to 1937).
- contextclue `clues` takes a phrase as a nested pair: [[2, 6]]. A flat [2, 6] is read as two single words and the piece refuses.
- twotexts `highlight` (side, match, style sun | lime) lights a whole sentence; use it so Watch shows which account or source says what.
- When a lesson uses the structures piece, word the choices the way its cards do ("events in order", "alike and different").
- A your-turn board must not state the answer (it said "...so the Wrights could pay for tests"); write Event A and Event B and ask for the link.

## Grade 5 reading 3: evidence, blending, quotes, theme, summaries (RI.5.8-1 to RL.5.2-2)

- Six lessons: matching evidence to three points with pairs (more fun is backed only by a feeling); blending three hurricane sources; Maya's exact quote; Leo's recital (somebody-wanted-but-so-then, then the lesson); courage is a topic, "courage means trying even when you're afraid" is a theme; the fox and the crow summed up with opinions left out.
- pairs `color` on a left card hides its link line. Link without coloring when the line matters.
- When speech states a lesson or theme, give it its own board after the summary rather than leaving only the summary up.
- Summaries and themes: two-sentence choices go on the board as A and B.

## Grade 5 reading 4 and writing 1 (RL.5.3 to RL.5.9, W.5.1, W.5.2)

- poem `highlight` line numbers skip the blank verse lines: in an 8-line poem with two blanks, the third stanza is lines 4 and 5.
- panels needs 2 to 4 panels, so a your-turn board that shows one panel shows two and colors the one asked about.
- Story comparisons put the two answer choices on the board as A and B (a retell vs a comparison); the retell card must still be true to the story (Max's friend finds the puppy, not Max).
- Writing lessons use new topics from Grade 4 (later school start, class pet, volcanoes, sea otters, frogs and toads, photosynthesis) so a kid who saw both grades doesn't repeat.
- essay piece: fill the hook too, or it sits as a blank through the whole Watch.
- Every quote in a writing lesson is credited to "our science book" and is a true fact, never a made-up person.

## Grade 5 writing 2 (W.5.3 to W.5.9), Grade 5 complete

- New kit piece `sharedoc`: a shared page with a title and lines, a classmate's comment pinned to a line, and ops edit, add, reply, resolve, color, marks. Its style names start with `sh` because short names (`cm`, `sdc`, `sdr`) clashed with charactermap and shades. The player's colors are `--tint` and `--forest2`, not orange-tint or forest-soft.
- bins with full sentences wrap into tall, thin cards. Two kinds of sentences sort better in `tchart` with big on.
- `web` without big prints the spokes too small; use big with spokes of about 15 letters.
- The paraphrase piece writes its own count (6 of the 6 key words), so the speech says the same number.
- leads and the other kinds pieces print small; after sorting, put the chosen line on a big write board.

## Grade 6 math 1 and 2: exponents, expressions, equivalence, solutions (6.EE.A.1-1 to 6.EE.B.5-2)

- Lessons for Grade 6 go in `library/6/`.
- simplify and formula used to print a power as a caret (3 ^ 2). Both now raise the exponent (styles `sfpw`, `fmpw`), so the expression is still written with ^ in params, like "2 + 3 ^ 2 × 4".
- powers takes a fraction base, like "1/2", and writes (1/2)³ = 1/8 with stacked fractions.
- The board fonts have only ¹ ² ³ as raised digits. Write x² or 5³ in board text, but use the powers, simplify or formula piece for higher exponents.
- New kit piece `wordmath`: phrase chunks on top, math boxes below, lines between. When the math order differs (5 less than y is y − 5), the lines cross.
- checksolution rows were too small to read on a phone; rows are now taller with bigger numbers.
- Say "3 times the sum of 2 and x", not "3 times 2 plus x", because the spoken version loses the parentheses.

## Grade 6 math 3: variables, one-step equations, inequalities (6.EE.B.6-1 to 6.EE.B.8-3)

- ≥ and ≤ are not in the board fonts and come from a fallback font. They read fine on the sheets, so they are used as is.
- A numberline `point` is always a filled dot. Don't put one where the speech says "open circle"; the `ray` op with open: true draws the open circle itself.
- Don't place a dot at one number and label it as another (a dot at 11 called 100). Say the far number in speech and let the arrow carry it.
- balance `take` on a bigger weight shrinks it (23 becomes 14), which shows subtracting from both sides.

## Grade 6 math 4 and 5: dependent variables, area, volume with fractions, coordinates, nets (6.EE.C.9-1 to 6.G.A.4-2)

- New kit piece `cubenet`: six squares that may fold into a cube. It folds them the way a cube rolls across a net, writes the face each square becomes, and marks a face that comes up twice. Tests cover the cross, six in a row, a 2 by 3 block, the stairs net and a 1-4-1 net.
- For a graph of y = 9x, a 4 by 4 grid counting y by 9 (ystep 9) puts every point on a corner. Counting by 3 made a tall, thin grid.
- Coordinate point labels collide with segment labels and the y axis. The grid already shows coordinates, so leave point labels off.
- areacut sizes are capped (base up to 8, height up to 6), so some numbers differ from the brief's second example.

## Grade 6 math 6: fraction division, long division, decimals (6.NS.A.1-1 to 6.NS.B.3-3)

- The fact checker read "3/4 ÷ 1/4 = 3" as 3 / 4 / 1 / 4 and called it false. A fraction written tight (no spaces round the slash) is now one number, so fraction division facts check correctly. All 2,593 facts and proofs already in the library still hold, and test_lessons has a new line for it.
- fracdivide handles answers below 1 (2/3 ÷ 3/4 shows 8/9 of a piece fitting) and mixed answers (5/6 ÷ 1/3 is 2 1/2).
- longdiv puts a 0 in the quotient with `digit`; show it right after saying the divisor doesn't fit.

## Grade 6 math 7: GCF, LCM, negative numbers, quadrants (6.NS.B.4-1 to 6.NS.C.6-4)

- The board fits a piece to its height as well as its width. A tall piece, like a thermometer or a square plane, ends up only about as tall as the board, so making the drawing bigger doesn't help. Bigger text inside the drawing does. thermometer now uses 28px scale numbers and 40px for the reading; quadrants uses bigger numerals, signs and point text.
- commonfactors with hide: true starts with only the numbers, and `list` with a row fills one row at a time.

## Grade 6 math 9: ratios, rates and percents (6.RP.A.1-1 to 6.RP.A.3-6)

- doubleline used to space its marks evenly whatever the numbers were, so 0%, 10%, 30% and 100% sat at equal steps and the picture lied about the sizes. When one line is all numbers or percents and they are not evenly spaced, the marks now sit at their true places. The piece refuses values that go down, and marks closer than about 40px that would print on top of each other. Even lines, and lines with blanks on both rows, look the same as before. Five tests cover it.
- For 5 pounds and 8 pounds the double line would still crowd 1 and 5, so that turn uses a small table instead (5 → 8, 1 → ?, 8 → ?).
- ratioplot draws its grid small next to the table. For plotting ratio pairs, a big coordgrid (juice 0 to 10, water 0 to 15 counting by 3) reads much better, and every point of 2 to 3 lands on a grid corner.
- A ratioplot starts with one row already, so three `row` ops give four pairs.
- The fact checker reads "$1.60" as 1 and 60. Back it with a fact written the same way ("8 ÷ 5 = 1.60").
- The groups piece draws cups and books too small to count past a few. A tape bar split into labelled batches or days carries "per" better.

## Grade 6 math 10: statistics (6.SP.A.1-1 to 6.SP.B.5-4). Grade 6 math is complete.

- "gap" is on the banned word list, and the checker rejects it even as the dot plot word (clusters, peaks and gaps). 6.SP.A.2-2 teaches "two clusters, with empty space between them" instead. If you want the real word for this one skill, the checker needs a narrow allowance; that is your call, so I left the rule as it is.
- datacards needs `sort` before `median`, even when the cards are already in order.
- towers: the count under each tower is now 28px and the dashed mean line's value is 28px and kept inside the drawing. The nine lessons that use towers (K to 6) were rechecked and still pass.
- histogram: bigger title, scale and edge numbers, and `point` with also: true lights a second bar, so "20 to 29 and 30 to 39" can show both new bins.
- The 6.SP.A.2-1 brief suggested coins and price tags; those don't fit, so it uses number cards with the middle and range.

## Grade 6 language (L.6.1-1 to L.6.6-1)

- New kit piece `aside`: a sentence with an extra part (who is ten, the capital of Georgia). `lift` takes the extra part out to show the sentence still works, `punct` puts commas, parentheses or dashes round it (an extra part at the end gets one comma, then the stop), and `rule` writes the rule. Seven tests.
- `write` used to let a line run off both edges of the board when it was longer than about 48 letters, and the robot didn't notice. It now refuses such a line with a message to split it (65 letters at size small). The old test that expected a silent cap was changed to expect the refusal.
- `replay.js` (in this folder) replays every board action of every lesson against the kit in a second or two, without the browser. Run it after any kit change: `node backend/lessons/library/replay.js backend/lessons/library/*/*.json`. All lessons replay with no refusals after this batch's changes.
- Spaces inside a write line collapse, so "look at    examine" reads as one phrase. Put choices on separate lines.
- Watch for tone in the language lessons: the dash shows on the board as a mark being taught, but speech still never uses one.

## Grade 6 informational reading (RI.6.1-1 to RI.6.9-1)

- All passages are short and written fresh for the library. RI.6.3-1 uses Mary Anderson and the windshield wiper (patent granted in 1903), kept to facts that are well documented. RI.6.9-1 uses an invented pilot, June Park, so no real person is given made-up words.
- evidence: each sentence must be 90 letters or fewer, and a quoted sentence needs the wider card (leave big off) or the words get too small.
- argument: the evidence boxes are called e<reason>_<n>, like e1_0, not r1e0.
- bins with whole sentences reads better without big (wider boxes).
- A long answer on the "problem like yours" line pushes the finish screen down. Keep answers short.

## Grade 6 literature 1 (RL.6.1-1 to RL.6.3-2)

- Player fix (engine/player/app.css, one line): at the end of a lesson the right answer is shown in the "problem like yours" line, and it was set never to wrap. Long answers ran off the right edge, and on a phone most answers were cut off. The final answer may now wrap onto more lines. This is the only player change on this branch; it should go in with the library when it moves into Sidekick.
- "fail" is banned too, so a theme like "keep trying, even when you fail" is written "keep trying, don't quit" or "even when things don't work".
- plotmountain text was 15px with 12px labels; it is now 18px and 13px, with the mountain moved down so the climax box no longer sits on the peak. Only RL.6.3-1 uses it.

## Grade 6 literature 2 (RL.6.4-1 to RL.6.9-1)

- Two pieces at "full" stand side by side on the board. That is on purpose in a few lessons (a table beside its graph), but in RL.6.5-1 the page's poem was never put away, so the finish showed two copies. A scan of the whole library for two full pieces up at once found 10 lessons, all on purpose; RL.6.5-1 was the only slip and is fixed.
- RL.6.7-1 asks the child to picture a film of the lighthouse scene; no real film is named.

## Grade 6 writing 2 (W.6.3-1 to W.6.9-1). Grade 6 is complete.

- dialogue needs 2 to 14 spoken words, and the "last" arrangement writes the tag the other way round ("Take the shot!" yelled Coach), so speech matches the board.
- swapword needs 2 to 5 options.
- The shared document in W.6.6-1 uses a real date (79 AD, the year Vesuvius erupted) and no name for the volcano.
- The citation in W.6.8-2 (Lee, Ana. Ocean Tricks. Blue Wave Press, 2021) is a made-up sample for practice; the book does not exist.

## Grade 7 math 1: expressions and two-step equations (7.EE.A.1-1 to 7.EE.B.4-2)

- liketerms now takes fraction coefficients ("1/2a", "-3/4x"). They are added exactly, so one third x three times is exactly x, and a fraction shows stacked on its tile. Whole-number and decimal terms work as before. Five tests.
- percentbar with unit "$" now writes cents with two decimals ($1.20, not $1.2); whole dollars stay whole ($20).
- commonfactors with hide shows only the two numbers at first, which looks bare on a page. Put the expression on the page and bring the factors in during Watch.

## Grade 7 math 2: inequalities, scale drawings, triangles, slices (7.EE.B.4-3 to 7.G.A.3-1)

- equation steps take an optional sign (=, <, >, ≤, ≥). Each row draws its own sign, and a row whose sign changed from the row above is lit, so dividing by a negative shows the flip. Two tests.
- New piece trianglecheck: three side lengths (1 to 20). swing raises the two shorter sides from the ends of the longest. If they reach, they meet at the true apex (worked out from the three lengths); if not, they lie flat with a dashed space and "can't reach", or "they meet lying flat" when the two short sides add up to exactly the long one. sum writes the check, like "3 + 4 = 7, less than 9: no triangle". Five tests.
- The checker counts the words in each spoken step, not in each sentence, so a step holding two sentences can still be too long. Split it into two spoken steps.

## Grade 7 math 3: round slices, circles, angles, area and prisms (7.G.A.3-2 to 7.G.B.6-3). 7.G is complete.

- New piece circlewedges: a circle cut into 8, 12, 16 or 24 wedges, laid out in a row as a bumpy rectangle (the wedges keep their true size, so the long side really is half the edge). Shows half the edge as pi times r, the height as r, and the area. Five tests.
- New piece compositearea: rectangles and triangles on a grid, with an optional rectangle cut out. A triangle can show the box around it (it is half of that box). The working is listed beside the shape, each line in its part's colour, then added up with any hole taken away. Five tests.
- New piece prismbase: a prism lying on its side, triangle or rectangle ends. Lights the two bases, lights a side face that is not a base, slices it into layers that each copy the base, and writes V = base × length. Four tests.
- anglepair takes names, like 3x or x + 30, to write in place of the sizes (the angles are still drawn true). Its labels and the "add up to" lines are bigger, and labels sit further out so they no longer sit on the arcs. 4.MD.C.7-2 was checked again and still passes.
- circlemeasure can show the radius and the diameter together (diameter with radius: true), labelled r = and d =; its small labels are bigger.
- net writes face areas at normal size when the faces are big enough.
- Spoken pi is written "pi" in speech; the board shows π. A choice that shows π has its own spoken words (hear).

## Grade 7 math 4: signed numbers (7.NS.A.1-1 to 7.NS.A.3-2). 7.NS is complete.

- Player fix (engine/player/player.js, one line): number tiles now show a negative answer with a true minus sign (−4, not -4). The value checked is unchanged. This is the second player change on this branch; it should move with the library.
- A stacked fraction can now carry a sign or an opening bracket in front, like −1/4 or (−2/4), in write and anywhere else that stacks fractions.
- numberline writes negative labels with a true minus, and stacks negative fractions (−3/4) the same way as positive ones.
- numberline dots without a key "k" replace each other. Give each dot its own k when more than one should stay up (the generator now does this for you).
- signs and repeating write their working at normal size; repeating says "repeats" or "stops" under the working instead of beside it, so long lines no longer run into it.
- Speech says "negative 5" for a value and "minus" for taking away; the board shows the symbols.

## Grade 7 math 5: ratios, rates and percents (7.RP.A.1-1 to 7.RP.A.3-3). 7.RP is complete.

- percentchange takes names for its two bars (like actual and estimate) and a word for the percent (like error), so it also serves percent error. The default words are unchanged. Three tests.
- Turn cards with three long choices do not fit; keep long choices to two.
- A coordinate grid much taller than it is wide (like 0 to 4 across and 0 to 10 up) comes out thin. Give it a bigger y step so it is closer to square.

## Grade 7 math 6: samples and comparing groups (7.SP.A.1-1 to 7.SP.B.4-2)

- New piece twodots: two dot plots on one scale. It works out each group's mean, median, MAD, range and IQR from the data, shades the overlap (or says they just touch, or don't overlap), and measures how far apart the centers are, in MADs when both MADs match. Labels sit beside their lines so they stay readable. Four tests.
- "gap" is banned, so the distance between two centers is called the distance or the difference. "wrong" is banned too: "Is one of them a mistake?", "Is something off?".
- The checker can't tell whether a spoken count matches what a piece works out (a sample's count, say). Work the numbers out with the piece before writing the speech; one sample in 7.SP.A.2-2 had to be changed for this.

## Grade 7 math 7: probability (7.SP.C.5-1 to 7.SP.C.8-3). Grade 7 math is complete.

- The bag piece only has orange, yellow, green and cream marbles, so the marble problem uses orange and green instead of red and blue.
- The trials piece holds up to 40 goes. Lists of results are written out by hand in the generator so the counts the voice says are exact; count them before writing the speech (one coin list had 11 heads where the voice said 12, now fixed).
- A spoken percent that is not a whole number (2 out of 3) is said as "2 out of 3", since the checker can't back a rounded 67.

## Grade 7 language (L.7.1-1 to L.7.6-1)

- commas has a new job, adjectives, for two describing words in a row. It tries "and" between them (the test op) and puts a comma in only when "and" fits; coordinate: false means no comma (an old green shirt). Before the comma goes in, no blank is drawn, since whether a comma belongs there is the question. Four tests.
- Long sentence choices overflow the turn card. When the choices are whole sentences, show them as A and B with twotexts and let the child pick A or B.
- Letter tiles wrap after about seven letters; for a long word, use chunks as word tiles (em, ba, rr, a, ss) and light the tricky chunk.
- "easy" is banned even in a definition (portable: can be carried).
- A number spelled as a word (twelve) still counts as a spoken number and needs backing.

## Grade 7 informational reading (RI.7.1-1 to RI.7.10-1)

- twoversions (and every box form built on the same helper) takes labels, so the boxes can say "Reading it" and "Hearing it" in place of "Only in the other version". Each title is 24 letters or fewer. Two tests.
- swapword needs 2 to 5 options besides the original word, and one note per word including the original.
- The evidence piece's title should be a question, not the claim, when the claim is also the first sentence; otherwise the same line shows twice.
- The evidence piece has one light color. To show a sentence that does not belong, light it alone (unlight the others first), then put the light back on the ones that do.
- Turn card choices about the author's view need to be short ("some homework helps" / "ban homework"); a full sentence on each side does not fit.

## Grade 7 literature (RL.7.1-1 to RL.7.9-1)

- New helper SENTS splits text into sentences for passage and twotexts. A period after Mr, Mrs, Ms, Dr, St, Mt, Jr, Sr or vs, or inside a number (3.5), no longer ends a sentence, and a quote followed by a small letter ("Stop!" she said.) stays whole. Across the library this changed only the one passage that needed it. Two tests.
- A write piece blank (?) stays on the board when a line is added under it. To fill in a whole line, use set with the new lines (RI.7.7-1 had this; fixed).
- The speech before a turn is shown one sentence at a time, so a final "Why?" can show alone. Put the whole question in one sentence.
- ideatrack shows its first stop from the start; stop n=2 adds the next.
- Turn card fit can pass on one run and fail on the next when the choices are near the limit. Keep choices well inside it (about 25 letters each at most).

## Grade 7 writing (W.7.1-1 to W.7.9-1). Grade 7 is complete.

- bins in big print now widens to full width with medium cards when any card is over 18 letters. Before, sentence cards squeezed into narrow bins (13 lessons from grade 3 up had this; all recheck clean). Two tests.
- For sorting whole sentences, tchart lays the cards out more cleanly than bins.
- paraphrase now counts against the student's own words: "1 of my 8 key words is also in the text." (it said "1 of the 8 key words are in both"). Tests updated, one added.
- argument takes counter and rebut as "?" blanks, so a lesson can name the other side, then answer it.
- A list of search results written under the search line needs a "Results:" label, or it reads as more search words.

## Grade 8 math 1: exponents and scientific notation (8.EE.A.1-1 to 8.EE.A.4-3)

- Lessons for grade 8 live in library/8/ (new folder).
- New piece powerrule: two powers of one base, multiplied or divided, opened into factor tiles. Multiplying puts the factors in one row (exponents add); dividing puts them over and under a bar and cancels matching pairs (exponents subtract, down to a negative exponent shown as 1 over a power). Ops open, cancel, rule, result, value. Five tests.
- New piece powerladder: powers of one base in a column, each step down marked ÷ base, past 0 into negative exponents shown as fractions. Ops down, all, steps, color, why. Keep it to about five rows; six rows shrink on the board. Three tests.
- powers now puts a negative base in brackets with a true minus: (−3) × (−3) × (−3) = −27. One test.
- New helper SUPIFY: in write lines, raised characters (² ⁻³) are drawn as real raised numbers, so a raised minus no longer falls back to another font. Three older lessons use raised characters in write lines; all recheck clean.
- radical's working lines are now 20px and shorter (two lines each) instead of long 15px lines. Tests updated.
- Speech must not carry raised characters: say "10 to the 6th", "3 squared". Check after-lines and tricks too.
- A proof must end in the answer: for x³ = 27 use 27 ÷ 3 ÷ 3 = 3, not 3 × 3 × 3 = 27.

## Grade 8 math 2 and 3: slope, lines, equations and systems (8.EE.B, 8.EE.C)

- coordgrid draws its cells square, so a tall y range (ystep 2 up to 16) makes a thin grid. Widen the x range to match (0 to 8) so the grid is closer to square. The grid is limited by height either way.
- Put slope triangles away from point labels: a rise drawn right next to a labeled point covers the label. Pick a step further along the line.
- system's lines are now 20px and split in two (They cross at (2, 3): / one answer), and the check lines are 20px too. The never-cross and same-line messages are split the same way.
- equation keeps every step; ST(id, both, left, right) in the generator adds a both-sides note and the next line together.
- Facts must be plain arithmetic: "5x − 2x = 3x" is refused; write "5 − 2 = 3".
- A you-try question must match what is on the board at that moment (the page problem), not the second problem.
- Note: an older piece, exprule, also opens powers into factors (times, divide, and power of a power) but draws small and plain. For the product and quotient rules use powerrule; use exprule only for a power of a power until it is brought up to the same look.

## Grade 8 math 4: functions (8.F.A.1-1 to 8.F.B.5-2)

- To keep a coordgrid close to square, choose ystep so that ymax ÷ ystep is about xmax (0 to 4 across and 0 to 16 up: ystep 4).
- When two graphs share a grid, give each its own color, and match the colors of their points.
- functiontest starts with its line at x = −6, reading "crosses nowhere". That shows on the page before any sweep; it does no harm, but sweep early if the page asks a question about the graph.
- segment draws one piece of a story graph; drawing it again with a color lights that piece.

## Grade 8 math 5: transformations and angles (8.G.A.1-1 to 8.G.A.5-3)

- New piece `transversal`: two parallel lines cut by a third at `deg` (30 to 80). Angles 1 to 4 sit at the top crossing, 5 to 8 at the bottom (1 top left, 2 top right, 3 bottom left, 4 bottom right). Angles 1, 4, 5 and 8 equal `deg`; the rest are 180 minus `deg`. `pair` lights two angles and writes the rule under the drawing.
- coordgrid axis numbers now use a true minus, and a big grid with more than 10 squares across labels every other line so the numbers never touch.
- Keep "wrong" out of skill slips as well as kid text: "changes the other coordinate", "turns clockwise instead", "mixes up the angle pairs".
- Say "about the origin" for a turn around (0, 0); "about the center" leaves the kid asking which center.

## Grade 8 math 6: Pythagorean theorem and volume (8.G.B.6-1 to 8.G.C.9-3)

- New piece `pythproof`: the picture proof. Two big squares, a + b on a side, each holding four copies of the triangle. Left (tilt): the space left over is the square on c. Right (split): the space left over is the squares on a and b. `light` shades a leftover square and writes its area; `same` and `equal` write the conclusion. Start with `show: tilt` and switch to `both`, so the kid sees one arrangement before comparing.
- New piece `boxdiagonal`: a see-through box with the floor triangle and the standing triangle inside, plus the working. A thin box is drawn fuller than to scale (no side under 0.6 of the longest) so the floor diagonal stays visible; the labels and working always use the true sizes.
- `distance` now fits its grid to the two points (with the origin in view) instead of always showing −8 to 8, so a small triangle is big enough to read.
- `righttriangle` with `squares` writes the area on the hypotenuse square too, so don't turn squares on before a question about that area.
- For a missing leg, say "subtract" plainly, and keep the not_yet under 19 words by splitting "so subtract." from the working.
- roundsolid with no unit writes "units³"; that's fine for "in terms of π" problems.

## Grade 8 math 7: number system and statistics (8.NS.A.1-1 to 8.SP.A.4-2)

- New piece `repeatfrac`: a repeating decimal as x, then x times 10, 100 or 1000 lined up under it so the tails match, then the subtraction where the tails cancel, then the fraction (and lowest terms). The block is 1 to 4 digits after the point (pure repeating decimals only).
- numberline points need their own `k` names, or each new point replaces the last one.
- The zoomline from 3 with step 0.1, zoomed at 3.1 and then 3.14, shows π a little past 3.14: a clear picture for "close is not equal".
- The checker reads "3.14." at the end of a sentence as 3 and 14; give it a fact with 3.14 in it (like 3.15 − 3.14 = 0.01).
- A dot exactly on the top or right edge of a coordgrid is clipped. Give the grid one more unit (with `big`, a grid over 10 across labels every other line).
- For lines of fit, count the dots above and below in a script before writing the numbers into speech.
- A two-way table "your turn" with equal percents but different counts (15 of 20 and 30 of 40) shows why counts mislead.

## Grade 8 language (L.8.1-1 to L.8.6-1)

- New piece `verbals`: a sentence with a gerund, participle or infinitive. `find` lights it and names the verb it comes from, `test` swaps in a plain word (a noun for a gerund, a describing word for a participle) to prove the job, `name` names the kind. A participle needs the noun it describes.
- New piece `moods`: a KINDS sorting piece with indicative, imperative, interrogative, conditional and subjunctive. All five boxes fit, but keep the cards to about 25 letters.
- The `voice` piece (first used here) labels doer, action and receiver and flips between active and passive; `drop` removes the doer, which is the clearest picture of why a writer might choose passive.
- Speech can never contain a dash character, but the board can. For the dash lesson, say "a dash" and show the mark on the board.
- Long quotes on a `write` board must be split into short lines.

## Grade 8 informational reading (RI.8.1-1 to RI.8.9-1)

- Passages stay at 60 to 75 words in three short paragraphs so `passage` with big print stays readable.
- Shared texts: city trees (evidence, development, summary), the octopus article (reading on your own), the later school start (the other side), the skate park argument (irrelevant evidence), the two bridge texts (fact against interpretation).
- `argument` with `counter` and `rebut` shows "admit it, then answer it" well after the passage has been read.
- A `tchart` with written "+" and "−" cards works for weighing two media; keep each card to about 20 letters.
- "easy" is banned even in "easy to picture"; say "helps you picture".

## Grade 8 literature (RL.8.1-1 to RL.8.9-1)

- One short story, The Last Bus (about 65 words), carries evidence, reading on your own, theme development, summary and dialogue. Keep a three-paragraph `passage` under about 70 words, or the robot finds the words too small.
- A poem typed into `twotexts` loses its line breaks. For structure lessons, put a `poem` piece beside a `text` piece with `wide: 300` so they sit side by side.
- "gap" is banned in speech even for "the gap between what we know and what they know"; say "difference".
- `twoversions` with `labels` for text, other and both makes a clean three-box frame: reader knows / character thinks / so we feel, and book / film / why change it.

## Grade 8 writing (W.8.1-1 to W.8.9-1); Grade 8 complete

- Argument topic is phones in lockers during class (grade 7 used school start times), so the two grades don't repeat. The informative topic is how animals survive winter (migrate, hibernate, adapt); the narrative is two races, two years apart.
- `sharedoc` needs 2 to 6 lines. Its comment, add, reply and resolve ops make a clear picture of answering a classmate.
- `paraphrase` with `set` swaps in a better paraphrase and recounts the shared words: the clearest picture of "changing a few words isn't enough".
- `revise` with the same before and after makes a plain "weak paragraph" card; then a second `revise` shows the rewrite with marks.
- Tricks with a colon and a list of three almost always run past 22 words: split them into two sentences.
- The brief's "dumb" is a banned word; the formal-style lesson uses "super unfair" instead.

## Algebra 1, part 1: polynomials, modeling, equations (A-APR.A to A-REI.B), folder alg1/

- High school lessons go in folders by course: alg1, geo, alg2, precalc, ela9-10, ela11-12 (from tool.py).
- Each spoken "t" item counts as one sentence for the 22-word limit, even if it holds several sentences. Split long working into a second item.
- `distribute` with out "−1" shows why the minus reaches every term; `liketerms` then sorts and combines, x² terms included.
- `quadbox` handles (px + q)(rx + s) and factoring x² + bx + c; `areamodel` with products handles a binomial times a trinomial.
- `completesquare`, then `equation` steps with "+ 9" on both sides, shows the slip of adding to one side only.
- Write the equation piece's sides with a true minus (−3x), or the board shows a hyphen.
- "behind" is banned even as "left behind at school"; "can't fit everyone" works.
- Keep points off the edges of a coordgrid (pizza grid goes to 6 and 30, not 5 and 25), and keep two labelled points at least two squares apart.

## Algebra 1, part 2: systems, inequalities, expressions (A-REI.C to F-BF.A.1)

- New piece `diffsquares`: an a by a square with a b by b corner cut out, split into two strips, and one strip slid round into an (a + b) by (a − b) rectangle. Labels that are not a single letter or number get brackets before squaring, so 3a shows as (3a)² and x² as (x²)².
- Two `coordgrid` regions in the same color make the overlap hard to see. Color them sun and orange, then lay a lime `shape` over the overlap when you say "only the overlap counts".
- `system` with a fraction slope prints "(−2/3)x". When checking a point in a standard-form system, a `write` with "2(3) + 3(2) = 12 ✓" lines reads better.
- `write` raises superscript digits (¹²) and the font raises ᵗ, so "(¹²√1.15)¹²ᵗ" and "1.0117¹²ᵗ" look right. Avoid caret notation like 1.15^(1/12) on the board.
- `halfplane` draws the boundary solid or dashed from the sign, and its `test` op prints the substituted check, so test, then shade, is the whole picture.
- `coordgrid` `graph` with a rule like "70+110*0.9^x" plus a dashed `line` at 70 shows a function as a sum of a decaying part and a constant.

## Algebra 1, part 3: building and reading functions (F-BF.A.1-3 to F-IF.B.6-1)

- `machine` with one rule at a time shows composition best: feed 3 into g, put it away, then feed 9 into f. Two machines on one board crowd it.
- `mapping` with names ["input", "output"] or ["domain", "range"] carries the function and domain lessons; color an input's arrows with `color` and "from".
- On dark boards, sun and lime curves look alike. For three graphs at once, use cream for the parent, orange and lime for the changes.
- `coordgrid` `graph` skips points where the rule is not a number, so "rule + 0*sqrt(x*(4-x))" draws only 0 ≤ x ≤ 4. Good for a domain that the story sets.
- Keep labelled points about two squares inside the grid edge, or the label is clipped (x³ needs y to ±12 for the point (2, 8)).
- `shiftgraph` with `parent` and `rule` rewrites the rule after each shift, so "inside goes opposite" needs no extra board text.

## Algebra 1, part 4: graphing functions, linear and exponential models (F-IF.B.6-2 to F-LE.B.5-2)

- `coordgrid` `graph` now breaks the line where the rule jumps or leaves the grid, so 1/(x − 2) draws as two branches with nothing crossing x = 2 (tests in round4_number.js). A rule with several branches is drawn as a `g` holding one polyline per branch.
- Dashed `line` through two points marks asymptotes; the x-axis itself can be traced in orange for y = 0.
- `piecewise` draws open and filled end dots and lights the part used by `find`, which is the whole "don't join the pieces" picture.
- `growth` with start 1,000, add 50 and times 1.05 shows a percent change pulling away from a fixed amount.
- `write` collapses repeated spaces, so a table typed as spaced text reads as one run of numbers. Use the `table` piece (head, rows) instead, and a comma to separate two functions on one line.
- Facts must be plain arithmetic: "2^15 = 32,768" is refused, "1,024 × 32 = 32,768" works.

## Algebra 1, part 5: quantities, number system, statistics (N-Q to S-ID); Algebra 1 complete

- `twoway` takes `places: 1` to show 62.5% instead of rounding to 63%. Whole percents stay the default, so older lessons that say "67%" still match.
- Correlation lessons use data with checked r values: STRONG (x 1 to 10, y 2,2,1,4,5,7,5,7,7,10) has r = 0.921, WEAK (y 8,2,2,9,3,6,7,9,5,3) has r = 0.052, and the U (1,8) to (8,8) has r = 0. Don't claim an r for data you haven't computed.
- `scatter` with pairs at the same x, one above and one below the line by the same amount, fits the line exactly (y = 2x + 5 from FIT).
- `twodots` quartiles are medians of the halves; A = 74 ... 85 gives IQR 5 and B = 55 ... 100 gives IQR 20, both with median 80.
- A residual plot is a `coordgrid` from −3 to 3 with a dashed orange line at 0 and dots; no new piece needed.
- `radical` with n 2 shows √2 × √2 = 2 as the area of a square, the clearest picture of two irrationals making a rational.
- "wrong" is banned even in "the wrong model"; say "a curve would fit better".

## Grades 9-10 language (L.9-10.1-1 to L.9-10.6-1), folder ela9-10/

- `parallel` `mend` needs `form` when no pattern is in the majority (three different forms), or the labels and the verdict don't update.
- `clauses` reads parts in a line, so a clause tucked inside ("The dog that lives next door ran home") counts as two main thoughts and gets called compound-complex. Put the relative clause at the end instead ("I met a girl who plays chess").
- `proofread` has a new fix kind, `mark`, which puts a colon, semicolon or comma straight after a word with an "add :" label. Before, the colon lesson had to call it a spelling fix.
- `figure` and `figuretypes` now know euphemism and oxymoron.
- `spellchange` with rule "double" shows occur + ence → occurrence; `syllables` shows the beats of the other tricky words.
- `sentencecheck` with who2 and does2 and `mend` "semicolon" is the comma-splice picture.
- After a fix, check the robot lines too: grep -v "robot" hid a card that did not fit. `done` refuses anything the robot failed, which caught it.

## Grades 9-10 informational reading (RI.9-10.1-1 to RI.9-10.9-1)

- One short essay, "Why Libraries Still Matter" (3 paragraphs, about 65 words), carries evidence, central idea, tracing, summary, order, paragraph function and rhetoric. Its numbers are part of a made-up essay, not facts Sidekick states.
- New piece `fallacies`: boxes for bandwagon, attack the person, false cause, either-or, hasty generalization and slippery slope, each with what goes wrong. Pairs well with `reasoning` (first, second, so) to show the leap.
- `twotexts` has no `drop`; to sort words from two texts, put a `tchart` after it.
- The court-versus-news lesson uses a skateboard ban, a low-stakes ruling with no side to take.
- The founding-document lesson quotes the Declaration's opening (public domain) and names equality, rights that can't be taken away, and consent of the governed. It describes the ideas and takes no position.
- The brief's 'Is "the author is wrong" objective?' became "the author is mistaken": "wrong" is banned in kid-facing text, problem line included.

## Grades 9-10 literature (RL.9-10.1-1 to RL.9-10.9-1)

- One original story, "The Recital" (Lena, stage fright, a memory of her grandmother at the piano; about 55 words), carries evidence, summary, theme, character, tone and flashback.
- The culture lesson uses an original story, "Half-Moons", about Chuseok in Busan: a family making songpyeon together. Keep cultural details plain and accurate, and frame the question as reading the story on its own terms.
- The two-mediums lesson pairs a short original poem with Hokusai's "The Great Wave", described in words (it is a woodblock print, so the box says Print).
- The Ovid and Shakespeare lesson names the shared shape (two lovers kept apart, a tragic misunderstanding) and the changes (Babylon to Verona, wall crack to balcony, forbidding parents to a feud) without describing the deaths.
- Avoid round-number dates unless they are backed: "about 1,600 years apart" was refused; "centuries apart" is enough.

## Grades 9-10 writing (W.9-10.1-1 to W.9-10.9-1); grades 9-10 complete

- Topics, so grades don't repeat: argument is required community service (20 hours to graduate); informative is how volcanoes form; narrative is a first day at Rosa's Bakery; research is teen sleep (8 to 10 hours needed, a made-up school survey for the "actual" number).
- `write` refuses a line that doesn't fit the board ("split it into shorter lines"). Keep each board line under about 40 letters.
- `argument` with `counter` and `rebut` shows "admit the point, then answer" in one picture.
- `revise` with `show` "marks" and `count` is the clearest revision picture; `revisemoves` then names the moves.
- `sharedoc` with `comment`, `add`, `reply` and `resolve` covers feedback and source links.
- `paraphrase` with `compare` and `count` checks that a paraphrase is in new words, and the lesson still cites it.
- A card like "That idea is totally dumb" breaks the banned-word rule even as an example of what not to write; use "ridiculous".

## Geometry, part 1: circles (G-C.A.1-1 to G-C.B.5-3), folder geo/

- New piece `tricenters`: a triangle with its three perpendicular bisectors meeting at the circumcenter (circle through the corners) or its three angle bisectors meeting at the incenter (circle touching the sides). It works out the center and radius itself; tests check the equal distances.
- `circle` now allows four chords (an inscribed quadrilateral), and a tangent gets a right-angle mark where it meets the radius.
- Giving `circle` an `r` draws a labelled radius at once. Leave `r` out for angle lessons, or the extra line distracts.
- `circle` `angle` with kind inscribed needs `from`, the third point on the edge, and writes the angle itself (100° central, 50° inscribed).
- Arc length and sector area are worked on a `write` board as "angle/360 × whole"; the answers stay in π (2π, 4π) and are chosen from cards, since number tiles can't hold π.
- New scan `python3 backend/lessons/library/crowd.py <files>`: walk every put and putaway and list moments when two pieces share the board. Most are planned side-by-side pictures; a finish that forgets to put away the last piece shows up here (three were fixed).

## Geometry, part 2: transformations and congruence (G-CO.A.1-1 to G-CO.B.8-1)

- `transform` does slides, flips (x, y, y=x), turns about the origin and dilations, with `table` for before-and-after corners and `rule` for the coordinate rule. Its grid runs to ±8, so small triangles like (1, 1), (4, 1), (1, 3) draw small; they stay readable.
- `congruent` reads its own marks: three sides gives SSS, three angles gives "same shape, maybe not the same size", two sides and a non-included angle gives SSA's warning. Use `clear` between examples.
- `table` blanks are named in square brackets, like "[bc]", and filled with `fill` slot "bc".
- `symlines` `fold` on v, h, d1 and d2, then `all`, counts a square's 4 lines; a hexagon gives 6.

## Geometry, part 3: proofs, constructions, volume and solids (G-CO.C.9-1 to G-GMD.B.4-2)

- `proof` carries the two-column proofs. A proof about numbered angles needs a picture with the same numbers first: `anglepair` cross now takes `nums: true`, which numbers the four angles going round (1 and 3 across, 2 between) and lights angle 2.
- `construct` has a new kind `copyangle` in four steps (arc on both, measure the opening, mark it, draw the ray). It is also how a parallel line through a point is built.
- New piece `revolve`: a rectangle, right triangle or half circle beside a dashed line; `spin` sweeps the solid (cylinder, cone, sphere) and `name` writes it.
- Midsegments and parallelogram angles are drawn on `coordgrid` with exact corners: the triangle (0, 0), (10, 0), (4, 6) has side midpoints (2, 3) and (7, 3), so the midsegment is 5 against a base of 10.
- Spoken right angles need a fact: "90 + 90 = 180" backs every 90 in a lesson.

## Geometry, part 4: coordinates and modeling (G-GPE, G-MG)

- `circleeq` carries circle equations: `test` with a point 3 across and 4 up from the center shows Pythagoras giving r² (9 + 16 = 25). Completing the square for a circle uses two `completesquare` boards, one for x and one for y, then a `write` board to add the numbers over.
- Two lines on one `coordgrid` are sun and orange; sun and lime look alike on the dark board.
- Parallel and perpendicular slopes use `rise` on each line, so the up-and-across steps are visible, not only the numbers.
- A NUM proof must end in the answer: write "25 ÷ 5 = 5" or "100 ÷ 10 = 10", not "5 × 5 = 25".
- A slip answer with repeating decimals ((6.67, 3.33)) can't be backed by an exact fact; write it as mixed numbers, (6 2/3, 3 1/3), with facts "20 ÷ 3 = 6 2/3".
- Density uses `tape` with the total split into equal "?" pieces that fill one by one.

## Geometry, part 5: similarity and right-triangle trig (G-SRT)

- New piece `sidesplit`: a triangle cut parallel to its base, with top and bottom parts on each side; `cut`, `color` a side, `small` shades the top triangle, `ratio` writes top/bottom = top/bottom. It refuses two sides whose numbers don't split in the same ratio.
- New piece `shadows`: a person, tree, pole or building to the same scale with its shadow; `rays` closes the right triangles, `match` lights heights or shadows, `angle` marks the angle at the shadow tip (angle of elevation). One item is enough for looking-up problems.
- New piece `altitude`: a 3-4-5 right triangle, the line from the square corner to the long side, and `pull` sets the three triangles side by side facing the same way.
- `similar` takes `angles` {small, big} with three corner labels each (bottom left, bottom right, top) and an `angle` op to change one. For a 50-60-70 triangle use sides [9.4, 7.66, 8.66] (each side matches the sine of the angle across from it).
- `trigratio` takes exact `legs` [opposite, adjacent], so 3-4-5 gives 3 ÷ 5 = 0.6 with no rounding, and a `label` for the angle ("x", "?"). `set` with label null shows the angle's size. Exact ratios now print "=", rounded ones "≈".
- `triangle`, `congruent` and `trigratio` are too wide for the left zone; two triangles side by side belong in one `similar` piece.
- A piece's "fill" for a blank isn't an op; to show an answered blank, put the piece again with the number showing.
- Pass alignment as the classes "l" or "r" in TX, not as a text-anchor attribute: TX already writes one, and a second is dropped.

## Geometry, part 6: probability and counting (S-CP, S-MD); Geometry 73/73

- `twoway` carries most of conditional probability: `color` a column for "given B", a cell for "both", `share` of col or row for the rate. Use `places: 1` when a rate is under 1% (2 of 800 shows 0.3%, not 0%).
- `venn` with `outside: true` sorts the die faces for "and", "or" and "not".
- `bag` draws a marble out and updates its chance ("2 out of 4"); `probtree` with a list of lists for `second` gives the changed chances after the first draw.
- Ordered counts with more than 30 ways don't fit `arrange`; a `table` with blank places ("[a]", "[b]", "[c]") filled one at a time shows 5 × 4 × 3.
- Spoken "100" or "1,000" for a table total needs a fact like "50 + 50 = 100" even when the table shows it after the step.
- The medical-testing skill (S-MD.B.7-1) is framed as "a rare condition", with no illness named.

## Algebra 2, part 1: polynomials, equations and series (A-APR, A-REI, A-SSE)

- New folder `alg2/`.
- `polydivide` shows the remainder theorem and factor test; the write board then shows p(a) giving the same number.
- `coordgrid` `graph` takes products like "(x-1)(x+2)(x-4)" and "sqrt(x+2)". Keep the grid near square (about 9 by 10 units) or it draws tall and thin, and keep dot labels to one short word when two dots sit close.
- `diffsquares` now brackets a compound label in its working, so "a + b" and "a − b" give (a + b − (a − b)), not a + b − a − b.
- Geometric series use the double-and-subtract board; the savings problem names a, r and n before the formula. A fact must use plain digits ("21.384 × 100 = 2138.4"), not a comma inside a decimal product.

## Algebra 2, part 2: inverses, logarithms and trig functions (F-BF, F-LE, F-TF)

- Inverses: `machine` runs forward and then with the undo rule; `mapping` arrows run backwards for f⁻¹; the graph of f and f⁻¹ with a dashed y = x shows the flip.
- "sqrt(x)^4" draws x² for x ≥ 0 only (the root breaks the line for negative x), which shows a restricted domain.
- `logform` carries log questions (hide the value, then show both forms); `radians` lays one radius along the edge; `unitcircle` and `quadrants` carry cos-is-x, sin-is-y and the signs.
- A Ferris wheel is graphed on `coordgrid` with step 10 and the rule "25-20*cos(2*pi*x/60)"; `wave` only goes to amplitude 4 and midline 3.
- `quadrants` points must stay within −6 to 6.
- A choice card is cleaner than a number turn when the honest proof doesn't end in the answer (3² = 9 so t = 2).

## Algebra 2, part 3: complex numbers, rational exponents and statistics (N-CN, N-RN, S-IC, S-ID); Algebra 2 49/49

- `complexplane` shows i² = −1 as a quarter turn (`turn`), and adds two numbers as moves (`add`). Its parts must stay within −6 to 6, so 7 − 2i goes on a write board.
- `areamodel` takes text labels and a `products` grid (rows of strings) for (2 + 3i)(1 − i); `reveal` fills the box.
- `quadformula` stops at "no real answers" for a negative discriminant; a write board then takes √−16 = 4i through to 1 ± 2i.
- `sample` (a crowd of 100 with hidden answers) shows an estimate from every fifth dot and then the truth; marked lists were chosen so two samples land at 50% and 60%, or 60% and 55%.
- `trials`, `histogram` (shuffle results), `bell` with `shade` and a number line with `ray` carry the statistics lessons.
- Slip tiles must be backed too: a slip like 2.67 needs an exact fact, so use a slip whose fact is exact (8 × 3 = 24).
- `figuretypes` and `figure` now have a "paradox" kind ("seems to contradict itself but holds a truth").

## Grades 11-12 language (L.11-12)

- New folder `ela11-12/`.
- `proofread` has a new fix kind `join`: it hyphens word i to the next word ("join with -"); two joins in a row give ten-year-old.
- `timeline` shows usage drifting (awful, singular they). Keep events far apart on the line or their labels overlap.
- `lengths` shows sentence lengths in words for syntax variety; count every word of the sample sentences so the bars are true (11 means 11).
- `swapword` needs 2 to 5 options.
- In a Python single-quoted string an apostrophe needs a backslash: doesn\'t.

## Grades 11-12 informational reading (RI.11-12)

- One original essay carries most lessons: "Darkness Worth Saving" (light at night hides stars, misleads turtle hatchlings and birds, may disturb sleep; the fix is lights that point down). The sleep claim is hedged on purpose, for the lesson on uncertainty.
- A `passage` at full holds about 64 words in 3 paragraphs at a readable size; 74 words in 4 paragraphs came out at 11px.
- `evidence` sentences are 90 letters at most; `ideatrack` stop labels are 16 letters at most.
- Founding documents are quoted from the public domain: the Declaration's argument as an `argument` (rule, grievances, conclusion) and the Preamble as `text` with highlights.
- "easy" is banned in any form, so the essay's fix is "simple".

## Grades 11-12 literature (RL.11-12)

- One original story carries most lessons: "The Last Shift" (a repairman's last day; he winds a watch that never worked; the hands stay still; later his daughter swears she hears ticking). It is 62 words in 3 paragraphs and is built for an open question (did it tick?), two themes (letting go, love passed on) and a double-meaning word (still).
- Satire uses an original cheerful news item (ban all travel so nobody is late); two stagings of the ending compare interpretations; Emerson (1841) and Thoreau (1854) are quoted from the public domain.
- Every "is this analysis?" turn pits a description or feeling against a line that says what a choice does.

## Grades 11-12 writing (W.11-12); grades 11-12 reading 50/50

- Topics chosen so they don't repeat 9-10: argument for a required personal finance semester (counterclaim: the schedule is full; answer: it replaces an elective), an explanation of how city water is cleaned (screen, settle, filter and disinfect), and a narrative about a robot whose arm snaps ten minutes before the finals.
- `sharedoc` carries the feedback lesson: `edit` a line to add a source, `reply`, then `resolve`.
- `sourcecheck` weighs a bank's website (knows its rates, wants customers); `paragraph` with layers Claim, Evidence, Reasoning builds the literary analysis of "The Last Shift".
- "gap" and "behind" are banned, so the revising lesson says "weak spot" and the filter lesson says the grounds "stay put".

## Precalculus (52 lessons); the library is complete at 1,533 of 1,533

- Folder `precalc/`. Topics: binomial theorem with Pascal's triangle, rational expressions, matrix equations and inverses, special angles and symmetry on the unit circle, odd and even functions, periods, restricted sine for arcsin, sum formulas, tangents from an outside point, the sphere argument, conics, the Laws of Sines and Cosines and ½ab sin C, complex numbers on the plane, vectors, matrices and expected value.
- New piece `determinant`: a 2 by 2 matrix with its two diagonals, `down`, `up`, `result` (down minus up) and `inverse` (says whether one exists). It is used for N-VM.C.10-2 and for area scaling in N-VM.C.12-1.
- `circle` gained `outside` (far 1.3 to 2.2 radii, label, touch): a point P to the right of the circle with both tangents and their right angles. The piece widens itself while P shows.
- `complexplane`: turning a number already named `iz` labels the new point `i²z`, so two quarter turns read as i × iz = −3.
- `vector`: the list of lines now starts clear of long arrow labels such as "current".
- The quiz-guessing tree says "right" and "missed": "wrong" is banned even on branches.
- `matrixmath` with no second matrix still draws a default one, so determinants go through `determinant`, never `matrixmath` `det`.

## Final recheck (Dec 15, 2026)

- All 1,533 lessons replay with no refusals.
- The 176 older lessons that use a piece changed during the library work (coordgrid, figure, twoway, circle, complexplane, proofread, similar, vector, trigratio, anglepair, figuretypes, construct, diffsquares) were run again through the checker and the robot: 176 of 176 passed, 0 errors.
- Kit tests: 1,559 passed.

## Script pass for listening (Dec 16, 2026)

Deesha found the harder scripts hard to follow by ear. Every spoken line was audited (`notation` read aloud, two equals signs, five or more numbers, 17 or more words, dense math), and 160 lessons were rewritten. Most were in Precalculus, Algebra 1 and 2, Geometry and grades 4 to 8. The rules for spoken lines from now on:

- The board shows the symbols; the voice says them the way a teacher talks. "2 times 4 is 8", not "2 × 4 = 8". "The square root of 50", "x squared", "x to the two thirds", "f of 3", "negative 2", "three fourths", "the point 4, 2", "the vector 3, negative 1", "6, 2 on top and 4, 5 below".
- One step per sentence, at most one calculation in a sentence, and signposts: first, then, so.
- Name what to look at: "the orange diagonal", "the top row".
- A spoken item that carries board moves is one sentence; more sentences go in plain lines after it.
- Answer chips keep their symbols (they are read as written when tapped).
- The problem chip, skill, facts and titles were left as they were.
