// Noodle Bar: Side by Side. Skill 1.OA.A.1-3. Compare stories within 20: how many more, how many fewer.
// The known slip: the child adds because the story says "more".
Sidekick.game(Sidekick.shell({
  shell: "noodlebar",
  title: "Noodle Bar: Side by Side",
  emoji: "🍜",
  premise: "Chef Octo makes noodles as long as the numbers in a story. Lay them the way the story goes!",
  outro: "To see how many more, put them side by side.",
  hint: "Who has a lot? Who has a little? What does the story want to know?",
  tag: "wrong_math_for_the_story",
  place: "bar",
  rounds: [
    { kind: "mat", a: 11, b: 7, lay: "side", who: ["🦊", "🐻"], top: "🍤", trap: 18, ask: "Fox has 11 shrimp. Bear has 7. How many more does Fox have?", why: "7 and 18 more is 25. Fox only has 11!" },
    { kind: "mat", a: 11, b: 7, lay: "end", flagB: "7 more", who: ["🦊", "🐻"], top: "🍤", trap: 4, ask: "Fox has 11 shrimp. Bear has 7 more. How many does Bear have?", why: "Bear has more than Fox. 4 is not more than 11!" },
    { kind: "mat", a: 6, b: 13, lay: "side", who: ["🐸", "🐼"], top: "🥚", trap: 19, ask: "Frog has 6 eggs. Panda has 13. How many fewer does Frog have?", why: "6 and 19 more is 25. Panda only has 13!" },
    { kind: "mat", a: 6, b: 13, lay: "end", flagB: "13 more", who: ["🐸", ""], top: "🥚", trap: 7, ask: "Frog has 6 eggs. Chef Octo cooks 13 more for Frog. How many now?", why: "Frog had 6 and got a lot more. 7 is too few!" },
    { alt: [
      { kind: "mat", a: 14, b: 5, lay: "side", who: ["🐷", "🦆"], top: "🌽", trap: 19, ask: "Pig has 14 corns. Duck wants 14 too, but has 5. How many more?", why: "5 and 19 more is 24. Pig only has 14!" },
      { kind: "mat", a: 12, b: 4, lay: "side", who: ["🐰", "🦉"], top: "🍄", trap: 16, ask: "Bunny has 12 mushrooms. Owl has 4. How many fewer does Owl have?", why: "4 and 16 more is 20. Bunny only has 12!" },
      { kind: "mat", a: 12, b: 4, lay: "end", flagB: "4 more", who: ["🐻", "🐧"], top: "🥟", trap: 8, ask: "Bear has 12 rolls. Penguin has 4 more. How many does Penguin have?", why: "Penguin has more than Bear. 8 is not more than 12!" }
    ] }
  ],
  spares: [
    { kind: "mat", a: 5, b: 15, lay: "side", who: ["🐻", "🐧"], top: "🥟", trap: 20, ask: "Bear has 5 rolls. Penguin has 15. How many more does Penguin have?", why: "5 and 20 more is 25. Penguin only has 15!" },
    { kind: "mat", a: 12, b: 7, lay: "side", who: ["🦆", "🐷"], top: "🥚", trap: 19, ask: "Duck has 12 eggs. Pig has 7. How many more does Duck have?", why: "7 and 19 more is 26. Duck only has 12!" },
    { kind: "mat", a: 3, b: 16, lay: "side", who: ["🦉", "🦊"], top: "🍤", trap: 19, ask: "Owl has 3 shrimp. Fox has 16. How many fewer does Owl have?", why: "3 and 19 more is 22. Fox only has 16!" },
    { kind: "mat", a: 9, b: 3, lay: "end", flagB: "3 more", who: ["🐻", "🦊"], top: "🍥", trap: 6, ask: "Bear has 9 fish cakes. Fox has 3 more. How many does Fox have?", why: "Fox has more than Bear. 6 is not more than 9!" },
    { kind: "mat", a: 4, b: 13, lay: "end", flagB: "13 more", who: ["🐷", ""], top: "🥟", trap: 9, ask: "Pig has 4 dumplings. Chef Octo cooks 13 more for Pig. How many now?", why: "Pig had 4 and got 13 more. 9 is too few!" }
  ],
}));
