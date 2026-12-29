// Headline Desk: What Is It About?. Skill RI.1.2-1.
// Main topic of a short text: the child cuts the headline out of a three-line story with scissors, first who or what all the lines are about, later also what they tell about it.
// The known slip: naming the most interesting fact as the topic
Sidekick.game(Sidekick.shell({
  shell: "news",
  title: "Headline Desk: What Is It About?",
  emoji: "📰",
  premise: "You run the paper! Cut the headline out of the story.",
  outro: "A headline tells what ALL the lines are about.",
  hint: "Read every line. Who or what are they ALL about?",
  tag: "one_fact_as_the_topic",
  rounds: [
    { story: ["Frogs start as tiny eggs.", "Then they swim with a tail.", "Last, they grow legs and hop."], see: ["🥚", "🐟", "🐸"],
      topic: ["Frogs", "Ponds", "Legs"], pics: ["🐸", "🪷", "🦵"], more: [["eggs", "🥚"], ["tail", "🐟"]], half: true,
      about: ["how they grow", "they can hop", "they are wet"], main: [1, 1], trap: { head: [3, 1] } },
    { story: ["A fire truck has a long hose.", "It has a tall ladder too.", "It carries water to the fire."], see: ["🧯", "🪜", "💧"],
      topic: ["Ladders", "Fire trucks", "The color red"], pics: ["🪜", "🚒", "🟥"], more: [["water", "💧"]], half: true,
      about: ["they are tall", "what they carry", "they are loud"], main: [2, 2], trap: { head: [1, 2] } },
    { story: ["Bears sleep all winter.", "Birds fly to warm places.", "Squirrels hide nuts to eat."], see: ["🐻", "🐦", "🐿"],
      topic: ["Bears", "Animals", "Snow"], pics: ["🐻", "🐾", "❄"], more: [["birds", "🐦"], ["nuts", "🌰"]],
      about: ["they sleep a lot", "what they do in winter", "it is cold"], main: [2, 2], trap: { head: [1, 1] } },
    { story: ["Seeds need water.", "They need sun.", "They need soil to grow in."], see: ["💧", "🌞", "🪴"],
      topic: ["The sun", "Rain", "Seeds"], pics: ["🌞", "🌧", "🌱"], more: [["water", "💧"], ["soil", "🪴"]],
      about: ["what they need", "it is hot", "it is wet"], main: [3, 1], trap: { head: [1, 2] } },
    { alt: [
      { story: ["A dentist checks your teeth.", "A dentist cleans them.", "A dentist helps you brush."], see: ["🔎", "🫧", "🪥"],
        topic: ["Teeth", "A dentist", "Candy"], pics: ["🦷", "🧑‍⚕", "🍬"],
        about: ["they are white", "it is sweet", "what the job is"], main: [2, 3], trap: { head: [1, 1] } },
      { story: ["Owls hunt at night.", "Bats fly at night.", "Foxes sniff for food at night."], see: ["🦉", "🦇", "🦊"],
        topic: ["Owls", "The moon", "Animals"], pics: ["🦉", "🌙", "🐾"], more: [["bats", "🦇"], ["food", "🍎"]],
        about: ["busy at night", "they have big eyes", "it is round"], main: [3, 1], trap: { head: [1, 2] } },
      { story: ["You can read books at a library.", "You can borrow them.", "You can hear stories there."], see: ["📖", "🎒", "👂"],
        topic: ["Books", "A library", "Backpacks"], pics: ["📕", "📚", "🎒"], more: [["stories", "🐉"]],
        about: ["they have pages", "what you can do there", "they are heavy"], main: [2, 2], trap: { head: [1, 1] } }
    ] },
  ],
}));
