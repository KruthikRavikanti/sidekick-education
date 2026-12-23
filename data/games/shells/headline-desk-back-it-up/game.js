// Headline Desk: Back It Up. Skill RI.3.2-2.
// Key details that support a main idea: the child builds the headline of an article from a topic chip and an about chip, then pins the fact cards that tell more about that idea and leaves the others.
// The known slip: pinning a detail that is true but not about the main idea
Sidekick.game(Sidekick.shell({
  shell: "news",
  title: "Headline Desk: Back It Up",
  emoji: "🦉",
  premise: "Build the headline, then pin the facts that back it up!",
  outro: "Good details tell more about the main idea.",
  hint: "Does the fact tell more about the headline? If not, leave it off.",
  tag: "unrelated_details",
  rounds: [
    { story: ["Camels are built for the desert.", "They can go days with no water.", "Wide feet keep them from sinking in sand."], topic: ["Camels", "Deserts", "Humps"], about: ["they live in zoos", "built for the desert", "they are sandy"], main: [1, 2], facts: ["Long lashes keep sand out of their eyes.", "Some camels live in zoos.", "They store fat in their humps for energy.", "A camel can be grumpy."], fits: [1, 3], trap: { head: [1, 2], pins: [1, 2, 3] } },
    { story: ["Honeybees work as a team.", "Some bees guard the hive.", "Others gather food from flowers."], topic: ["Flowers", "Honey", "Honeybees"], about: ["they share the work", "they can sting", "it tastes sweet"], main: [3, 1], facts: ["Nurse bees feed the babies.", "Honey tastes sweet.", "Builder bees make the wax rooms.", "Bears like honey."], fits: [1, 3], trap: { head: [3, 1], pins: [1, 2, 3] } },
    { story: ["Recycling helps the Earth.", "Old paper can become new paper.", "Less trash goes into the ground."], topic: ["Paper", "Recycling", "Trash trucks"], about: ["made from trees", "they are loud", "why it helps"], main: [2, 3], facts: ["My bin is blue.", "Recycled cans save energy.", "Trucks come on Monday.", "Glass can be melted and used again."], fits: [2, 4], trap: { head: [2, 3], pins: [1, 2, 4] } },
    { story: ["The moon seems to change shape.", "Some nights it is a thin curve.", "Other nights it is a full circle."], topic: ["Stars", "Astronauts", "The moon"], about: ["looks different each night", "it is far away", "they twinkle"], main: [3, 1], facts: ["Astronauts walked on the moon.", "A half moon shows up about a week after a new moon.", "The moon has no air.", "The shape we see is called a phase."], fits: [2, 4], trap: { head: [3, 1], pins: [1, 2, 4] } },
    { alt: [{ story: ["Penguins are great swimmers.", "Their wings work like flippers.", "They dive deep to catch fish."], topic: ["Penguins", "Ice", "Fish"], about: ["black and white", "built to swim", "it is cold"], main: [1, 2], facts: ["Smooth feathers help them glide in water.", "Penguins lay eggs.", "They can hold their breath for minutes.", "Some penguins live in zoos."], fits: [1, 3], trap: { head: [1, 2], pins: [1, 2, 3] } }, { story: ["Volcanoes can change the land.", "Hot lava flows out and cools into rock.", "Over time the rock can form new islands."], topic: ["Lava", "Islands", "Volcanoes"], about: ["it is hot", "how they shape the land", "they have beaches"], main: [3, 2], facts: ["Ash can make soil rich for plants.", "Volcano is a long word.", "Hawaii was built by volcanoes.", "Some volcanoes are in movies."], fits: [1, 3], trap: { head: [3, 2], pins: [1, 3, 4] } }, { story: ["Sleep helps your body.", "It gives your brain time to rest.", "It helps you grow."], topic: ["Beds", "Sleep", "The night"], about: ["they are soft", "it is dark", "why it is good for you"], main: [2, 3], facts: ["Owls stay up at night.", "Sleep helps you fight off colds.", "My pillow is blue.", "Rest helps you remember what you learned."], fits: [2, 4], trap: { head: [2, 3], pins: [1, 2, 4] } }] }
  ],
}));
