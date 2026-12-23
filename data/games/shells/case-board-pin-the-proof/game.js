// Case Board: Pin the Proof. Skill RL.3.1-1.
// Referring explicitly to the text: the right suspect is not enough; the child also pins the two notes that, put together, prove it.
// The known slip: naming the right answer without pointing to where the text says so
Sidekick.game(Sidekick.shell({
  shell: "casefile",
  title: "Case Board: Pin the Proof",
  emoji: "🦉",
  premise: "Knowing who did it is not enough. Pin the notes that prove it!",
  outro: "Point to where the text says so.",
  hint: "Which two notes, put together, point to just one person?",
  tag: "no_text_evidence",
  rounds: [
    { q: "Who borrowed the bike?", suspects: [{ e: "🧒", n: "Kim" }, { e: "👦", n: "Lee" }, { e: "👧", n: "Rosa" }], who: 1, notes: ["The bike seat was set very low.", "Kim is the shortest of the three.", "The bike is blue.", "It was a sunny day."], clues: [1, 2], trap: { who: 1, clues: [] } },
    { q: "Who watered the plants?", suspects: [{ e: "👨‍🦳", n: "Dad" }, { e: "👵", n: "Gran" }, { e: "👦", n: "Max" }], who: 3, notes: ["Small wet shoe prints led to the pots.", "Max has the smallest shoes in the house.", "The plants are ferns.", "The pots are clay."], clues: [1, 2], trap: { who: 3, clues: [] } },
    { q: "Who sent the secret note?", suspects: [{ e: "👧", n: "Ivy" }, { e: "👦", n: "Dan" }, { e: "🧒", n: "Sol" }], who: 2, notes: ["The note was written in green ink.", "Only Dan has a green pen.", "The note was folded twice.", "It was found on Monday."], clues: [1, 2], trap: { who: 2, clues: [] } },
    { q: "Who found the last puzzle piece?", suspects: [{ e: "👵", n: "Gran" }, { e: "👦", n: "Pip" }, { e: "👧", n: "Tess" }], who: 3, notes: ["The last piece was far under the couch.", "Only Tess is small enough to reach under it.", "The puzzle shows a ship.", "The box says 100 pieces."], clues: [1, 2], trap: { who: 3, clues: [] } },
    { alt: [{ q: "Who fed the fish?", suspects: [{ e: "👴", n: "Pop" }, { e: "👩", n: "Mom" }, { e: "🧒", n: "Jay" }], who: 1, notes: ["Fish food was spilled on the tall shelf.", "Only Pop can reach the tall shelf.", "The fish is orange.", "The tank hums."], clues: [1, 2], trap: { who: 1, clues: [] } }, { q: "Who left the light on?", suspects: [{ e: "👧", n: "Bea" }, { e: "👦", n: "Gus" }, { e: "👩", n: "Mom" }], who: 1, notes: ["The light was on in the art room.", "Bea was the last one painting there.", "The lamp is tall.", "It was dark outside."], clues: [1, 2], trap: { who: 1, clues: [] } }, { q: "Who moved the chair?", suspects: [{ e: "👴", n: "Pop" }, { e: "🧒", n: "Jay" }, { e: "👵", n: "Gran" }], who: 2, notes: ["The chair was pushed up to the cookie shelf.", "Jay needs a chair to reach that shelf.", "The chair is wooden.", "Cookies are sweet."], clues: [1, 2], trap: { who: 2, clues: [] } }] },
  ],
}));
