// Puppy Hotel: The Stretch Limo. Skill 1.OA.A.1-2. Stories within 20 with the change or the start unknown, told in pictures only.
// The known slip: the child adds the two numbers in the story.
Sidekick.game(Sidekick.shell({
  shell: "puppyhotel",
  title: "Puppy Hotel: The Stretch Limo",
  emoji: "🐶",
  premise: "A long pink limo drives pups to the hotel. How many were in it? Stretch it until they all fit!",
  outro: "Think: who rode in the limo, and who did not?",
  hint: "Look at all three pictures. Which pups never sat in the limo?",
  tag: "wrong_math_for_the_story",
  place: "lobby",
  rounds: [
    { kind: "limo", story: "came", lobby: 12, other: 5, trap: 17 },
    { kind: "limo", story: "first", lobby: 12, other: 5, trap: 7 },
    { kind: "limo", story: "left", lobby: 14, other: 6, trap: 20 },
    { kind: "limo", story: "first", lobby: 9, other: 4, trap: 5 },
    { alt: [
      { kind: "limo", story: "first", lobby: 11, other: 5, trap: 6 },
      { kind: "limo", story: "came", lobby: 14, other: 8, trap: 22 },
      { kind: "limo", story: "left", lobby: 15, other: 9, trap: 24 }
    ] }
  ],
  spares: [
    { kind: "limo", story: "came", lobby: 12, other: 3, trap: 15 },
    { kind: "limo", story: "left", lobby: 13, other: 3, trap: 16 },
    { kind: "limo", story: "first", lobby: 11, other: 3, trap: 8 },
    { kind: "limo", story: "first", lobby: 10, other: 6, trap: 4 }
  ],
}));
