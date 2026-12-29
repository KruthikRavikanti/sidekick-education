// Cold Front: Coldest First. Skill 6.NS.C.7-2. Order statements about real temperatures, drawn on a map and written on a ticker.
// The known slip: saying that -3 degrees is colder than -7 degrees.
Sidekick.game(Sidekick.shell({
  shell: "coldfront",
  title: "Cold Front: Coldest First",
  emoji: "❄",
  premise: "The snow is coming. Draw the cold front across the map, then write the headline.",
  outro: "Colder means lower on the thermometer: −12 is colder than −5.",
  hint: "Picture each city on a thermometer. The one lowest down is the coldest.",
  tag: "bigger_size_is_warmer",
  rounds: [
    { front: [-3, -7, 4], trap: [-3, -7, 4], names: ["Mildham", "Chillton", "Thawley"] },
    { news: [-5, -12], names: ["Thawley", "Frosby"] },
    { front: [-2, -11, 3, -6], trap: [-2, 3, -6, -11], names: ["Mildham", "Brrton", "Thawley", "Chillton"] },
    { news: [-9, 0], names: ["Frosby", "Mildham"] },
    { alt: [
      { front: [-4, 1, -10, 0, -7], trap: [0, 1, -4, -7, -10], names: ["Mildham", "Thawley", "Brrton", "Zerow", "Chillton"] },
      { front: [-8, -1, 5, -15, -3], trap: [-1, -3, 5, -8, -15], names: ["Chillton", "Mildham", "Thawley", "Brrton", "Frosby"] },
      { front: [2, -9, 0, -5, -14], trap: [0, 2, -5, -9, -14], names: ["Thawley", "Chillton", "Zerow", "Mildham", "Brrton"] }
    ] }
  ]
}));
