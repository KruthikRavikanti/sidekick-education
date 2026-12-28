// LED Wall: Hang the Lights. Skill 8.NS.A.2-2. Square your spot: the closer to the number, the better the place.
// The known slip: placing √5 at 2.5 or at 5, and ordering roots by the number inside.
Sidekick.game(Sidekick.shell({
  shell: "ledwall",
  title: "LED Wall: Hang the Lights",
  emoji: "💡",
  premise: "Every light has a strange number: √5, π, √10. Hang each one over its exact spot before the show.",
  outro: "Roots and π have a place on the number line, just like every other number.",
  hint: "Pick a spot and square it. Is it too big or too small?",
  tag: "root_placed_at_half",
  rounds: [
    { hang: ["√5"], trap: [2.5], ask: "The spotlight √5 is loose. Hang it over its spot." },
    { hang: ["√2", "√8"], trap: [1, 4], ask: "Two lights for the dancers: √2 and √8. Hang them.", win: "√2 is about 1.41. √8 is about 2.83, twice as far." },
    { hang: ["√10", "π"], trap: [5, 3.1], ask: "π is in the house, and so is √10. Hang both lights.", win: "π is about 3.14 and √10 is about 3.16. They nearly touch!" },
    { hang: ["√10", "3", "π"], from: 2.5, to: 3.5, trap: [3, 3.2, 3.1], ask: "Close-up! Hang √10, 3 and π in the right order.", win: "3, then π at about 3.14, then √10 at about 3.16.", why: "3 × 3 is only 9. So √10 is more than 3, even more than π." },
    { alt: [{ hang: ["√7", "√3"], trap: [3.5, 1.5], ask: "Last song: √7 and √3. Hang both lights." }, { hang: ["√6", "√11"], trap: [3, 5], ask: "Last song: √6 and √11. Hang both lights." }, { hang: ["√3", "π"], trap: [1.5, 3.1], ask: "Last song: √3 and π. Hang both lights." }] },
  ],
}));
