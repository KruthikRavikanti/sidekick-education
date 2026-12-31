// Monkey Vine: Tie It or Bite It. Skill 4.NF.B.3-4. Stories with fractions that have the same bottom: together, take away, how much longer, how much is new.
// The known slip: adding in every story, also when a part goes away or two vines are compared.
Sidekick.game(Sidekick.shell({
  shell: "monkeyvine",
  sky: "day",
  title: "Monkey Vine: Tie It or Bite It",
  emoji: "🐵",
  premise: "Kiki wants to swing over the river. Read what happened to the vine, make it that long, and swing!",
  outro: "First see what happens in the story. Then you know: tie on, bite off, or put side by side.",
  hint: "Tell the story with your hands. Does the vine get longer or shorter?",
  tag: "adds_in_every_story",
  rounds: [
    { take: [7, 2, 8],
      ask: "The vine is {7/8} meter. A parrot takes {2/8} meter. How long is it now?" },
    { add: [7, 2, 8], tag: "takes_away_where_it_grows",
      ask: "The vine is {7/8} meter. It rains, and it grows {2/8} meter. How long is it now?" },
    { beside: [8, 5, 10],
      ask: "Kiki’s vine is {8/10} meter. Bo’s is {5/10}. How much longer is Kiki’s?",
      hint: "Put the two vines side by side. Which one is longer, and by how much?" },
    { grow: [1, 5, 6],
      ask: "Last week the vine was {1/6} meter. Now it is {5/6}. How much did it grow?",
      hint: "It was {1/6} already. Only the new part is the answer." },
    { alt: [
      { take: [9, 3, 10], ask: "Bo’s vine is {9/10} meter, {3/10} meter more than Kiki’s. How long is hers?" },
      { add: [5, 3, 10], tag: "takes_away_where_it_grows", ask: "Bo’s vine is {5/10} meter. Kiki’s is {3/10} meter longer. How long is hers?" },
      { take: [5, 3, 6], ask: "Kiki needs {5/6} meter. She has {3/6} already. How much more does she need?" }
    ] }
  ],
  spares: [
    { take: [6, 2, 8], ask: "The vine is {6/8} meter. {2/8} meter breaks off. How long is it now?" },
    { take: [8, 3, 10], ask: "The vine is {8/10} meter. Snappy takes {3/10} meter. How long is it now?" },
    { add: [5, 2, 6], tag: "takes_away_where_it_grows", ask: "The vine is {5/6} meter. Kiki ties on {2/6} meter. How long is it now?" },
    { add: [6, 3, 10], tag: "takes_away_where_it_grows", ask: "The vine is {6/10} meter. Bo ties on {3/10} meter. How long is it now?" },
    { beside: [6, 4, 8], ask: "Kiki’s vine is {6/8} meter. Bo’s is {4/8}. How much longer is Kiki’s?" },
    { beside: [7, 3, 10], ask: "Kiki’s vine is {7/10} meter. Bo’s is {3/10}. How much shorter is Bo’s?" },
    { grow: [2, 5, 8], ask: "On Monday the vine was {2/8} meter. Today it is {5/8}. How much did it grow?" },
    { grow: [5, 7, 10], ask: "In May the vine was {5/10} meter. In June it is {7/10}. How much is new?" }
  ],
}));
