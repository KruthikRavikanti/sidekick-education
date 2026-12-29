// Podcast Poll: 150 What?. Skill 6.SP.B.5-2. Data means nothing without what was measured, the unit and how.
// The known slip: leaving the units off.
Sidekick.game(Sidekick.shell({
  shell: "podpoll",
  title: "Podcast Poll: 150 What?",
  emoji: "🏷️",
  premise: "The intern wrote down numbers and nothing else. Finish the report before you read it on air.",
  outro: "Data needs a story: what was measured, the unit, and how it was measured.",
  hint: "Ask three things: what is it, which unit, and what tool?",
  tag: "leaves_out_units",
  rounds: [
    { kind: "label", nums: "150, 152, 160", what: [["sunflower height", "🌻"], ["sunflower price", "💰"]], unit: [["cm", 1], ["miles", 60]], how: [["tape measure", "📏"], ["stopwatch", "⏱"]], wild: "150 miles tall? It just hit a satellite.", hint: "A sunflower is about as tall as a person." },
    { kind: "label", nums: "185, 201, 240", what: [["length of songs", "🎵"], ["age of singers", "🎤"]], unit: [["seconds", 1], ["hours", 40]], how: [["stopwatch", "⏱"], ["tape measure", "📏"]], wild: "A song that lasts 185 hours? My ears!" },
    { kind: "label", nums: "the mean is 8", what: [["paper plane flights", "✈️"], ["paper plane colors", "🎨"]], unit: [["meters", 1], ["millimeters", 0.03]], how: [["tape measure", "📏"], ["thermometer", "🌡️"]], wild: "8 millimeters? That plane fell off your nose.", ask: "The notes say only: the mean is 8. Is that enough? Finish it." },
    { kind: "label", nums: "68, 71, 75", what: [["room temperature", "🏠"], ["room size", "📦"]], unit: [["degrees F", 1], ["degrees C", 30]], how: [["thermometer", "🌡️"], ["scale", "⚖️"]], wild: "75 degrees C? The studio is an oven.", hint: "Water boils at 100 degrees C." },
    { alt: [
      { kind: "label", nums: "4, 5, 5, 6", what: [["weight of cats", "🐈"], ["length of naps", "💤"]], unit: [["kilograms", 1], ["tons", 60]], how: [["scale", "⚖️"], ["ruler", "📏"]], wild: "A cat of 4 tons? Do not let it sit on you." },
      { kind: "label", nums: "90, 110, 120", what: [["jump height of dogs", "🐕"], ["names of dogs", "🏷️"]], unit: [["cm", 1], ["km", 60]], how: [["tape measure", "📏"], ["thermometer", "🌡️"]], wild: "A dog that jumps 90 km? It is in space." },
      { kind: "label", nums: "12, 15, 21", what: [["bus wait time", "🚌"], ["bus ticket price", "🎫"]], unit: [["minutes", 1], ["days", 40]], how: [["stopwatch", "⏱"], ["scale", "⚖️"]], wild: "Waiting 12 days for a bus? Just walk." }] }
  ],
}));
