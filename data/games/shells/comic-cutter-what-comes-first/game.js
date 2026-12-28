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
    { panels: [{ e: "🍞", t: "Get bread." }, { e: "🧀", t: "Add cheese." }, { e: "🥪", t: "Eat the sandwich." }], mix: [2, 3, 1], trap: [2, 1, 3], teachMe: ["Cheese needs a place to sit. Get the bread first.", { at: 1, say: "Next, add the cheese. Now it is a sandwich!" }, { at: 2, say: "You can only eat it when it is made. Last!" }] },
    { panels: [{ e: "🏠", t: "Leave home." }, { e: "🚌", t: "Ride the bus." }, { e: "🏫", t: "Get to school." }], mix: [3, 1, 2], trap: [1, 3, 2], teachMe: ["The bus will not come into your bedroom! Leave home first.", { at: 1, say: "Next, ride the bus. Beep beep!" }, { at: 2, say: "The bus stops. Last, you get to school." }] },
    { panels: [{ e: "🪣", t: "Fill the pail." }, { e: "💧", t: "Water the bulb." }, { e: "🌷", t: "A tulip grows." }], mix: [2, 3, 1], trap: [2, 1, 3], teachMe: ["An empty pail waters nothing. Fill it first.", { at: 1, say: "Next, water the bulb. Glug!" }, { at: 2, say: "The bulb had a drink. Last, a tulip grows." }] },
    { panels: [{ e: "👟", t: "Put on shoes." }, { e: "⚽", t: "Kick the ball." }, { e: "🏆", t: "Win the cup." }, { e: "😴", t: "Rest at home." }], mix: [3, 1, 4, 2], trap: [2, 1, 3, 4], teachMe: ["Kick a ball with bare toes? Ouch! Shoes first.", { at: 1, say: "Kick the ball. Goal! Goals win the cup." }, { at: 3, say: "After all that, rest at home. That is last." }] },
    { alt: [{ panels: [{ e: "🌙", t: "Night comes." }, { e: "😴", t: "I sleep." }, { e: "🌅", t: "The sun comes up." }, { e: "🥞", t: "I eat pancakes." }], mix: [4, 2, 1, 3], trap: [1, 2, 4, 3], teachMe: ["We sleep when it is dark. So night comes first.", { at: 1, say: "I sleep all night long. Then the sun comes up." }, { at: 3, say: "Morning! Last, I eat pancakes." }] }, { panels: [{ e: "✏", t: "Draw a picture." }, { e: "🎨", t: "Paint it." }, { e: "🖼", t: "Hang it up." }, { e: "😍", t: "Mom loves it." }], mix: [2, 4, 1, 3], trap: [2, 1, 3, 4], teachMe: ["You can not paint a picture that is not there. Draw first!", { at: 1, say: "Next, paint it. Then it goes on the wall." }, { at: 3, say: "Now Mom can see it. She loves it. That is last!" }] }, { panels: [{ e: "🌱", t: "A sprout pops up." }, { e: "🌿", t: "It grows leaves." }, { e: "🌻", t: "A flower opens." }, { e: "🦋", t: "A butterfly visits." }], mix: [3, 1, 4, 2], trap: [1, 3, 2, 4], teachMe: ["A plant starts tiny. The sprout comes first.", { at: 1, say: "It grows leaves. Then a flower can open." }, { at: 3, say: "A butterfly comes for the flower. That is last!" }] }] },
  ],
}));
