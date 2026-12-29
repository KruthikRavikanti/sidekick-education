// Snake Salon: Fair Combs. Skill 1.MD.A.2-3. Use same-size units only. The known slip: long and short units mixed in one row.
Sidekick.game(Sidekick.shell({
  shell: "snakesalon",
  title: "Snake Salon: Fair Combs",
  emoji: "🪮",
  premise: "Big combs, small combs, what a mess! Measure each snake with combs of one size.",
  outro: "A fair measure uses units that are all the same size.",
  hint: "Pick one size. Lay those combs end to end, from tail to nose.",
  tag: "mixes_unit_sizes",
  wall: "#f6dfa6",
  rounds: [
    { comb: 48 },
    { comb: 64, start: "bssbss" },
    { comb: 72, hint: "Try the big combs. Do they end right at the nose?" },
    { comb: 48, same: "bbbb", rival: 64, teach: 1, hint: "The first snake got big combs. Use big combs again." },
    { alt: [{ comb: 56 }, { comb: 80, start: "bbbssss" }, { comb: 64, same: "ssssss", rival: 48 }] }
  ],
}));
