// Butterfly Garden: One Gold Dot. Skill 1.OA.C.6-3. Doubles, and doubles with one more: 6 + 7 is 6 + 6 and 1 more.
// The known slip: stops at the double (12), or goes to the next double (14).
Sidekick.game(Sidekick.shell({
  shell: "butterflygarden",
  garden: "morning",
  title: "Butterfly Garden: One Gold Dot",
  emoji: "🦋",
  premise: "Paint a dot on one wing. Pop! The other wing copies it. The gold dot has no twin.",
  outro: "Nearly twins? Use the double, then add 1 more.",
  hint: "Paint the same on both wings first. Then the gold dot is 1 more.",
  tag: "near_double_wrong_way",
  rounds: [
    { dots: [4, 5], trap: 8, ask: "Lulu is off to a party. She wants 4 and 5. How many dots?" },
    { dots: [6, 7], trap: 12, ask: "Zaza wants 6 here and 7 there. How many dots in all?" },
    { dots: [7, 7], trap: 15, ask: "Coco wants 7 and 7. She does not like gold! How many dots?" },
    { dots: [8, 7], trap: 16, ask: "Sol is in a race. She wants 8 and 7. How many dots?" },
    { alt: [
      { dots: [8, 9], trap: 16, ask: "Queen Bibi wants 8 and 9. How many dots in all?" },
      { dots: [7, 6], trap: 14, ask: "Queen Bibi wants 7 and 6. How many dots in all?" },
      { dots: [9, 8], trap: 18, ask: "Queen Bibi wants 9 and 8. How many dots in all?" }
    ] }
  ],
}));
