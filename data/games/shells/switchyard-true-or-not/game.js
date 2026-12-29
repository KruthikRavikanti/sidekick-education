// Switchyard: True or Not. Skill 6.EE.B.5-1. A solution is a number that makes the rule true when it goes in for x.
// The known slip: thinking the solution is the number on the right.
Sidekick.game(Sidekick.shell({
  shell: "switchyard",
  title: "Switchyard: True or Not",
  emoji: "✔",
  premise: "The switch only opens for numbers that make its rule true. Guess who gets through, then press Go.",
  outro: "A solution is any number that makes it true when you put it in for x.",
  hint: "Put the number in for x. Do the math. Is it true?",
  tag: "solution_is_right_side",
  rounds: [
    { trains: [5, 12, 19], lhs: [1, 7], paint: ["=", 12], trap: [12], ask: "Which train makes x + 7 = 12 true? Paint it.", win: "5 + 7 = 12. Train 5 is the solution.", why: "12 + 7 is 19, not 12. The number on the right is not x." },
    { trains: [4, 5, 12, 15], lhs: [3, 0], paint: ["=", 15], trap: [15], ask: "3x means 3 times x. Which train makes it true?", win: "3 times 5 is 15. Only train 5 works.", why: "3 times 15 is 45. Try the smaller trains." },
    { trains: [2, 5, 6, 9], lhs: [2, 1], paint: [">", 12], trap: [9], ask: "Paint EVERY train that makes this true.", win: "2(6) + 1 is 13 and 2(9) + 1 is 19. An inequality can have many solutions.", why: "More than one train can work. Test 6 as well." },
    { trains: [3, 8, 11], gold: [3], lhs: [4, -2], signs: ["=", "<", ">"], nums: [3, 10, 12], ans: ["=", 10], trap: ["=", 3], ask: "Only train 3 may pass. Finish the rule.", win: "4(3) − 2 is 10. So train 3 makes it true.", why: "What does 4x − 2 come to when x is 3? That goes on the right." },
    { alt: [
      { trains: [4, 7, 10], gold: [7], lhs: [2, -4], signs: ["=", "<", ">"], nums: [7, 10, 14], ans: ["=", 10], trap: ["=", 7], ask: "Only train 7 may pass. Finish the rule." },
      { trains: [0, 8, 3, 4, 14], lhs: [3, 2], paint: ["<", 14], trap: [0, 8, 3, 4], ask: "Paint EVERY train that makes this true." },
      { trains: [2, 20, 5, 4, 9], lhs: [5, 0], paint: [">", 20], trap: [20], ask: "Paint EVERY train that makes this true." },
    ] },
  ],
}));
