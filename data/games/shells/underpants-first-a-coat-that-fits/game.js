// Underpants First: A Coat That Fits. Skill 5.OA.A.1-1. Use parentheses, brackets and braces.
// The mistake: the brackets go around a part that comes first anyway, so they change nothing.
Sidekick.game(Sidekick.shell({
  shell: "underpants",
  title: "Underpants First: A Coat That Fits",
  emoji: "🧥",
  premise: "The mayor's coat comes out for a doll, or for a tent. Put the red elastic where it makes his size!",
  outro: "Brackets say: this part goes first. They only help around a part that would have to wait.",
  hint: "What would go first anyway? Put the elastic around something that has to wait.",
  tag: "brackets_change_nothing",
  rounds: [
    { band: "2 + 3 x 4 - 1", size: 19 },
    { band: "20 - 2 x 5 + 3", size: 13, tag: "brackets_where_none_are_needed", hint: "First work it out without the elastic. What size is it?" },
    { band: "30 / 3 + 2 x 5", size: 30, hint: "Without the elastic, dividing and times go first. Make the plus go first." },
    { band: "2 x [15 - 4 + 3 x 2]", size: 10, hint: "The big brackets stay. Put the elastic inside them." },
    { alt: [{ band: "5 + 2 x 6 - 3", size: 39 }, { band: "30 - 12 + 6 - 4", size: 8 }, { band: "6 + 4 x 3 - 2", size: 16, tag: "brackets_where_none_are_needed" }] }
  ],
  spares: [
    { band: "36 / 6 + 3 x 2", size: 18 },
    { band: "20 - 8 + 5 - 2", size: 5 },
    { band: "9 + 12 / 3 - 4", size: 9, tag: "brackets_where_none_are_needed", hint: "First work it out without the elastic. What size is it?" },
    { band: "9 - 3 + 2 x 4", size: 32 },
    { band: "2 x [20 - 6 + 4 x 2]", size: 12, hint: "The big brackets stay. Put the elastic inside them." },
    { band: "3 x [14 - 3 + 2 x 4]", size: 9, hint: "The big brackets stay. Put the elastic inside them." }
  ],
}));
