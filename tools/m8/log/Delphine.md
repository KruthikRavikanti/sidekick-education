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
