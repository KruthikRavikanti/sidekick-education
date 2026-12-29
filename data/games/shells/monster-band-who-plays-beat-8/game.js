// Monster Band: Who Plays Beat 8? Skill GA-1-PAR.3.1-1. Say what comes later in a repeating pattern, not only what comes next.
// The known slip: naming only the very next one.
Sidekick.game(Sidekick.shell({
  shell: "monsterband",
  title: "Monster Band: Who Plays Beat 8?",
  emoji: "🌟",
  sky: "night",
  premise: "A spotlight shines far down the road. Fold the road and find out who will stand in it!",
  outro: "Count in loops to see far ahead.",
  hint: "Fold the road until every row is one whole loop.",
  tag: "only_the_next_one",
  rounds: [
    { far: "btcbtc", at: [8], trap: "b" },
    { far: "btbt", at: [6], trap: "b" },
    { far: "tbbtb", at: [10], trap: "b" },
    { far: "hbchb", at: [8, 10], trap: "cc" },
    { alt: [{ far: "bbtbb", at: [9, 11], trap: "tt" }, { far: "cthct", at: [8, 12], trap: "hh" }, { far: "tcctc", at: [7, 12], trap: "cc" }] },
  ],
}));
