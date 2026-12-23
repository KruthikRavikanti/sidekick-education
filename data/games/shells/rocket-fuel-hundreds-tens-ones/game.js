// Rocket Fuel: Hundreds, Tens, Ones. Skill 2.NBT.A.1-4.
// Place value with zero as a placeholder, played by pumping fuel into one tank for each place.
// Leaving the zero out (loading 46 for four hundred six) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "rocket",
  title: "Rocket Fuel: Hundreds, Tens, Ones",
  emoji: "🚀",
  premise: "Every rocket has a tank for hundreds, a tank for tens and a tank for ones. Load exactly what mission control asks for.",
  outro: "Each digit has its own place. When a place has none, a 0 holds it so the other digits stay where they belong.",
  hint: "Say the number slowly. How many hundreds? How many tens? How many ones? A place with none gets no fuel.",
  tag: "drops_the_zero",
  rounds: [
    { fill: 235, why: "The 3 is in the tens place, so it goes in the tens tank. The 5 is the ones." },
    { fill: 406, show: "words" },
    { read: 580 },
    { fill: 370, show: "expanded", hint: "300 is three hundreds. 70 is seven tens. There are no ones this time." },
    { alt: [{ fill: 508, show: "words" }, { fill: 640, show: "words" }, { fill: 207, show: "expanded" }, { fill: 901, show: "words" }, { fill: 760, show: "words" }] },
  ],
}));
