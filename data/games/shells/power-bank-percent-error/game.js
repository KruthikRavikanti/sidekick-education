// Power Bank: Percent Error. Skill 7.RP.A.3-3. Percent error compares the miss with the real value.
// The known slip: dividing by the estimate.
Sidekick.game(Sidekick.shell({
  shell: "powerbank",
  title: "Power Bank: Percent Error",
  emoji: "🎯",
  premise: "The studio guesses everything. You check how far off each guess really was.",
  outro: "Percent error = the miss ÷ the REAL number.",
  hint: "How big is the miss? Now compare it with the real number.",
  tag: "divides_by_estimate",
  rounds: [
    { guess: 50, real: 40, what: "people", trap: 20, ask: "You guessed 50 people would come. 40 came. What is the percent error?" },
    { guess: 8, real: 10, what: "miles", trap: 25, ask: "You guessed the ride was 8 miles. It was 10. What is the percent error?", win: "The miss is 2. That is 20% of the real 10." },
    { guess: 10.5, real: 10, what: "kg", trap: 50, ask: "The scale says 10.5 kg. The real weight is 10 kg. Percent error?", why: "0.5 is half of ONE kilogram. Compare it with all 10.", win: "The miss is 0.5. That is only 5% of 10." },
    { guess: 30, real: 30, what: "songs", trap: 100, ask: "You guessed 30 songs, and it was 30 songs. What is the percent error?", why: "100% would mean you missed by the whole number. Did you miss at all?" },
    { alt: [{ guess: 60, real: 75, what: "people", trap: 25 }, { guess: 90, real: 75, what: "songs", trap: 17 }, { guess: 35, real: 50, what: "miles", trap: 43 }] },
  ],
}));
