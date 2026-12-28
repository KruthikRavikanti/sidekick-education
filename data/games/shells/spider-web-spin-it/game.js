// Spider Web: Spin It. Skill 4.G.A.1-1. Points, segments, rays and lines are told apart by their ends.
// The known slip: calling a ray a segment.
Sidekick.game(Sidekick.shell({
  shell: "spiderweb",
  sky: "dawn",
  title: "Spider Web: Spin It",
  emoji: "🕸️",
  premise: "Dot spins silk from drop to drop. Will it stop, or run on forever?",
  outro: "A segment has two ends. A ray has one. A line has none.",
  hint: "Count the ends that stop. Two is a segment, one is a ray, none is a line.",
  tag: "ray_or_segment",
  rounds: [
    { spin: "segment", from: "A", via: "B", lay: 0, trap: "ray" },
    { spin: "ray", asRay: true, from: "A", via: "B", lay: 1, trap: "segment", teach: 2 },
    { spin: "line", asLine: true, from: "C", via: "B", lay: 2, trap: "segment", teach: 1 },
    { spin: "ray", asRay: true, from: "D", via: "A", lay: 3, trap: "back", ask: "Spin ray DA!", hint: "The first letter is where the ray starts." },
    { alt: [{ spin: "ray", asRay: true, from: "B", via: "C", lay: 0, trap: "segment", ask: "Start at B. Go past C and never stop!" }, { spin: "segment", from: "A", via: "C", lay: 1, trap: "ray", ask: "It has two ends, at A and C. Spin it!" }, { spin: "line", asLine: true, from: "A", via: "D", lay: 2, trap: "ray", ask: "It has no ends and goes through A and D!" }] }
  ],
}));
