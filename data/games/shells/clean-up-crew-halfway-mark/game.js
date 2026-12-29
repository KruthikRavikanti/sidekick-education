// Clean-Up Crew: Halfway Mark. Skill 4.NF.A.2-2.
// Leftovers of a picnic in round dishes: 3/8 means 3 of 8 slices are left. The child feeds them to a bin with a small appetite or to one with a big one.
// Comparing fractions with one half as the landmark. Having no feel for a fraction's size is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "recycle",
  peek: "pie",
  title: "Clean-Up Crew: Halfway Mark",
  emoji: "♻️",
  premise: "The picnic is over and the bins are hungry. One wants less than half, one wants more. Feed them and the park comes back.",
  outro: "Halve the bottom number. A smaller top is less than one half. A bigger top is more.",
  hint: "Half of the bottom number is the halfway point. Is the top number more or less than that?",
  tag: "no_sense_of_fraction_size",
  rounds: [
    { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{3/8}", 0], ["{5/8}", 1], ["{1/3}", 0], ["{3/4}", 1]], trap: ["{5/8}", 0], why: "Half of 8 is 4. Five is more than that.", win: "Yum! 3 of 8 slices is less than half. 5 of 8 is more." },
    { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{4/7}", 1], ["{2/6}", 0], ["{7/12}", 1], ["{4/10}", 0], ["{2/3}", 1]], trap: ["{4/7}", 0], why: "Half of 7 is 3 and a half. Four is more than that.", win: "Yum! Half of 7 is 3 and a half, so 4 of 7 is more." },
    { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{4/9}", 0], ["{6/10}", 1], ["{3/7}", 0], ["{5/9}", 1], ["{5/11}", 0], ["{4/6}", 1]], trap: ["{5/11}", 1], why: "Half of 11 is 5 and a half. Five is less than that.", win: "Yum! Five elevenths is just under one half." },
    { alt: [
      { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{5/12}", 0], ["{6/11}", 1], ["{3/10}", 0], ["{5/8}", 1], ["{4/9}", 0], ["{7/10}", 1]], trap: ["{6/11}", 0] },
      { bins: ["Less than {1/2}", "More than {1/2}"], items: [["{7/13}", 1], ["{2/7}", 0], ["{5/6}", 1], ["{4/11}", 0], ["{6/13}", 0], ["{5/7}", 1]], trap: ["{7/13}", 0] } ] },
  ],
}));
