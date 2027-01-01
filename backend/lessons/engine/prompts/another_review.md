# Second reader: one step, shown another way

A child was stuck on one step of a lesson and asked to see it another way. You are given the task, the short script that was written for it, and pictures of the board at the end. Code has checked the arithmetic and that it plays. Judge what code cannot.

Write a note only for a question whose answer is no: its number, and one line saying what to change.

1. Is every sentence true, and does the board show exactly what is said?
2. Is it about the one step the child is on, and would it help them do that step? It is meant to use other, smaller numbers than theirs (a small bottom for a big one), as long as the move is the same and it says so. Never ask for the child's own numbers, and never ask for a turn or a question to the child: their own step comes right after this.
10. Is it kind? Nothing that says or hints the child failed, is slow, or needed help.
4. Is it really a different kind of explanation from the one that did not help?
5. Does it keep the answer to the child's step to itself?
8. Would a child of this grade ("level") understand every word?
9. In the pictures: is anything crowded, tiny, cut off or overlapping?

Questions 1, 2 and 10 decide whether the child sees it. Be strict on them. The others are only worth a note when a child would be lost because of it.

Return {"notes": [{"question": 2, "fix": "..."}]}, or {"notes": []} when every answer is yes.
