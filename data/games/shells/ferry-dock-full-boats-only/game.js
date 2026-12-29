// Ferry Dock: Full Boats Only. Skill 4.NBT.B.6-3. 59 ÷ 8 is 7 boats and 3 cars left over.
// The known slip: a remainder that is bigger than the divisor, such as 30 r 5 for 125 ÷ 4.
Sidekick.game(Sidekick.shell({
  shell: "ferrydock", sky: "sunset",
  title: "Ferry Dock: Full Boats Only",
  emoji: "⛴️",
  premise: "Only a full boat may sail. Send them out until the cars left cannot fill one more!",
  outro: "The cars left over are always fewer than one boat holds.",
  hint: "Look at the boat at the dock. Is every seat taken?",
  tag: "remainder_too_big",
  rounds: [
    { cars: 59, boat: 8, trap: 6 },
    { cars: 125, boat: 4, start: 30, trap: 29, why: "9 cars are left. That fills two more boats of 4!", hint: "5 cars are left and a boat holds 4. Can one more go?" },
    { cars: 56, boat: 8, trap: 6, hint: "8 cars and 8 seats: that is a full boat!" },
    { cars: 85, boat: 6, trap: 13, hint: "Send 10 boats first. Then one at a time." },
    { alt: [{ cars: 100, boat: 7, trap: 13 }, { cars: 131, boat: 5, trap: 25 }, { cars: 75, boat: 4, trap: 17 }] },
  ],
}));
