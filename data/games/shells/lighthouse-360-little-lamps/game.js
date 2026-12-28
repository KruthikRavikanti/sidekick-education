// Lighthouse: 360 Little Lamps. Skill 4.MD.C.5-3. One degree is 1/360 of a circle.
// The known slip: a degree is a length, or a circle has 100.
Sidekick.game(Sidekick.shell({
  shell: "lighthouse",
  title: "Lighthouse: 360 Little Lamps",
  emoji: "🌟",
  premise: "A ring of little lamps, one for each degree. Drag the flame and light them up!",
  outro: "A full circle is 360 degrees. One degree is one tiny part.",
  hint: "Each lamp is one degree. A full circle has 360 of them.",
  tag: "degree_is_length_or_100",
  rounds: [
    { kind: "lamps", n: 360, trap: 100, ask: "The merry-go-round is dark! Light it all the way around." },
    { kind: "lamps", n: 1, trap: 100, ask: "One small fish wants a night light. Light just 1 degree!" },
    { kind: "lamps", n: 360, trap: 100, big: true, ask: "A giant ring! Light a full circle.", win: "Still 360! A big circle and a small one both have 360 degrees." },
    { kind: "lamps", n: 180, trap: 50, fog: true, ask: "Fog! Turn half of a full circle.", win: "Half of 360 is 180. The fog lifts!", why: "Half of a full circle is half of 360, not half of 100." },
    { alt: [{ kind: "lamps", n: 360, trap: 100, fog: true, ask: "Fog! Turn one full circle." }, { kind: "lamps", n: 360, trap: 100, fog: true, big: true, ask: "Thick fog! Turn a full circle." }, { kind: "lamps", n: 90, trap: 25, fog: true, ask: "Fog! Turn a quarter of a full circle." }] }
  ],
}));
