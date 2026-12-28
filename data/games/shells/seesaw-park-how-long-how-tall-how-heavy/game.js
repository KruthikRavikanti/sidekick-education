// Seesaw Park: Long, Tall or Heavy? Skill K.MD.A.1-1. Length, height and weight are three different things, each with its own tool.
// The known slip: saying "big" for everything, so the tool for some other measure comes out.
Sidekick.game(Sidekick.shell({
  shell: "seesawpark",
  title: "Seesaw Park: Long, Tall or Heavy?",
  emoji: "🐊",
  premise: "The park animals want to be measured. Pull a ribbon, lift a pole, or stack stones on the seesaw!",
  kind: "measure",
  mood: "morning",
  outro: "Long, tall and heavy are three ways to measure.",
  hint: "Long: use the ribbon. Tall: use the pole. Heavy: use stones.",
  tag: "says_big_for_everything",
  rounds: [
    { thing: "croc", word: "long", trap: "tall", ask: "The crocodile needs a new bed. How long is she?" },
    { thing: "giraffe", word: "tall", trap: "long", ask: "We are building a barn door. How tall is the giraffe?" },
    { thing: "elephant", word: "heavy", trap: "tall", ask: "Can the boat carry her? How heavy is the elephant?" },
    { thing: "sausage", word: "tall", trap: "long", ask: "His dog house needs a door. How tall is he?" },
    { alt: [
      { thing: "giraffe", word: "long", trap: "tall", ask: "The giraffe wants a blanket. How long is he?" },
      { thing: "croc", word: "heavy", trap: "long", ask: "Can the raft hold her? How heavy is the crocodile?" },
      { thing: "flamingo", word: "tall", trap: "heavy", ask: "The flamingo wants a tall mirror. How tall is she?" }
    ] }
  ],
}));
