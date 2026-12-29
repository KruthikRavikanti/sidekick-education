// Giant Cake, Mouse Cake: Crown the Share. Skill 4.NF.A.2-1. Fractions are compared with the same size pieces, or the same number of pieces.
// The known slip: comparing only the top numbers, or saying 2/3 and 3/4 are equal because each is one piece away.
Sidekick.game(Sidekick.shell({
  shell: "giantcake",
  room: "plum",
  title: "Giant Cake, Mouse Cake: Crown the Share",
  emoji: "👑",
  premise: "Bo the giant and Pip the mouse both had cake. Who had more? Cut, then crown!",
  outro: "Make the bottoms match, or the tops. Then you can compare.",
  hint: "Cut both cakes until the pieces are the same size. Then count.",
  tag: "compares_only_tops",
  rounds: [
    { crown: [[1, 2], [3, 8]], trap: "pip" },
    { crown: [[2, 3], [3, 4]], trap: "same" },
    { crown: [[3, 5], [3, 8]], trap: "pip", hint: "Both have 3 pieces already. Whose pieces are bigger?" },
    { crown: [[2, 3], [4, 6]], trap: "pip", hint: "Cut the thirds in two. What do you get?" },
    { alt: [{ crown: [[2, 5], [3, 10]], trap: "pip" }, { crown: [[5, 8], [3, 4]], trap: "bo" }, { crown: [[2, 3], [5, 12]], trap: "pip" }] }
  ],
}));
