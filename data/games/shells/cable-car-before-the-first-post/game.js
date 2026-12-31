// Cable Car: Before the First Post. Skill 4.NF.C.6-2. Place decimals on a number line.
// The mistake: putting 0.5 between 5 and 6.
Sidekick.game(Sidekick.shell({
  shell: "cablecar",
  sky: "night",
  title: "Cable Car: Before the First Post",
  emoji: "🚏",
  premise: "The snow is folded up between the numbers. Pull a space open and look what is inside!",
  outro: "0.5 is less than 1. The number before the point tells you where to start.",
  hint: "Read the number before the point first. Open the space after it.",
  tag: "point_five_after_five",
  rounds: [
    { decimal: 0.5, hint: "The number before the point is 0. So it is not even 1 yet." },
    { decimal: 0.7, ask: "The fox lives at {7/10}. Put the bus stop there!", who: "🦊", name: "The fox", hint: "Seven tenths is 0.7. Is that more or less than 1?" },
    { decimal: 1.5, hint: "The number before the point is 1. Start after 1." },
    { decimal: 0.25, hint: "It is less than 1. Go 2 tenths and half of the next." },
    { alt: [{ decimal: 0.8 }, { decimal: 0.4 }, { decimal: 2.7 }] }
  ],
  spares: [
    { decimal: 0.3, hint: "The number before the point is 0. So it is not even 1 yet." },
    { decimal: 1.6, hint: "The number before the point is 1. Start after 1." },
    { decimal: 0.9, hint: "The number before the point is 0. It is almost 1." },
    { decimal: 0.75, hint: "It is less than 1. Go 7 tenths and half of the next." },
    { decimal: 0.35, hint: "It is less than 1. Go 3 tenths and half of the next." }
  ],
}));
