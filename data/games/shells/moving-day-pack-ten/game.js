// Moving Day: Pack Ten. Skill 1.NBT.C.4-3.
// Making a new ten when there are ten or more ones, played by packing loose toys into a box on a moving truck.
// Writing the two numbers side by side (3 boxes and 14 loose is "314") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "movers",
  title: "Moving Day: Pack Ten",
  emoji: "📦",
  premise: "It is moving day and the toys were packed in a hurry. Some trucks have a whole pile of loose toys. How many toys are on each truck?",
  outro: "Ten ones make one more ten. Pack the ten first, then count the tens and the ones that are left.",
  hint: "Are there ten or more loose toys? Pack ten of them into a box. Then count the boxes by tens.",
  tag: "writes_both_numbers",
  rounds: [
    { count: [3, 14] },
    { count: [2, 17] },
    { count: [4, 11], hint: "Eleven loose toys is one full box and one more toy." },
    { count: [6, 15] },
    { alt: [{ count: [5, 13] }, { count: [7, 12] }, { count: [3, 18] }, { count: [4, 16] }, { count: [6, 14] }] },
  ],
}));
