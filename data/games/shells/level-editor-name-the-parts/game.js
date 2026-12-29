// Level Editor: Name the Parts. Skill 6.EE.A.2-2. Term, factor, coefficient, variable, constant.
// The known slip: calling the coefficient a term. Here a term is a whole piece, and the coefficient is glued to its letter.
Sidekick.game(Sidekick.shell({
  shell: "leveleditor",
  title: "Level Editor: Name the Parts",
  emoji: "🏷️",
  sky: "cave",
  premise: "Deep in the mine, the code lost its name tags. Hang them back and chop it into terms.",
  outro: "A term is a whole piece. A coefficient is the number in front of a letter.",
  hint: "Look for the plus and minus signs. They sit between terms.",
  tag: "coefficient_called_term",
  rounds: [
    { parts: "3:coefficient x:variable + 7:constant", bars: "0-1:term", slip: "p0 b0", pile: "3x 7", ask: "Hang every name tag on its part.", win: "3x is a term. 3 is its coefficient: it says how many x.", why: "The 3 only counts the x boxes. The whole 3x is the term.", hint: "The coefficient is the number stuck to the letter." },
    { cut: "2 a +5 b +9", slip: [0, 1, 2, 3], pile: "2a 5b 9" },
    { parts: "4:factor ( n:variable + 2:constant )", bars: "1-5:factor", slip: "p2 b0", pile: "4*n+2", ask: "Two factors multiply here. Find both.", win: "4 and (n + 2) are the factors. They multiply.", why: "Factors multiply. The 4 multiplies everything in the brackets, not only n.", hint: "What does the 4 multiply? Look at the whole bracket." },
    { parts: "8:constant + 5:coefficient k:variable", bars: "2-3:term", slip: "p0 p2", pile: "8 5k", ask: "The parts moved around. Tag them again.", win: "5 is the coefficient, even when 8 comes first.", why: "First in line does not make a coefficient. It must touch a letter.", hint: "Which number touches the letter?" },
    { alt: [
      { cut: "6 m −1 m +4", slip: [0, 1, 2, 3], pile: "6m −1m 4" },
      { cut: "7 x +2 y −3", slip: [0, 1, 2, 3], pile: "7x 2y −3" },
      { cut: "9 +2 w +4 c", slip: [0, 1, 2, 3], pile: "9 2w 4c" }
    ] }
  ],
}));
