// Stage Rig: Swing It Shut. Skill 7.G.A.2-1. Build a triangle from given sides or angles, and see when it cannot be done.\n// The known slip: thinking any three lengths make a triangle, such as 3, 4 and 9.
Sidekick.game(Sidekick.shell({
  shell: "trussrig",
  title: "Stage Rig: Swing It Shut",
  emoji: "🎪",
  premise: "The Loud Librarians play tonight. Build the light trusses from bars and corners, or it stays dark.",
  outro: "Three lengths make a triangle only if any two together are longer than the third.",
  hint: "Follow the two arcs. The truss locks where they cross.",
  tag: "ignores_triangle_inequality",
  rounds: [
    { rig: "swing", base: 8, bars: [5, 6], ask: "The drummer needs light. Close a truss from bars of 8, 5 and 6." },
    { rig: "swing", base: 9, bars: [3, 4], spare: [7, 2], ask: "The singer sent bars of 9, 3 and 4. Close the truss, or trade one bar.", hint: "3 + 4 is only 7. Which spare is long enough to reach?" },
    { rig: "aim", base: 8, angles: [50, 70], trap: [40, 20], ask: "This order has no bar lengths. It wants corners of 50° and 70°.", hint: "Measure each corner up from the bar on the floor.", why: "Those are measured from straight up. Measure from the bar on the floor." },
    { rig: "swing", base: 4, bars: [10, 5], spare: [7, 2], ask: "Bars of 4, 10 and 5 for the guitar corner. Close it, or trade one.", hint: "4 + 5 is 9, and 9 cannot reach past 10. The 10 is too long." },
    { alt: [
      { rig: "swing", base: 7, bars: [3, 4], spare: [2, 5], ask: "Bars of 7, 3 and 4 for the keyboard. Close the truss, or trade one bar." },
      { rig: "swing", base: 10, bars: [5, 6], spare: [3, 4], ask: "Bars of 10, 5 and 6 for the choir. Close the truss, or trade one bar." },
      { rig: "swing", base: 9, bars: [2, 6], spare: [3, 5], ask: "Bars of 9, 2 and 6 for the tuba. Close the truss, or trade one bar." }] }
  ],
}));
