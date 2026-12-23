// Rocket Fuel: Ten More, Ten Less. Skill 2.NBT.B.8-1.
// Adding or taking away 10 from a three-digit number, played by saying what the fuel gauge will read before the pump runs.
// Changing the ones digit (296 + 10 = 297) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "rocket",
  title: "Rocket Fuel: Ten More, Ten Less",
  emoji: "🛰️",
  premise: "Mission control keeps changing the fuel by ten. Say what the gauge will read, then watch the pump prove it.",
  outro: "Ten more changes the tens digit. When the tens are full at nine, one more ten rolls over into the hundreds.",
  hint: "Ten is one cell in the tens tank. Which digit changes? What if that tank is already at nine?",
  tag: "changes_the_ones",
  rounds: [
    { fill: 264, from: 254, trap: 255, say: "The tanks hold 254. Mission control wants ten more. Use a pump and watch which tank changes.", why: "Ten more is one more cell in the tens tank. The ones stay the same." },
    { boost: [372, 10] },
    { boost: [296, 10], hint: "The tens tank already has nine cells. One more makes ten, and ten tens roll over into one hundred." },
    { boost: [503, -10], hint: "There are no tens to take out. One hundred has to open into ten tens first." },
    { alt: [{ boost: [395, 10] }, { boost: [608, -10] }, { boost: [197, 10] }, { boost: [704, -10] }, { boost: [891, 10] }] },
  ],
}));
