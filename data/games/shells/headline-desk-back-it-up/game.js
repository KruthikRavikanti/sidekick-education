// Headline Desk: Back It Up. Skill RI.3.2-2.
// Key details that support a main idea: the headline is printed, and one fact at a time comes out of the machine. The child lays the facts that tell about the headline on the page and throws the others into the basket.
// The known slip: keeping a detail that is true but not about the main idea
Sidekick.game(Sidekick.shell({
  shell: "news",
  title: "Headline Desk: Back It Up",
  emoji: "🦉",
  premise: "Read the headline. Lay the facts about it on the page. Toss the rest!",
  outro: "Good details tell more about the main idea.",
  hint: "Does the fact tell more about the headline? If not, toss it.",
  tag: "unrelated_details",
  rounds: [
    { story: ["Camels are built for the desert.", "They can go days with no water.", "Wide feet keep them from sinking in sand."],
      topic: ["Camels", "Deserts", "Humps"], pics: ["🐪", "🏜", "⛰"], about: ["they live in zoos", "built for the desert", "they are sandy"], main: [1, 2], given: true,
      facts: ["Long lashes keep sand out.", "Some camels live in zoos.", "Fat in the hump gives energy.", "A camel can be grumpy."],
      snaps: ["👁", "🎟", "🔋", "😠"], fits: [1, 3], trap: { head: [1, 2], pins: [1, 2, 3] } },
    { story: ["Honeybees work as a team.", "Some bees guard the hive.", "Others gather food from flowers."],
      topic: ["Flowers", "Honey", "Honeybees"], pics: ["🌼", "🍯", "🐝"], about: ["they share the work", "they can sting", "it tastes sweet"], main: [3, 1], given: true,
      facts: ["Nurse bees feed the babies.", "Honey tastes sweet.", "Builder bees make wax rooms.", "Bears like honey."],
      snaps: ["🍼", "🍯", "🧱", "🐻"], fits: [1, 3], trap: { head: [3, 1], pins: [1, 2, 3] } },
    { story: ["Recycling helps the Earth.", "Old paper can become new paper.", "Less trash goes into the ground."],
      topic: ["Paper", "Recycling", "Trash trucks"], pics: ["📄", "🌍", "🚛"], about: ["made from trees", "they are loud", "why it helps"], main: [2, 3], given: true,
      facts: ["My bin is blue.", "Recycled cans save energy.", "Trucks come on Monday.", "Old glass becomes new glass."],
      snaps: ["🗑", "🥫", "🚛", "🫙"], fits: [2, 4], trap: { head: [2, 3], pins: [1, 2, 4] } },
    { story: ["The moon seems to change shape.", "Some nights it is a thin curve.", "Other nights it is a full circle."],
      topic: ["Stars", "Astronauts", "The moon"], pics: ["⭐", "👩‍🚀", "🌙"], about: ["looks different each night", "it is far away", "they twinkle"], main: [3, 1], given: true,
      facts: ["Astronauts walked on the moon.", "Some nights we see only half.", "The moon has no air.", "A full moon is a bright circle."],
      snaps: ["👩‍🚀", "🌗", "🎈", "🌕"], fits: [2, 4], trap: { head: [3, 1], pins: [1, 2, 4] } },
    { alt: [
      { story: ["Penguins are great swimmers.", "Their wings work like flippers.", "They dive deep to catch fish."],
        topic: ["Penguins", "Ice", "Fish"], pics: ["🐧", "🧊", "🐟"], about: ["black and white", "built to swim", "it is cold"], main: [1, 2], given: true,
        facts: ["Smooth feathers slide in water.", "Penguins lay eggs.", "They hold their breath for minutes.", "Some penguins live in zoos."],
        snaps: ["🪶", "🥚", "🫧", "🎟"], fits: [1, 3], trap: { head: [1, 2], pins: [1, 2, 3] } },
      { story: ["Volcanoes can change the land.", "Hot lava flows out and cools into rock.", "Over time the rock can form new islands."],
        topic: ["Lava", "Islands", "Volcanoes"], pics: ["🔥", "🏝", "🌋"], about: ["it is hot", "how they shape the land", "they have beaches"], main: [3, 2], given: true,
        facts: ["Ash can make the soil rich.", "Volcano is a long word.", "Volcanoes built Hawaii.", "Some volcanoes are in movies."],
        snaps: ["🌱", "📏", "🏝", "🎬"], fits: [1, 3], trap: { head: [3, 2], pins: [1, 3, 4] } },
      { story: ["Sleep helps your body.", "It gives your brain time to rest.", "It helps you grow."],
        topic: ["Beds", "Sleep", "The night"], pics: ["🛏", "😴", "🌙"], about: ["they are soft", "it is dark", "why it is good for you"], main: [2, 3], given: true,
        facts: ["Owls stay up at night.", "Sleep helps you fight colds.", "My pillow is blue.", "Sleep helps you remember."],
        snaps: ["🦉", "💪", "🛏", "🧠"], fits: [2, 4], trap: { head: [2, 3], pins: [1, 2, 4] } }
    ] },
  ],
}));
