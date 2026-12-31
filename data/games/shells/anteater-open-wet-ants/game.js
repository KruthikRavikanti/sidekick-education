// Anteater Open: Wet Ants. Skill 4.NF.C.7-1. Read both decimals in hundredths.
// The known slip: the shorter decimal is the greater one, so 0.45 seems closer than 0.3.
Sidekick.game(Sidekick.shell({
  shell: "anteateropen",
  court: "night",
  title: "Anteater Open: Wet Ants",
  emoji: "☂️",
  premise: "Slurp! A long wet tongue is on its way. Open an umbrella for every ant it will reach.",
  outro: "Read decimals in hundredths. Then 0.3 is 30 and 0.45 is 45.",
  hint: "Say them in hundredths. 0.3 is 30 hundredths.",
  tag: "shorter_is_bigger",
  rounds: [
    { hide: "0.3", ants: ["0.2", "0.45", "0.6"] },
    { hide: "0.62", ants: ["0.7", "0.5", "0.38", "0.81"] },
    { shower: ["0.4", "0.56"], dry: ["0.7"] },
    { podium: ["0.5", "0.36", "0.71"], hint: "Say all three in hundredths. 0.5 is 50." },
    { alt: [
      { hide: "0.4", ants: ["0.48", "0.3", "0.07", "0.8", "0.39"] },
      { hide: "0.55", ants: ["0.6", "0.5", "0.54", "0.08", "0.9"] },
      { hide: "0.7", ants: ["0.75", "0.6", "0.18", "0.9", "0.69"] }
    ] }
  ],
  spares: [
    { hide: "0.6", ants: ["0.5", "0.66", "0.8"] },
    { hide: "0.5", ants: ["0.52", "0.4", "0.09", "0.9"] },
    { podium: ["0.84", "0.6", "0.75"], hint: "Say all three in hundredths. 0.6 is 60." },
    { hide: "0.2", ants: ["0.1", "0.25", "0.5"] },
    { shower: ["0.2", "0.35"], dry: ["0.5"] },
    { shower: ["0.5", "0.68"], dry: ["0.8"] },
    { hide: "0.35", ants: ["0.4", "0.3", "0.26", "0.72"] },
    { hide: "0.8", ants: ["0.83", "0.7", "0.05", "0.9"] }
  ],
}));
