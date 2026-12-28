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
