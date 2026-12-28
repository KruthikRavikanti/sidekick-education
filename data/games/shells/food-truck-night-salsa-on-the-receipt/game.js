// Food Truck Night: Salsa on the Receipt. Skill 7.NS.A.3-2. A quick estimate tells the sign and the size, so the right total can be put back together.
// The known slip: accepting a positive answer or a size that makes no sense.
Sidekick.game(Sidekick.shell({
  shell: "foodtruck",
  title: "Food Truck Night: Salsa on the Receipt",
  emoji: "🌶️",
  premise: "Salsa got on the printer. It hid the sign and the decimal point. Use a quick estimate to put them back.",
  outro: "Round first. Your estimate tells you the sign and the size.",
  hints: ["Tap both numbers to round them. What is that, about?", "Set the sign first. Then move the point until the size is close."],
  tag: "accepts_unreasonable_sign_or_size",
  rounds: [
    { kind: "salsa", x: -3.9, op: "×", y: 5.2, about: [-4, 5], trap: 20.28, oops: "Up 20°? That is soup, not ice pops. Check the sign!", ask: "The freezer loses 3.9° an hour for 5.2 hours. Salsa ate the sign and the point!" },
    { kind: "salsa", x: -40.5, op: "−", y: 44.8, about: [-40, 45], trap: 85.3, oops: "We buy limes and get rich? Nice try. Check the sign!", ask: "We owed $40.50, then bought limes for $44.80. What does the till say?" },
    { kind: "salsa", x: -31.2, op: "÷", y: 4, about: [-32, 4], trap: -78, oops: "$78 each? One cook just ran away. Move the point!", ask: "Four cooks split a debt of $31.20. What does that do to each of them?" },
    { kind: "salsa", x: -6.1, op: "×", y: -2.9, about: [-6, -3], trap: -17.69, oops: "Minus 17 meters of people? Spooky. Check the sign!", ask: "The line shrinks 6.1 m a minute. How much longer was it 2.9 minutes ago?" },
    { alt: [{ kind: "salsa", x: 4.8, op: "×", y: -19.5, about: [5, -20], trap: 93.6, oops: "Cheese pays us now? I wish. Check the sign!", ask: "4.8 kilos of cheese, and each one takes $19.50 out of the till. How does the till change?" }, { kind: "salsa", x: -12.3, op: "×", y: 7.9, about: [-12, 8], trap: 97.17, oops: "Rent that pays us? Call my landlord. Check the sign!", ask: "Rent takes $12.30 an hour for 7.9 hours. What does that do to the till?" }, { kind: "salsa", x: 18.9, op: "−", y: 60.4, about: [20, 60], trap: 41.5, oops: "We pay $60 out of $18 and get richer? Check the sign!", ask: "We had $18.90 and paid $60.40 for napkins. What does the till say?" }] }
  ],
}));
