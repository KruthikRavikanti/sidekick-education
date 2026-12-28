// Mile Markers: Count by Tens. Skill 2.NBT.A.2-2.
// Skip-counting by 10s across a hundred, played on the dispatcher shell with plain numbers instead of clock times.
// Losing the count at the hundred (stopping one ten short) is the slip this catches.
Sidekick.game(Sidekick.shell({
  shell: "dispatcher",
  kind: "number",
  room: "night",
  step: 10,
  words: { from: "Starts at mile", by: "Goes", to: "Stops at mile", unit: "miles" },
  title: "Mile Markers: Count by Tens",
  emoji: "🚂",
  premise: "The night train is wound up. There is a post every 10 miles. Where will it stop?",
  outro: "Counting by tens keeps going past a hundred: 380, 390, 400, 410.",
  hint: "Each rail is 10 miles. Count on by tens, and keep going past the hundred.",
  tag: "loses_pattern_at_hundred",
  rounds: [
    { start: 160, jump: 30 },
    { start: 380, jump: 40 },
    { find: "start", end: 520, jump: 50 },
    { start: 770, jump: 60 },
    { alt: [{ start: 270, jump: 50 }, { find: "start", end: 630, jump: 40 }, { start: 580, jump: 70 }, { find: "start", end: 410, jump: 30 }] },
  ],
}));
