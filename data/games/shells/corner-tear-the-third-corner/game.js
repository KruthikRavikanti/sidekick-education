// Corner Tear: The Third Corner. Skill 8.G.A.5-1.
// The triangle angle sum by tearing corners: a four-picture lesson (three colored corners, torn off, put point to point, a straight line), then the child tears the two known corners off a triangle and dials the opening that is left.
// The known slip: adding the two known corners and stopping there, or expecting a bigger triangle to have a bigger sum
Sidekick.game(Sidekick.shell({
  shell: "corners",
  title: "Corner Tear: The Third Corner",
  emoji: "📐",
  premise: "Tear the corners off a paper triangle and something surprising happens. Watch!",
  outro: "The three corners of any triangle make a straight line: 180 degrees.",
  hint: "Add the two corners you know. How much is left to 180?",
  tag: "stops_at_the_sum_of_two",
  rounds: [
    { two: [60, 70], trap: 130 },
    { two: [40, 60], trap: 100 },
    { two: [50, 50], big: true, trap: 100 },
    { two: [30, 45], small: true, trap: 75 },
    { alt: [{ two: [35, 65], trap: 100 }, { two: [80, 45], trap: 125 }, { two: [25, 75], big: true, trap: 100 }, { two: [55, 40], small: true, trap: 95 }, { two: [20, 30], trap: 50 }] }
  ],
}));
