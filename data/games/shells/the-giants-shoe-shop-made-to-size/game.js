// The Giant's Shoe Shop: Made to Size. Skill 2.MD.A.3-1. Know about how long an inch, a foot and a meter are. The known slip: a paper clip of 1 foot.
Sidekick.game(Sidekick.shell({
  shell: "giantshoes",
  title: "The Giant's Shoe Shop: Made to Size",
  emoji: "📎",
  premise: "A paper clip of 1 foot? Set the unit for every order and see how big it comes out!",
  outro: "An inch is like a button. A foot is like a big shoe. A meter is like a bat.",
  hint: "An inch is a button. A foot is a big shoe. A meter is a bat.",
  tag: "has_no_sense_of_unit_sizes",
  wall: "#7a4a1f",
  rounds: [
    { make: ["paperclip", "ruler", "bat"] },
    { make: ["door", "cap", "ball"], hint: "A door is higher than you can reach." },
    { make: ["shoe", "guitar", "crayon"] },
    { make: ["die", "broom", "loaf"] },
    { alt: [{ make: ["guitar", "paperclip", "ball"] }, { make: ["shoe", "door", "die"] }, { make: ["cap", "loaf", "bat"] }] }
  ],
}));
