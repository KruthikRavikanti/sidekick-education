// Shadow Sculptor: The Hidden Cubes. Skill 5.MD.C.3-2. Volume is every cube of a solid, also the ones you cannot see.
// The known slip: counting only the cubes that show.
Sidekick.game(Sidekick.shell({
  shell: "shadowsculpt",
  title: "Shadow Sculptor: The Hidden Cubes",
  emoji: "🔦",
  premise: "Mole only sees shadows. Build statues for him out of real cubes, then switch on the lamps!",
  outro: "Hidden cubes count too. Volume is all of them.",
  hint: "Spin it. Lift the layers. Then count every cube.",
  tag: "counts_only_visible_cubes",
  rounds: [
    { shadow: ["210", "100", "000"], trap: ["210", "110", "000"], hint: "Put the tall tower in the back corner first." },
    { pack: ["122", "111", "000"], box: [2, 2, 2], trap: [3, 2, 1], hint: "Lift the layers. Count them one by one." },
    { shadow: ["300", "210", "100"], trap: ["310", "210", "100"], hint: "Each screen shows the tallest cube in every line." },
    { pack: ["133", "122", "000"], box: [3, 2, 2], trap: [3, 3, 1], hint: "Spin it round. Some cubes hide at the back." },
    { alt: [
      { pack: ["332", "222", "110"], box: [4, 2, 2], trap: [3, 2, 2] },
      { pack: ["333", "222", "111"], box: [3, 3, 2], trap: [3, 2, 2] },
      { shadow: ["320", "100", "000"], trap: ["320", "110", "000"] }
    ] }
  ],
}));
