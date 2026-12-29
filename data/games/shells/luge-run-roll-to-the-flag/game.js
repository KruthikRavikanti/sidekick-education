// Luge Run: Roll to the Flag. Skill 5.NBT.A.4-1. Round decimals to any place.
// The known slip: rounds to another place, so 3.478 to the nearest hundredth becomes 3.5.
Sidekick.game(Sidekick.shell({
  shell: "luge",
  title: "Luge Run: Roll to the Flag",
  emoji: "🛷",
  premise: "Zoom until the flags are the right distance apart. Then push the sled down to the closest one!",
  outro: "First find the place. Then find the closest flag.",
  hints: ["Read the word: whole, tenth or hundredth. Zoom until the flags fit it.", "The sled rolls down to the closest flag. Halfway goes up."],
  tag: "rounds_to_wrong_place",
  rounds: [
    { kind: "round", n: "3.478", to: "hundredth", trap: "3.5" },
    { kind: "round", n: "12.65", to: "tenth", trap: "13" },
    { kind: "round", n: "9.47", to: "whole", trap: "9.5" },
    { kind: "round", n: "0.962", to: "tenth", trap: "0.96" },
    { alt: [{ kind: "round", n: "2.651", to: "hundredth", trap: "2.7" }, { kind: "round", n: "6.548", to: "tenth", trap: "6.55" }, { kind: "round", n: "4.083", to: "hundredth", trap: "4.1" }] }
  ],
}));
