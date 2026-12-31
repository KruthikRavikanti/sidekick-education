// Space Donuts: Heavy Cargo. Skill 3.MD.A.2-2. One-step stories with kilograms and liters. Where does the box go?
// The known slip: adding the two amounts (4 kilograms and 9 kilograms, how much heavier: 13).
Sidekick.game(Sidekick.shell({
  shell: "spacedonuts",
  sky: "teal",
  title: "Space Donuts: Heavy Cargo",
  emoji: "🚀",
  premise: "Boxes and juice for the rockets! Big scale, seesaw or rockets: where does the story send them?",
  outro: "Two numbers do not always go together. See what happens in the story.",
  hint: "Act it out. Does it get heavier, do you compare, or does every rocket get some?",
  tag: "wrong_math_for_the_story",
  rounds: [
    { box: 9, than: 4, ask: "Zorp's box weighs 9 kilograms, Blip's 4. How much heavier is Zorp's?" },
    { box: 9, plus: 4, ask: "9 kilograms of donuts. 4 kilograms of sprinkles go in. How heavy?" },
    { box: 12, ships: 3, unit: "liters", ask: "One rocket drinks 12 liters of juice. How much do 3 rockets drink?" },
    { box: 12, split: 3, unit: "liters", ask: "3 rockets drink 12 liters, all the same. How much does one get?" },
    { alt: [
      { box: 900, than: 300, by: 100, ask: "Zorp's box weighs 900 grams, Blip's 300. How much heavier is Zorp's?" },
      { box: 7, ships: 4, ask: "Each of 4 rockets gets a 7-kilogram box. How heavy are all the boxes?" },
      { box: 30, split: 5, unit: "liters", ask: "5 rockets share 30 liters of juice fairly. How much is it for one?" }
    ] }
  ],
  spares: [
    { box: 11, than: 4, ask: "Zorp's box weighs 11 kilograms, Blip's 4. How much heavier is Zorp's?" },
    { box: 13, than: 5, ask: "Zorp's box weighs 13 kilograms, Blip's 5. How much heavier is Zorp's?" },
    { box: 14, than: 5, ask: "Blip's box weighs 5 kilograms. Zorp's weighs 14. How many kilograms more?" },
    { box: 500, plus: 300, by: 100, ask: "500 grams of donuts. 300 grams of sprinkles go in. How heavy?" },
    { box: 8, plus: 6, ask: "8 kilograms of donuts. 6 kilograms of sprinkles go in. How heavy?" },
    { box: 7, plus: 5, ask: "A box weighs 7 kilograms. Blip puts 5 kilograms in. How heavy?" },
    { box: 4, ships: 5, unit: "liters", ask: "One rocket drinks 4 liters of juice. How much do 5 rockets drink?" },
    { box: 6, ships: 4, unit: "liters", ask: "4 rockets drink 6 liters each. How much juice is that?" },
    { box: 15, split: 3, unit: "liters", ask: "3 rockets drink 15 liters, all the same. How much does one get?" },
    { box: 16, split: 2, unit: "liters", ask: "2 rockets share 16 liters of juice fairly. How much does one get?" }
  ],
}));
