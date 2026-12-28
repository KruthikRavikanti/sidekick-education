# Delphine

## Agent ID Lab (`agentcards.js`), 6 games
Five actions in one shell: stack see-through cards, splice a voice tape, pull a card long, cover windows, dial a case.
Slugs: agent-id-lab-stack-the-cards, -say-the-name, -pull-it-apart, -no-empty-windows, -crack-the-case, -tiny-print.
Weak or untested:
- Stack the Cards stops at 3 digits. 1,000 itself is not a round.
- Crack the Case has six wheels, so 1,000,000 is never made.
- In Pull It Apart a child can win by pulling every card to the right edge without thinking about its value. The printed sum is the only check on that.
- Tiny Print mixes three actions in five rounds, so each new action comes with little practice.
- Not tried with a real child or on a real phone, only in the test browser at phone size.

## Dwarf Mine (`dwarfmine.js`), 3 games
Slugs: dwarf-mine-full-crates (3-digit adding), dwarf-mine-line-up-the-trains (adding up to 5 digits), dwarf-mine-smash-the-big-ones (taking away, across zeros).
Weak or untested:
- The gems do the adding for the child. The hands do the regrouping and the lining up, but nobody has to recall 8 + 6.
- With five tracks the gems are about 13 px wide on a small phone. They can be counted, but it is tight.
- Numbers stop at 99,999, because only five tracks fit.
- Smash the Big Ones lets a child load first and smash later. The answer is the same, but the order differs from the one on paper.

## Ballpark (`ballpark.js`), 6 games
Slugs: ballpark-loud-lou (3.OA.D.8-3), -under-the-pop-fly (4.OA.A.3-3), -slide-to-the-base (4.NBT.A.3-1), -double-play (4.NBT.A.3-2), -out-of-the-park (5.NBT.B.5-2), -half-way-home (5.NF.A.2-2).
Tap Loud Lou for a joke. Pull the bat five notches and the moon catches the ball.
Weak or untested:
- "Could be!" or "No way!" is a two-way call. It only counts together with a good estimate, but on its own it is a coin flip.
- Under the Pop Fly shows the easy hops in rounds 1 and 2 only. From round 3 on the child has to find them in his head, which is a real jump.
- Out of the Park takes only the closest rounding (347 to 300). A child who thinks 350 x 25 is told to round again, although that is a fine estimate too.
- Out of the Park draws each zero as one step up, so the field is not to scale.
- Slide to the Base always shows the right two bases. Finding them is not practiced.

## Rewind Room (`rewindroom.js`), 2 games
Slugs: rewind-room-back-to-the-start (2.NBT.B.5-3, a reel: one turn is ten, one notch is one), rewind-room-find-the-frame (3.NBT.A.2-3, cut the film at the jump that does not fit).
"Show the film!" can be pressed at once, because showing it without checking is the slip. Tap the seats for popcorn.
Weak or untested:
- In Find the Frame rounds 1 and 2 work out the sums for the child. From round 3 on they show "= ?".
- In the last round of Find the Frame the film is always off, never true. A true last film could be won by three taps.
- Turning the reel by hand was tried with a mouse in the test browser, not with a finger on a phone.

## Bonus world, being built now by Delphine (please pick something else)
Delphine | boxspy | Cardboard Spy | Stealth past searchlights. A secret agent sneaks through a museum at night under a cardboard box. The child reads the orders and drops the boxes on a coordinate floor, or draws his run as dots on a time and place graph, then presses Go and WATCHES: the lights sweep, he dashes, and wherever a dot is off he freezes and pretends to be a lamp. | 5.G.A.2-1 5.G.A.2-2
