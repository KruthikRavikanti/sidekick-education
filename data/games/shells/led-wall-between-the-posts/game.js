// LED Wall: Between the Posts. Skill 8.NS.A.2-1. Find the square just under and the square just over.
// The known slip: √50 is about 25.
Sidekick.game(Sidekick.shell({
  shell: "ledwall",
  title: "LED Wall: Between the Posts",
  emoji: "📏",
  premise: "A square wall rolls out from 0 and stops who knows where. Catch its edge between two posts.",
  outro: "To place a root, find the perfect squares on both sides of the number.",
  hint: "Which square is just under the number? Which one is just over?",
  tag: "root_is_half",
  rounds: [
    { area: 8, trap: 4, max: 7, ask: "A tiny wall of 8 panels rolls out from 0. Where will the edge stop?" },
    { area: 20, trap: 10, ask: "20 panels for the school band. Where will the edge stop?" },
    { area: 50, trap: 10, ask: "50 panels, but 50 is no perfect square. Where will the edge stop?", why: "10 × 10 is 100. That is twice as many as you have." },
    { area: 14, trap: 7, max: 9, ask: "14 panels for the drummer. Where will the edge stop?" },
    { alt: [{ area: 22, trap: 11, max: 13, ask: "22 panels for the last song. Where will the edge stop?" }, { area: 60, trap: 6, ask: "60 panels for the last song. Where will the edge stop?" }, { area: 40, trap: 10, ask: "40 panels for the last song. Where will the edge stop?" }] },
  ],
}));
