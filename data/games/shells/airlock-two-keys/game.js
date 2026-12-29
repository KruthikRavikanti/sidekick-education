// Airlock: Two Keys. Skill 7.EE.B.4-2. The equation and the arithmetic do the same moves.
// The known slip: the arithmetic is right, but there is no equation. Then only one key turns.
Sidekick.game(Sidekick.shell({
  shell: "airlock",
  title: "Airlock: Two Keys",
  emoji: "🗝️",
  view: "red",
  premise: "This hatch has two locks. One wants an equation, one wants plain numbers. Turn both.",
  outro: "Solving the equation is undoing the story, one move at a time, last thing first.",
  hint: "Which number happens once? Which one happens again and again?",
  tag: "arithmetic_only",
  rounds: [
    { story: "Joining costs 20. Each walk costs 5. You paid 60. How many walks?", eq: "20 + 5w = 60", what: "walks", hint: "You pay 20 once. You pay 5 for every walk." },
    { story: "3 equal pods and 4 loose bolts weigh 19 kg. How heavy is a pod?", eq: "3p + 4 = 19", what: "kg", hint: "Take the 4 loose ones off first." },
    { story: "You buy 4 tanks. A coupon takes 7 off. You pay 21. What is one tank?", eq: "4t − 7 = 21", what: "credits", hint: "The coupon came last. Put the 7 back first.", why: "The numbers are right. Now write it: 4 tanks, take away 7, is 21." },
    { story: "Double my number. Take away 7. You get 15. What is my number?", eq: "2n − 7 = 15", what: "", hint: "Undo the last thing first: the take away 7." },
    { alt: [
      { story: "Docking costs 12. Each hour costs 3. The bill is 39. How many hours?", eq: "12 + 3h = 39", what: "hours" },
      { story: "6 equal crates and 8 kg of tools weigh 50 kg. How heavy is a crate?", eq: "6c + 8 = 50", what: "kg" },
      { story: "You sell 5 maps and pay a fee of 10. You keep 45. What is one map?", eq: "5m − 10 = 45", what: "credits" }
    ] }
  ],
}));
