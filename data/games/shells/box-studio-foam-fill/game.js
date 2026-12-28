// Box Studio: Foam Fill. Skill 6.G.A.2-2. Volume is length times width times height, with fractions too.
// The known slip: multiplying the whole numbers and tacking the fractions on.
Sidekick.game(Sidekick.shell({
  shell: "boxstudio",
  title: "Box Studio: Foam Fill",
  emoji: "🫧",
  premise: "Fragile cargo needs foam. Pump in exactly enough to fill the box to the brim.",
  outro: "Volume is length × width × height, and that works with fractions too.",
  hint: "Find the floor first: length × width. Then multiply by the height.",
  tag: "tacks_fractions_on",
  bench: "foam",
  rounds: [
    { box: [2.5, 4, 0.5], trap: 4.25, cap: 12, ask: "A flat box for one giant pizza: 2½ × 4 × ½. How much foam fills it?", hint: "The floor is 10 squares. The box is only ½ tall, so take half." },
    { box: [1.5, 2, 2], trap: 4.5, cap: 10, ask: "A box for a grumpy cactus: 1½ × 2 × 2. How much foam fills it?" },
    { box: [0.75, 2, 6], trap: 12.75, cap: 14, ask: "A box for one very long umbrella: ¾ × 2 × 6. How much foam fills it?", hint: "¾ × 2 is 1½. Now stack that 6 high." },
    { box: [1.5, 1.5, 2], trap: 2.25, cap: 10, ask: "A box for a smelly cheese: 1½ × 1½ × 2. How much foam fills it?", hint: "1½ × 1½ is 2¼. Look at the floor: 1 whole, 2 halves and a quarter." },
    { alt: [ { box: [2.5, 3, 0.5], trap: 6.25, cap: 12, ask: "A box for two skateboards: 2½ × 3 × ½. How much foam fills it?" }, { box: [2.5, 1.5, 2], trap: 4.25, cap: 12, ask: "A box for a loud drum: 2½ × 1½ × 2. How much foam fills it?" }, { box: [3.5, 2, 0.5], trap: 6.25, cap: 12, ask: "A box for forty flat socks: 3½ × 2 × ½. How much foam fills it?" } ] }
  ],
}));
