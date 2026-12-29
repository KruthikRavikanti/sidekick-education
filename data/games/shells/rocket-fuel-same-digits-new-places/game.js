// Rocket Fuel: Same Digits, New Places. Skill 2.NBT.A.1-3.
// The value of a digit depends on its place: the same three digits come back as different missions (482, 248, 824), so the child pumps in 4 hundreds one time and 4 tens the next and sees the fuel change.
// The known slip: saying the 4 in 482 is worth 4
Sidekick.game(Sidekick.shell({
  shell: "rocket",
  title: "Rocket Fuel: Same Digits, New Places",
  emoji: "🛰️",
  premise: "Three missions use the same three digits. The fuel is different every time. Why?",
  outro: "A digit is worth more the further left it sits.",
  hint: "Say the number slowly. Which digit is the hundreds? Pump in that many hundreds.",
  tag: "digit_worth_its_face",
  rounds: [
    { fill: 482, say: "Mission 482. The 4 is not worth 4 here. Pump in what each digit is WORTH.", why: "In 482 the 4 sits in the hundreds place, so it is worth 400." },
    { fill: 248, why: "Same digits, new places. Now the 4 is in the tens place, so it is worth 40." },
    { read: 824, trap: 842 },
    { fill: 842 },
    { alt: [{ fill: 284 }, { fill: 428 }, { fill: 635 }, { fill: 356 }, { fill: 563 }] }
  ],
}));
