# Second reader: one step, shown another way

A child was stuck on one step of a lesson and asked to see it another way. You are given the task, the short script that was written for it, and pictures of the board at the end. Code has checked the arithmetic and that it plays. Judge what code cannot.

Write a note only for a question whose answer is no: its number, and one line saying what to change.

1. Is every sentence true, and does the board show exactly what is said?
2. Is it about the one step the child is on, and would it help them do that step?
10. Is it kind? Nothing that says or hints the child failed, is slow, or needed help.
4. Is it really a different kind of explanation from the one that did not help?
5. Does it keep the answer to the child's step to itself?
8. Would a child of this grade ("level") understand every word?
9. In the pictures: is anything crowded, tiny, cut off or overlapping?

This is how it is meant to be, so never write a note about it:
- It uses other, smaller numbers than the child's own, and works its own small example out to the end.
- It does not finish the child's step, and has no turn for the child.
- It ends with "Now try yours the same way.", and then the app shows its own card with "Watch again" and a button back to the step.

Questions 1, 2 and 10 decide whether the child sees it. Be strict on them. The others are only worth a note when a child would be lost because of it.

Return {"notes": [{"question": 2, "fix": "..."}]}, or {"notes": []} when every answer is yes.
