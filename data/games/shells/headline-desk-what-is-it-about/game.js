// Headline Desk: What Is It About?. Skill RI.1.2-1.
// Main topic of a short text: the child reads a three-sentence story and builds its headline from two rows of chips, who or what every sentence is about and what the sentences tell about it.
// The known slip: naming the most interesting fact as the topic
Sidekick.game(Sidekick.shell({
  shell: "news",
  title: "Headline Desk: What Is It About?",
  emoji: "📰",
  premise: "You run the paper! Build the headline: who or what the story is about, and what it says about it.",
  outro: "A headline tells what ALL the sentences are about.",
  hint: "Read every sentence. Who or what are they ALL about? What do they all tell?",
  tag: "one_fact_as_the_topic",
  rounds: [
    { story: ["Frogs start as tiny eggs.", "Then they are tadpoles with tails.", "Last, they grow legs and hop."], topic: ["Frogs", "Ponds", "Legs"], about: ["how they grow", "they can hop", "they are wet"], main: [1, 1], trap: { head: [1, 2] } },
    { story: ["A fire truck has a long hose.", "It has a tall ladder too.", "It carries water to put out fires."], topic: ["Ladders", "Fire trucks", "The color red"], about: ["they are tall", "what they carry", "they are loud"], main: [2, 2], trap: { head: [1, 1] } },
    { story: ["Bears sleep all winter.", "Many birds fly to warm places.", "Squirrels hide nuts to eat."], topic: ["Bears", "Animals", "Snow"], about: ["they sleep a lot", "what they do in winter", "it is cold"], main: [2, 2], trap: { head: [1, 1] } },
    { story: ["Seeds need water.", "They need sun.", "They need soil to grow in."], topic: ["The sun", "Rain", "Seeds"], about: ["what they need", "it is hot", "it is wet"], main: [3, 1], trap: { head: [1, 2] } },
    { alt: [{ story: ["A dentist checks your teeth.", "A dentist cleans them.", "A dentist helps you keep them strong."], topic: ["Teeth", "A dentist", "Toothbrushes"], about: ["they are white", "brush every day", "what the job is"], main: [2, 3], facts: ["A dentist looks for holes in teeth.", "Cats have sharp teeth.", "A dentist shows you how to brush.", "Candy is sweet."], fits: [1, 3], trap: { head: [2, 3], pins: [1, 2, 3] } }, { story: ["Owls hunt at night.", "Bats fly at night.", "Foxes sniff for food at night."], topic: ["Owls", "The night", "Animals"], about: ["busy at night", "they have big eyes", "it is dark"], main: [3, 1], facts: ["Moths come out after dark.", "The sun is bright.", "Raccoons look for food at night.", "Owls say hoo."], fits: [1, 3], trap: { head: [3, 1], pins: [1, 3, 4] } }, { story: ["You can read books at a library.", "You can borrow them.", "You can hear stories there."], topic: ["Books", "A library", "Quiet"], about: ["they have pages", "what you can do there", "be very quiet"], main: [2, 2], facts: ["My book is red.", "You can use a computer there.", "Trees make paper.", "You can ask for help finding a book."], fits: [2, 4], trap: { head: [2, 2], pins: [1, 2, 4] } }] }
  ],
}));
