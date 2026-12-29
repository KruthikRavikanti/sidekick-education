// Airlock: Unpack the Pods. Skill 8.EE.C.7-3. Distribute to every part, combine, then solve.
// The known slip: 3(x − 2) turned into 3x − 2. Then x comes out as 3, and the two sides do not agree.
Sidekick.game(Sidekick.shell({
  shell: "airlock",
  title: "Airlock: Unpack the Pods",
  emoji: "📦",
  view: "green",
  premise: "Cargo is stuck in sealed pods. Unpack every pod the right way, then get x alone.",
  outro: "The number in front goes to every part in the brackets. Then do the same to both sides.",
  hint: "Hand the number to every part inside. Then clear the smaller pile of x.",
  tag: "distributes_to_one_term",
  rounds: [
    { solve: "2(x + 3) = 14", do: ["− 6", "÷ 2"], slipDo: ["− 3", "÷ 2"], cards: ["− 6", "÷ 2", "− 3", "+ 6", "× 2"], hint: "Two pods, each with x and 3. So 2 x and 6 in all." },
    { solve: "3(x − 2) + 4 = 2x + 5", do: ["− 2x", "+ 2"], slipDo: ["− 2x", "− 2"], cards: ["+ 2", "− 2x", "− 2", "÷ 3", "− 5"], hint: "3 times x and 3 times −2. Then −6 and +4 join." },
    { solve: "2(3x + 1) = 4x − 6", do: ["− 4x", "− 2", "÷ 2"], slipDo: ["− 4x", "− 1", "÷ 2"], cards: ["÷ 2", "− 1", "− 4x", "− 2", "+ 6"], hint: "Vent the smaller pile of x from both sides first." },
    { solve: "5 − 2(x + 1) = 9", do: ["− 3", "÷ −2"], slipDo: ["− 6", "÷ −2"], cards: ["− 6", "÷ −2", "+ 3", "− 3", "÷ 2"], hint: "The minus belongs to the 2. Hand out −2 to both parts.", why: "The −2 multiplies x and the 1 as well. The 1 turns into −2." },
    { alt: [
      { solve: "4(x − 1) = 2x + 6", do: ["− 2x", "+ 4", "÷ 2"], slipDo: ["− 2x", "+ 1", "÷ 2"], cards: ["+ 1", "− 2x", "÷ 2", "+ 4", "− 4"] },
      { solve: "3(x + 2) + x = 18", do: ["− 6", "÷ 4"], slipDo: ["− 2", "÷ 4"], cards: ["÷ 3", "− 2", "÷ 4", "− 6", "+ 6"] },
      { solve: "5(x + 1) = 3x + 11", do: ["− 3x", "− 5", "÷ 2"], slipDo: ["− 3x", "− 1", "÷ 2"], cards: ["− 5", "÷ 2", "+ 5", "− 1", "− 3x"] }
    ] }
  ],
}));
