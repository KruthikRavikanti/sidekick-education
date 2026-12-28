// Splash Zone: One Notch. Skill 7.RP.A.2-2. Find the constant of proportionality and use it.
// The known slip: dividing the wrong way round (notches by meters).
Sidekick.game(Sidekick.shell({
  shell: "splashzone",
  title: "Splash Zone: One Notch",
  emoji: "💦",
  premise: "A giant slingshot, a roof full of friends, one paddling pool. Test it short, then go for the big shot.",
  outro: "Meters divided by notches is what one notch is worth. It is the same for every shot.",
  hint: "Fire one test shot. Then divide the meters by the notches.",
  tag: "divides_the_wrong_way",
  rounds: [
    { m: 2, big: 6, test: 3, trap: 3 },
    { m: 0.5, pool: 4, test: 4, trap: 2, why: "This balloon is heavy. One notch is only half a meter, so it takes more notches." },
    { m: 2.5, big: 10, test: 4, trap: 4 },
    { m: 1.5, pool: 12, test: 4, trap: 10, why: "Do not add. 4 notches make 6 m, so 8 notches make twice as much." },
    { alt: [
      { m: 0.5, big: 10, test: 4, trap: 20 },
      { m: 4, big: 8, test: 3, trap: 2 },
      { m: 2, big: 10, test: 4, trap: 5 }
    ] }
  ],
}));
