(() => { const D = {
  "cut": { tip: "take out words that say it twice" },
  "stronger verb": { tip: "\"went\" becomes \"raced\"" },
  "add a detail": { tip: "what kind, how many, where" },
  "split": { tip: "one long sentence becomes two" },
  "new start": { tip: "open with when, where or how" },
  "show it": { tip: "\"sad\" becomes \"her chin shook\"" } };
  KIT.piece('revisemoves', Object.assign({ spec: KSPEC("The moves a writer can make when revising, each in a box: cut, stronger verb, add a detail, split, new start, show it. Changes made to a draft are sorted into the move each one is.", "Revising a draft; naming what a revision did; choosing which move a sentence needs; cutting, strengthening verbs, adding detail, splitting run-ons, varying sentence openings, showing not telling.", D, "Reading and writing organizers", { dflt: "cut, stronger verb, add a detail, show it", params: { "cards": ["walked slowly became crept", "took out \"very very\"", "her hands shook"] }, ops: [{ "op": "drop", "card": "walked slowly became crept", "bin": 1 }, { "op": "drop", "card": "took out \"very very\"", "bin": 0 }, { "op": "drop", "card": "her hands shook", "bin": 3 }, { "op": "color", "bin": 1, "style": "sun" }] }) }, KINDS('revisemoves', D, { dflt: ["cut", "stronger verb", "add a detail", "show it"] }))); })();
