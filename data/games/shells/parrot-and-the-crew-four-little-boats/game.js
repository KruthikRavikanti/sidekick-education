// Parrot and the Crew: Four Little Boats. Skill 3.OA.B.6-2. One family of three numbers makes four facts.
// The known slip: the biggest number in the wrong seat, 6 ÷ 42 = 7. That boat tips over.
Sidekick.game(Sidekick.shell({
  shell: "piratecrew",
  title: "Parrot and the Crew: Four Little Boats",
  emoji: "🚣",
  premise: "Three number pirates, four rowboats. Seat them so every boat floats level!",
  outro: "The biggest number is last in ×. It is first in ÷.",
  hint: "Where does the biggest number sit? Last in ×. First in ÷.",
  tag: "fact_family_wrong_total",
  sea: "lagoon",
  rounds: [
    { family: [3, 4], given: 2 },
    { family: [5, 9], given: 1 },
    { family: [6, 7], given: 0 },
    { family: [8, 8], given: 0, hint: "Two of the pirates are twins. 8 and 8. So there are only two boats." },
    { alt: [{ family: [7, 9] }, { family: [6, 8] }, { family: [4, 7] }] }
  ],
}));
