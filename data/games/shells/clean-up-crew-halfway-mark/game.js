// Clean-Up Crew: Halfway Mark. Skill 4.NF.A.2-2.
// The same content as the template game "Halfway Mark", played through the recycle shell.
// Comparing fractions with one half as the landmark. Having no feel for a fraction's size is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "recycle",
  peek: "pie",
  title: "Clean-Up Crew: Halfway Mark",
  emoji: "♻️",
  premise: "The park is covered in litter. Sort each batch by whether it is less or more than one half, and bring the park back.",
  outro: "Compare the top number with half of the bottom number to see which side of one half a fraction is on.",
  hint: "Half of the bottom number is the halfway point. Is the top number more or less than that?",
  tag: "no_sense_of_fraction_size",
  rounds: [
    { say: "Half of 8 is 4, so 3 out of 8 is less than half. Not sure about a piece? Drop it in the Look closer box to see it on a circle.", bins: ["Less than {1/2}", "More than {1/2}"], items: [["{3/8}", 0], ["{4/7}", 1], ["{2/5}", 0], ["{5/8}", 1], ["{1/3}", 0], ["{3/4}", 1]], trap: ["{4/7}", 0], why: "Half of 7 is 3 and a half. Four is more than that.", win: "All sorted! You used one half as a landmark." },
    { say: "Halve the bottom number first. Then see if the top number is smaller or bigger than that.", bins: ["Less than {1/2}", "More than {1/2}"], items: [["{5/9}", 1], ["{2/6}", 0], ["{7/12}", 1], ["{4/10}", 0], ["{2/3}", 1], ["{3/7}", 0]], trap: ["{5/9}", 0], why: "Half of 9 is 4 and a half. Five is more than that.", win: "All sorted around one half." },
    { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{4/9}", 0], ["{6/10}", 1], ["{3/8}", 0], ["{7/9}", 1], ["{5/11}", 0], ["{4/6}", 1]], trap: ["{5/11}", 1], why: "Half of 11 is 5 and a half. Five is less than that.", win: "All sorted! Five elevenths is just under one half." },
    { alt: [
      { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{5/12}", 0], ["{6/11}", 1], ["{3/10}", 0], ["{5/8}", 1], ["{4/9}", 0], ["{7/10}", 1]], trap: ["{6/11}", 0] },
      { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{7/13}", 1], ["{2/7}", 0], ["{5/6}", 1], ["{4/11}", 0], ["{6/13}", 0], ["{5/7}", 1]], trap: ["{7/13}", 0] } ] },
  ],
}));
