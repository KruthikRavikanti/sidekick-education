// Jelly Tower: Any Base. Skill 5.MD.C.5-2.
// V = B × h for any base: molds with an odd base (its area is given) and with a triangle base (half of base × height first), filled layer by layer.
// The known slip: adding the base and the height, or forgetting that a triangle base is half
Sidekick.game(Sidekick.shell({
  shell: "jelly",
  title: "Jelly Tower: Any Base",
  emoji: "🍮",
  premise: "Penguin found odd molds: a crooked one, a slice of cake. The trick with the layers still works!",
  outro: "Any mold that is the same all the way up: base × height.",
  hint: "How big is ONE layer? Then: how many layers?",
  tag: "base_is_not_a_length",
  rounds: [
    { area: 7, tall: 3, trap: 10 },
    { tri: [4, 3], tall: 5, trap: 60 },
    { area: 12, tall: 4, trap: 16 },
    { tri: [6, 2], tall: 4, trap: 48 },
    { alt: [{ area: 9, tall: 5, trap: 14 }, { tri: [4, 4], tall: 3, trap: 48 }, { area: 11, tall: 4, trap: 15 }, { tri: [6, 3], tall: 4, trap: 72 }] }
  ],
}));
