// Noodle Bar: Flo Slurps It Up. Skill 2.OA.A.1-1. One-step stories to 100 with the unknown in every place.
// The known slip: the child adds whenever the story says "more", or whenever there are two numbers.
Sidekick.game(Sidekick.shell({
  shell: "noodlebar",
  title: "Noodle Bar: Flo Slurps It Up",
  emoji: "🍜",
  premise: "Flo the flamingo slurps noodles from below. Hang them the way the story goes, and feed her the answer!",
  outro: "Know both parts? Clip them together. Know the whole and a part? Hang them side by side.",
  hint: "Which number is the biggest in the story? Is it one you know, or the one you look for?",
  tag: "wrong_math_for_the_story",
  place: "loft",
  rounds: [
    { kind: "flo", a: 45, b: 27, lay: "side", who: ["🦊"], trap: 72, ask: "45 shrimp! Flo ate some. Now there are 27. How many did Flo eat?", why: "Flo ate 72? The bar only had 45!" },
    { kind: "flo", a: 45, b: 27, lay: "end", who: ["🐻"], trap: 18, ask: "Flo ate 45 shrimp. Now there are 27. How many were there at first?", why: "Flo ate 45 of them. So there were more than 18!" },
    { kind: "flo", a: 38, b: 15, lay: "side", who: ["🐼"], trap: 53, ask: "Fox has 38 eggs, 15 more than Bear. How many does Bear have?", why: "Fox has more than Bear. So Bear cannot have 53!" },
    { kind: "flo", a: 38, b: 15, lay: "end", who: ["🐸"], trap: 23, ask: "Fox has 38 eggs. Bear has 15 more. How many does Bear have?", why: "Bear has more than Fox. 23 is not more than 38!" },
    { alt: [
      { kind: "flo", a: 26, b: 63, lay: "side", who: ["🐷"], trap: 89, ask: "There were 26 corns. More came. Now there are 63. How many came?", why: "89 came? Now there are only 63!" },
      { kind: "flo", a: 71, b: 19, lay: "side", who: ["🐰"], trap: 90, ask: "Panda has 71 beans, 19 more than Frog. How many does Frog have?", why: "Panda has more than Frog. So Frog cannot have 90!" },
      { kind: "flo", a: 34, b: 28, lay: "end", who: ["🐷"], trap: 6, ask: "Flo ate 34 beans. Now there are 28. How many were there at first?", why: "Flo ate 34 of them. So there were more than 6!" }
    ] }
  ],
  spares: [
    { kind: "flo", a: 64, b: 29, lay: "side", who: ["🦆"], trap: 93, ask: "64 rolls! Flo ate some. Now there are 29. How many did Flo eat?", why: "Flo ate 93? There were only 64!" },
    { kind: "flo", a: 56, b: 31, lay: "side", who: ["🦉"], trap: 87, ask: "56 eggs! Flo ate some. Now there are 31. How many did Flo eat?", why: "Flo ate 87? The bar only had 56!" },
    { kind: "flo", a: 57, b: 28, lay: "side", who: ["🐧"], trap: 85, ask: "Pig has 57 shrimp, 28 more than Duck. How many does Duck have?", why: "Pig has more than Duck. So Duck cannot have 85!" },
    { kind: "flo", a: 34, b: 47, lay: "end", who: ["🐭"], trap: 13, ask: "Flo ate 34 eggs. Now there are 47. How many were there at first?", why: "47 are still there. So there were more than 13!" },
    { kind: "flo", a: 46, b: 14, lay: "end", who: ["🐢"], trap: 32, ask: "Owl has 46 corns. Pig has 14 more. How many does Pig have?", why: "Pig has more than Owl. 32 is not more than 46!" }
  ],
}));
