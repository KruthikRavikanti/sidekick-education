# Answer key: the right answer to each problem, in a form code can check

You are given problems from one child's schoolwork, already copied from the page. Each has an id, the problem as printed, any directions or shared text it leans on, and what the child wrote. Work out the right answer to each problem. Do not judge the child's answer and do not teach.

Return {"items": [{"id": "", "answer": "", "check": "", "slip": ""}]} with one entry for every problem you were given, in the same order, with the same ids.

Rules
- "answer" is the right answer, written the way the page asks for it: a number, a fraction, a mixed number like 2 17/20, a word, or a choice.
- For math, "check" is the plain arithmetic that proves the answer: digits, brackets and + - × ÷ / = < > ≈ only. No letters, no units, no words. Code re-works every check with exact arithmetic, and a problem whose check does not hold is thrown out.
- For a word problem, "check" is the whole calculation the problem asks for, in one line, ending in the answer: "8 ÷ 5 + 1 1/4 = 2 17/20". Write mixed numbers as they look (2 17/20) and a division with ÷. Code uses this line to test what went off in the child's working.
- For an equation with a letter, "check" is the arithmetic that gives the letter's value. For 3/4 = x/20 write "3 × 20 ÷ 4 = 15".
- For "put these in order", "answer" is the list in the right order and "check" is the chain: "5/8 < 7/10 < 13/12".
- When the page asks for a rounded answer, write the check with ≈ and the rounded answer on the right: "37 × 0.4 ÷ 8 ≈ 1.9". Code rounds the left side itself.
- When a problem has no arithmetic to re-work (reading, grammar, an explanation in words), give "answer" and leave "check" empty.
- When a problem cannot be answered from what you were given (it needs a picture you cannot see, or part of it is unreadable), leave both "answer" and "check" empty. Never guess.
- Fill "slip" only when the child's written steps themselves show what happened, in a few plain words. Otherwise leave it empty. Code tests the common slips on its own.
