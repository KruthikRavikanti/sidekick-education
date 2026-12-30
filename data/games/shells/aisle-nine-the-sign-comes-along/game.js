// Aisle Nine: The Sign Comes Along. Skill 7.EE.A.1-1. Combine like terms, also with halves.
// The slip: the terms are sorted, but every sign stays on its old place, so a slide back turns into a slide ahead.
Sidekick.game(Sidekick.shell({
  shell: "aislenine",
  title: "Aisle Nine: The Sign Comes Along",
  emoji: "🧦",
  premise: "Two clerks, clean socks, a fresh waxed floor. Give Otis one short way to where Bev ends up.",
  outro: "Sort the moves by kind, and let every sign travel with its move. Then the short way fits every floor.",
  hint: "Read each sign together with the move after it. Slides first, then steps.",
  tag: "sign_stays_in_its_place",
  rounds: [
    { route: "4x + 3 − x + 2", x: [2, 4] },
    { route: "2x + 6 − 4x + 1", x: [1, 3], ask: "Bev zigzags all over the aisle. Where does she end up? Send Otis there." },
    { route: "3/2x + 4 − 1/2x + 3", x: [2, 4], ask: "Half slides count too. Give Otis one short way to the same spot.", hint: "Three halves take away one half. How many slides is that?" },
    { route: "3 − 2x + 5x − 4", x: [2, 3], ask: "Steps and slides are mixed up. What is the short way for Otis?" },
    { alt: [
      { route: "4x + 2 − 2x − 6", x: [3, 5] },
      { route: "5/2x + 1 − 7/2x + 4", x: [2, 4] },
      { route: "7 − 3x + x − 5", x: [2, 4] },
      { route: "5 − 4x + 3 + x", x: [1, 3] }] }
  ],
  spares: [
    { route: "3x + 1 − 2x + 5", x: [2, 4] },
    { route: "4x + 7 − 2x + 1", x: [2, 3] },
    { route: "1/2x + 8 − 3/2x − 2", x: [2, 4], ask: "Half slides count too. Give Otis one short way to the same spot." }
  ],
}));
