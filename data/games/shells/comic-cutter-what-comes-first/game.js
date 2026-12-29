// Comic Cutter: What Comes First?. Skill W.K.3-1.
// Telling events in order: the pictures of a tiny comic lie cut up on the desk and the child lays them on the page, first to last. Then the comic plays itself.
// The known slip: putting events down in no order
Sidekick.game(Sidekick.shell({
  shell: "comic",
  title: "Comic Cutter: What Comes First?",
  emoji: "📖",
  premise: "The comic is all mixed up! Lay it in order and watch it play.",
  outro: "First, next, last. A story goes in order.",
  hint: "What has to happen before the next thing can happen?",
  tag: "events_in_no_order",
  rounds: [
    { panels: [
        { e: "🍞", t: "Get bread.", at: "kitchen", do: "get" },
        { e: "🧀", t: "Add cheese.", at: "kitchen", do: "put", on: "🍞", no: "No bread! Cheese on my head!" },
        { e: "🥪", t: "Eat the sandwich.", at: "kitchen", do: "eat", no: "Chomp! I bit the air!" } ],
      mix: [2, 3, 1], trap: [2, 1, 3], end: ["🐭", "Save me a bite!"],
      teachMe: ["Cheese needs a place to sit. Get the bread first.", { at: 1, say: "Next, add the cheese. Now it is a sandwich!" }, { at: 2, say: "You can only eat it when it is made. Last!" }] },
    { panels: [
        { e: "🏠", t: "Leave home.", at: "street", do: "leave" },
        { e: "🚌", t: "Ride the bus.", at: "street", do: "ride", no: "A bus in my bedroom?" },
        { e: "🏫", t: "Get to school.", at: "school", do: "arrive", no: "Thud! How did I get here?" } ],
      mix: [3, 1, 2], trap: [1, 3, 2], end: ["🐈", "I came too!"],
      teachMe: ["The bus will not come into your bedroom! Leave home first.", { at: 1, say: "Next, ride the bus. Beep beep!" }, { at: 2, say: "The bus stops. Last, you get to school." }] },
    { panels: [
        { e: "🪣", t: "Fill the pail.", at: "garden", do: "fill" },
        { e: "💧", t: "Water the bulb.", at: "garden", do: "pour", on: "🌱", dry: true, no: "The pail is dry! Not one drop." },
        { e: "🌷", t: "A tulip grows.", at: "garden", do: "grow", no: "It grows on my head!" } ],
      mix: [2, 3, 1], trap: [2, 1, 3], end: ["🐝", "My new house!"],
      teachMe: ["An empty pail waters nothing. Fill it first.", { at: 1, say: "Next, water the bulb. Glug!" }, { at: 2, say: "The bulb had a drink. Last, a tulip grows." }] },
    { panels: [
        { e: "👟", t: "Put on shoes.", at: "field", do: "get" },
        { e: "⚽", t: "Kick the ball.", at: "field", do: "kick", no: "Ouch! I have bare toes!" },
        { e: "🏆", t: "Win the cup.", at: "field", do: "lift", no: "Bonk! The cup got me!" },
        { e: "😴", t: "Rest at home.", needs: [], at: "night", do: "sleep", no: "Zzz... I sleep on the grass." } ],
      mix: [3, 1, 4, 2], trap: [2, 1, 3, 4], end: ["⚽", "Zzz... goal!"],
      teachMe: ["Kick a ball with bare toes? Ouch! Shoes first.", { at: 1, say: "Kick the ball. Goal! Goals win the cup." }, { at: 3, say: "After all that, rest at home. That is last." }] },
    { alt: [
      { panels: [
          { e: "🌙", t: "Night comes.", at: "eve", do: "rise" },
          { e: "😴", t: "I sleep.", at: "night", do: "sleep", no: "Zzz... at lunch time?" },
          { e: "🌞", t: "The sun comes up.", needs: [], at: "garden", do: "rise", no: "A sun hat! It is still night!" },
          { e: "🥞", t: "I eat pancakes.", at: "kitchen", do: "eat", no: "Chomp! I eat in my dream." } ],
        mix: [4, 2, 1, 3], trap: [1, 2, 4, 3], end: ["🐻", "Are there more?"],
        teachMe: ["We sleep when it is dark. So night comes first.", { at: 1, say: "I sleep all night long. Then the sun comes up." }, { at: 3, say: "Morning! Last, I eat pancakes." }] },
      { panels: [
          { e: "✏", t: "Draw a picture.", at: "art", do: "draw" },
          { e: "🎨", t: "Paint it.", at: "art", do: "paint", no: "No picture? I paint me!" },
          { e: "🖼", t: "Hang it up.", needs: [1], at: "art", do: "hang", no: "Clonk! Now I am the picture!" },
          { e: "😍", t: "Mom loves it.", needs: [1], at: "art", do: "love", no: "Mom loves... the wall?" } ],
        mix: [2, 4, 1, 3], trap: [2, 1, 3, 4], end: ["👩", "Is that me?"],
        teachMe: ["You can not paint a picture that is not there. Draw first!", { at: 1, say: "Next, paint it. Then it goes on the wall." }, { at: 3, say: "Now Mom can see it. She loves it. That is last!" }] },
      { panels: [
          { e: "🌱", t: "A sprout pops up.", at: "garden", do: "grow" },
          { e: "🌿", t: "It grows leaves.", at: "garden", do: "grow", no: "Leaves on my head!" },
          { e: "🌻", t: "A flower opens.", at: "garden", do: "grow", no: "Am I a flower pot?" },
          { e: "🦋", t: "A butterfly visits.", at: "garden", do: "visit", on: "🌻", no: "Hee hee! That is my nose!" } ],
        mix: [3, 1, 4, 2], trap: [1, 3, 2, 4], end: ["🐛", "Hi, Mom!"],
        teachMe: ["A plant starts tiny. The sprout comes first.", { at: 1, say: "It grows leaves. Then a flower can open." }, { at: 3, say: "A butterfly comes for the flower. That is last!" }] }
    ] },
  ],
}));
