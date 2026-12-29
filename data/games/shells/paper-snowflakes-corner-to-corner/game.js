// Paper Snowflakes: Corner to Corner. Skill 4.G.A.3-2. Draw all the lines of symmetry of a figure.
// The known slip: drawing only the line that goes straight up and down.
Sidekick.game(Sidekick.shell({
  shell: "snowflake",
  sky: "aurora",
  title: "Paper Snowflakes: Corner to Corner",
  emoji: "✂️",
  premise: "Drag a corner onto a corner to fold the paper. More matching folds, more lace!",
  outro: "Lines of symmetry can be upright, level or slanted. Find them all.",
  hint: "Try each corner on every other corner. Slanted folds count too.",
  tag: "only_vertical_lines",
  rounds: [
    { fold: "triangle", trap: "vertical" },
    { fold: "rect", trap: "vertical", hint: "Fold side to side. Then fold top to bottom." },
    { fold: "square", trap: "vertical", hint: "A square has upright, level and slanted folds." },
    { fold: "kite", tilt: 35, trap: "oneoff", hint: "This one is turned. Which two corners are partners?" },
    { alt: [{ fold: "pentagon", trap: "vertical" }, { fold: "rhombus", trap: "vertical" }, { fold: "square", tilt: 45, trap: "vertical" }] }
  ],
}));
