# Lifter 18: Comic Cutter, Headline Desk, Feelings HQ (reading)

- **Comic Cutter** (`comic`, 2 games, new file, own look). The child picks the star, drags the cut-up pictures onto a real comic page (First, Next, Then, Last) and presses Play. The page then acts itself out in the child's order.
  In story order everything works and somebody pops up with a joke. Out of order it is nonsense: cheese with no bread lands on the head and stays there, a tulip grows out of the hair, the bus honks in the bedroom. The missing thing
  is a dashed empty place with a question mark, and one slip tumbles on through what needs it. A picture can be dragged from place to place (they trade places) or back to the desk.
  35 small acts (`do`), 12 places. A round needs only `e` and `t` as before; `at`, `do`, `on`, `no`, `end` make it act. Two stories were not strict in their order (tomato and pasta), a birthday cake took that place.
  Weak: with four pictures the ones on the desk are small on a phone (about 85 px wide), they grow when they are laid down. The star's hats do not show in the bed, bath and slide pictures.
  For the lead: KIT.md still describes the old tapping. The old round keys are the same.
- ASK DEESHA: comic-cutter-what-comes-first, a mixed-up story plays to the end (about 5 seconds) before the child fixes it. Funny every time, or too long?
- **Headline Desk** (`news`, 2 games, new file, own look). Two worlds of play in one. *Headline*: big scissors follow the finger along a dashed line and cut a word out of three short lines (a hole stays in the text), the word lands on the front page.
  Rounds 1 and 2 have one cut (`half`: the second part is printed already), from round 3 on the strips with "what about it" come after the first cut. Print: a headline that fits one line prints that thing alone in sunglasses, the left-out lines go gray with a
  question mark, then the headline is thrown away. Right topic, too small a part: a photo that is far too close. *Facts* (`given`): the headline is there, a machine hands out one fact at a time, the child lays it on the page (stamp) or crumples it into the
  basket, and can take each one back. A true fact that is not about the headline jumps in front of the camera: "photo bomb!". The old article above the facts is gone from the screen, so there is one line to read at a time.
  New optional keys: `pics`, `see`, `more`, `snaps`, `half`, `given`. Facts are shorter now (34 letters). The owl round had "The night" as a stray topic, but every line did say night, so it is "The moon" now.
  Weak: the second cut (three strips) is still one out of three. The facts are a yes or no each, four in a row. The machine has no moving parts.
- **Feelings HQ** (`feelings`, 2 games, new file, own look). The child of the story stands in a big round window with a blank face. A finger pulls the brows (4 places) and the mouth (4 places), 16 faces in all, and the window takes the color and weather of
  what the face says: rain, flames, sun rays, stars. Only then the highlighter comes: the child sweeps over the lines that show the feeling, and the body does what a painted line says (the lip shakes, a tear runs, knees knock, arms cross, a door goes BAM).
  A face that does not fit loses the part that is off, brows or mouth. A painted line that only tells what happened sends its thing up with a blank face: "I am just a cake. I feel nothing!" On a win the friend brings something kind and the child feels better.
  The faces of the finished rounds hang on the wall. New optional key `acts` (one for each line). Same round keys as before. `feels` no longer limits the faces a child can make, it only names the round's feelings.
  Weak: some faces are close (sad and scared share the brows), and the named faces shy, sneaky and puzzled never win. In the lesson the clues are told after the face, so the hand is quick in rounds with three clues.
- ASK DEESHA: feelings-hq-how-they-take-it, after a win the sad or mad child is comforted and smiles. Sweet, or should the feeling simply stay?
- **For the lead, in kit.js (I did not touch it):** `Stage.prototype.main` keeps `this.mainAt` after `main(null)`. When a world gives the big button the same place a second time, for example after a miss, the button comes back without
  its place and sits tiny in the top left corner. One line mends it for every world: `this.mainAt = null` where `main(null)` puts the button back. My three worlds work around it (`st.mainAt = ''`). 46 shells use `X.go`, so others can have it too.
