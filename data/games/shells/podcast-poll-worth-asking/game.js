// Podcast Poll: Worth Asking?. Skill 6.SP.A.1-1. A statistical question is one whose answers vary.
// The known slip: calling a question about one thing, like How old am I?, statistical.
Sidekick.game(Sidekick.shell({
  shell: "podpoll",
  title: "Podcast Poll: Worth Asking?",
  emoji: "📻",
  premise: "Your late-night show polls ten callers about anything. Find the questions that are worth it.",
  outro: "A statistical question expects different answers from different people or things.",
  hint: "Will everybody give the same answer, or not?",
  tag: "one_answer_is_statistical",
  rounds: [
    { kind: "build", what: ["How many pets"], who: ["does Gary have?", "do I have?", "do our listeners have?", "does the mayor have?"], data: [[0, 2, [0, 0, 1, 1, 1, 2, 2, 3, 4, 6], 1]], cols: [[0, 1, 2, 3, 4, 5, 6]], goal: "many", units: ["pets"], start: [0, 0], trap: [0, 1], hint: "Ask about many people, not about one." },
    { kind: "load", tapes: [["How tall is this door?", "7 feet"], ["How tall are the players on our team?"], ["How many days are in June?", "30"], ["How many books did each listener read in June?"]], trap: [0, 1] },
    { kind: "build", what: ["How many minutes long"], who: ["are our listeners' naps?", "is this song?", "are the songs you like?", "are your showers?"], data: [[[2, 3, 3, 4, 5, 5, 6, 7, 8, 8], 3, [2, 2, 3, 3, 3, 4, 4, 5, 6, 7], [3, 4, 4, 5, 5, 5, 6, 7, 8, 8]]], cols: [[2, 3, 4, 5, 6, 7, 8]], goal: "one", units: ["minutes"], start: [0, 0], trap: [0, 2], ask: "Our lawyer wants a question with just one answer.", hint: "Which one is about a single thing?" },
    { kind: "load", tapes: [["How old is the mayor today?", "52"], ["What shoe size does each caller wear?"], ["How many inches are in a foot?", "12"], ["How many minutes did each caller wait?"]], trap: [0, 2] },
    { alt: [
      { kind: "build", what: ["How old", "How tall"], who: ["is this tree?", "is the oldest oak here?", "are the trees in our park?", "was this tree in May?"], data: [[30, 60, [10, 10, 20, 20, 20, 30, 40, 40, 50, 60], 30], [20, 50, [10, 20, 20, 30, 30, 30, 40, 40, 50, 60], 20]], cols: [[10, 20, 30, 40, 50, 60], [10, 20, 30, 40, 50, 60]], goal: "many", units: ["years", "feet"], start: [0, 0], trap: [1, 1] },
      { kind: "build", what: ["How old", "How tall"], who: ["is my dog?", "is Gary's dog?", "are the dogs in our town?", "is the mayor's dog?"], data: [[4, 10, [2, 2, 4, 4, 6, 6, 8, 8, 10, 12], 8], [20, 10, [10, 10, 15, 15, 20, 20, 20, 25, 25, 30], 30]], cols: [[2, 4, 6, 8, 10, 12], [10, 15, 20, 25, 30]], goal: "many", units: ["years", "inches"], start: [0, 0], trap: [1, 1] },
      { kind: "load", tapes: [["How many legs does this chair have?", "4"], ["How many hours did each student sleep?"], ["How old am I?", "34"], ["How old are the students in my school?"]], trap: [1, 2] },
      { kind: "load", tapes: [["How long is this pencil?", "6 inches"], ["How long are the pencils in our desks?"], ["How many states are in the US?", "50"], ["How many states has each caller visited?"]], trap: [0, 3] }] }
  ],
}));
