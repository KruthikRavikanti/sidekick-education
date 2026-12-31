// Squeaky Gecko: Who Gets the Sun? Skill 5.NBT.A.3-2. Compare decimals to thousandths, also equal ones (0.3 = 0.300) and ones over 1.
// The known slip: thousandths are tiny, so the shorter decimal is the bigger one (0.4 > 0.478).
Sidekick.game(Sidekick.shell({
  shell: "squeakygecko",
  place: "inside",
  title: "Squeaky Gecko: Who Gets the Sun?",
  emoji: "🌻",
  premise: "Gecko washes each window as much as its number says. Give everybody the room with their kind of light!",
  outro: "Short or long does not matter. Compare tenths first, then hundredths, then thousandths.",
  hint: "Write the numbers equally long with zeros at the end. Then compare them.",
  tag: "thousandths_are_tiny",
  rounds: [
    { kind: "light", nums: ["0.478", "0.4"] },
    { kind: "light", nums: ["0.5", "0.52", "0.508"] },
    { kind: "light", nums: ["0.345", "0.3", "0.300"] },
    { kind: "light", nums: ["1.6", "1.625", "1.58"], done: true, ask: "Hippo sat them down in a hurry. Bat wants the least light. Mend it!" },
    { alt: [
      { kind: "light", nums: ["0.7", "0.69", "0.704"] },
      { kind: "light", nums: ["0.255", "0.2", "0.23"] },
      { kind: "light", nums: ["0.81", "0.8", "0.809"] }
    ] }
  ],
  spares: [
    { kind: "light", nums: ["0.9", "0.92", "0.915"], done: true, ask: "Hippo sat them down in a hurry. Bat wants the least light. Mend it!" },
    { kind: "light", nums: ["0.6", "0.635"] },
    { kind: "light", nums: ["0.219", "0.2"] },
    { kind: "light", nums: ["0.4", "0.405", "0.45"] },
    { kind: "light", nums: ["0.50", "0.5", "0.56"] },
    { kind: "light", nums: ["1.3", "1.275", "1.34"] }
  ]
}));
