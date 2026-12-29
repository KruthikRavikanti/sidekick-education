// Paragraph Burger: Stick to the Topic. Skill W.2.2-1.
// Facts that develop one topic: the top bun names a topic and the child taps only the fact cards about it.
// The known slip: adding a fact about a different thing
Sidekick.game(Sidekick.shell({
  shell: "burger",
  title: "Paragraph Burger: Stick to the Topic",
  emoji: "🐻",
  premise: "The top bun is a topic! Add only the facts about it.",
  outro: "Every fact in a paragraph is about the same topic.",
  hint: "Read the top bun. Is the card about that same thing?",
  tag: "unrelated_facts",
  rounds: [
    { top: "All about owls.", kind: "facts", cards: ["Owls hunt at night.", "Owls can turn their heads far around.", "Frogs can jump.", "Owls have sharp claws.", "A bus is yellow."], fits: [1, 2, 4], trap: [1, 2, 3, 4] },
    { top: "All about the sun.", kind: "facts", cards: ["The sun is a star.", "The sun gives us light and heat.", "The moon is made of rock.", "Plants need the sun to grow.", "Fish swim in the sea.", "The sun is very far away."], fits: [1, 2, 4, 6], trap: [1, 2, 3, 4, 6] },
    { top: "All about firefighters.", kind: "facts", cards: ["They put out fires.", "They ride on a fire truck.", "Bakers make bread.", "They wear helmets to stay safe.", "Dentists clean teeth."], fits: [1, 2, 4], trap: [1, 2, 3, 4] },
    { top: "All about apples.", kind: "facts", cards: ["Apples grow on trees.", "Apples can be red, green or yellow.", "Carrots grow under the ground.", "Apples have seeds inside.", "Bananas are yellow.", "You can make pie with apples."], fits: [1, 2, 4, 6], trap: [1, 2, 4, 5, 6] },
    { alt: [{ top: "All about ants.", kind: "facts", cards: ["Ants live in big groups.", "Ants can carry heavy things.", "Spiders have eight legs.", "Ants have six legs.", "Birds have feathers."], fits: [1, 2, 4], trap: [1, 2, 3, 4] }, { top: "All about rain.", kind: "facts", cards: ["Rain falls from clouds.", "Rain helps plants grow.", "Snow is white.", "Rain fills rivers and lakes.", "The sun is hot."], fits: [1, 2, 4], trap: [1, 2, 3, 4] }, { top: "All about bikes.", kind: "facts", cards: ["A bike has two wheels.", "You push pedals to go.", "A boat floats.", "You steer with the handlebars.", "Trains run on tracks.", ], fits: [1, 2, 4], trap: [1, 2, 4, 5] }] },
  ],
}));
