// Plan the Day: AM or PM? Skill 2.MD.C.7-2.
// Using a.m. and p.m.: the child carries each thing along the path of one whole day, up to noon and down again, while the sky and the kid's day follow.
// Picking the other half of the day (p.m. for breakfast) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "dayline",
  title: "Plan the Day: AM or PM?",
  emoji: "🌗",
  premise: "Every clock time comes twice a day. Carry each thing to the right one, or it is pancakes in the bath!",
  outro: "AM is midnight to noon. PM is noon to midnight.",
  hint: "Look at the sky. Up to noon is AM. After noon is PM.",
  tag: "mixes_am_and_pm",
  rounds: [
    { what: "Breakfast", icon: "🥞", at: "7:00 AM" },
    { what: "Soccer practice", icon: "⚽", at: "4:00 PM" },
    { what: "Lunch", icon: "🥪", at: "12:00 PM", why: "That is 12:00 AM, midnight, when everyone is asleep. Lunch is at noon, and noon is 12:00 PM." },
    { what: "Dreaming", icon: "😴", at: "2:00 AM", ask: "You are fast asleep and dreaming at 2:00. AM or PM?", why: "That is 2:00 PM, in the afternoon. You dream in the night, and after midnight the night is AM." },
    { alt: [
      { what: "Dinner", icon: "🍝", at: "6:00 PM" },
      { what: "The school bus", icon: "🚌", at: "8:00 AM" },
      { what: "The bedtime story", icon: "📖", at: "8:00 PM" },
      { what: "The alarm clock", icon: "⏰", at: "6:00 AM" },
    ] },
  ],
}));
