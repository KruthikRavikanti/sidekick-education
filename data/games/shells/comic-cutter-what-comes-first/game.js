// Comic Cutter: What Comes First?. Skill W.K.3-1.
// Telling events in order: the panels of a little comic are mixed up and the child taps them into the strip, first to last.
// The known slip: putting events down in no order
Sidekick.game(Sidekick.shell({
  shell: "comic",
  title: "Comic Cutter: What Comes First?",
  emoji: "📖",
  premise: "The comic fell on the floor! Put the panels back in order.",
  outro: "First, next, last. A story goes in order.",
  hint: "What has to happen before the next thing can happen?",
  tag: "events_in_no_order",
  rounds: [
    { panels: [{ e: "🍞", t: "Get bread." }, { e: "🧀", t: "Add cheese." }, { e: "🥪", t: "Eat the sandwich." }], mix: [2, 3, 1], trap: [2, 1, 3] },
    { panels: [{ e: "🏠", t: "Leave home." }, { e: "🚌", t: "Ride the bus." }, { e: "🏫", t: "Get to school." }], mix: [3, 1, 2], trap: [1, 3, 2] },
    { panels: [{ e: "🪣", t: "Fill the pail." }, { e: "💧", t: "Water the bulb." }, { e: "🌷", t: "A tulip grows." }], mix: [2, 3, 1], trap: [2, 1, 3] },
    { panels: [{ e: "👟", t: "Put on shoes." }, { e: "⚽", t: "Kick the ball." }, { e: "🏆", t: "Win the cup." }, { e: "😴", t: "Rest at home." }], mix: [3, 1, 4, 2], trap: [2, 1, 3, 4] },
    { alt: [{ panels: [{ e: "🌙", t: "Night comes." }, { e: "😴", t: "I sleep." }, { e: "🌅", t: "The sun comes up." }, { e: "🥞", t: "I eat pancakes." }], mix: [4, 2, 1, 3], trap: [1, 2, 4, 3] }, { panels: [{ e: "✏", t: "Draw a picture." }, { e: "🎨", t: "Paint it." }, { e: "🖼", t: "Hang it up." }, { e: "😍", t: "Mom loves it." }], mix: [2, 4, 1, 3], trap: [2, 1, 3, 4] }, { panels: [{ e: "🌱", t: "A sprout pops up." }, { e: "🌿", t: "It grows leaves." }, { e: "🌻", t: "A flower opens." }, { e: "🦋", t: "A butterfly visits." }], mix: [3, 1, 4, 2], trap: [1, 3, 2, 4] }] },
  ],
}));
