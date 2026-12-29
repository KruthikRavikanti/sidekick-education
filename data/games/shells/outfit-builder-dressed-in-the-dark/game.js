// Outfit Builder: Dressed in the Dark. Skill 7.SP.C.8-1. A compound probability is a fraction of the sample space. The known slip: adding 1/2 and 1/6 instead of finding looks with both.
Sidekick.game(Sidekick.shell({
  shell: "outfit",
  title: "Outfit Builder: Dressed in the Dark",
  emoji: "🕶",
  premise: "The power is out and the stylist grabs clothes at random. Mark the looks that fit and read the chance.",
  outro: "The chance is the looks that fit out of all looks. For two things at once, multiply. Do not add.",
  hint: "Find the row. Find the column. Where do they cross?",
  tag: "adds_the_probabilities",
  rounds: [
    { match: [["hoodie", "blazer"], ["jeans", "shorts", "tutu"]], want: [["blazer"], ["tutu"]] },
    { match: [["black", "white"], ["black", "white"]], socks: true, want: [["black"], ["black"]], hint: "Go through all 4 looks. In how many are both socks black?" },
    { match: [["black", "white"], ["black", "white"]], socks: true, odd: true, teach: 0, hint: "Left black with right white. Is there another way to mismatch?" },
    { match: [["hoodie", "puffer", "tee"], ["jeans", "skirt", "flares", "tutu"]], want: [["hoodie", "puffer"], ["skirt"]] },
    { match: [["blazer", "tee"], ["joggers", "tutu"], ["skates", "flippers"]], want: [["blazer"], ["tutu"], ["flippers"]], hint: "Follow the branches: blazer, then tutu, then flippers." },
    { alt: [{ match: [["puffer", "tee"], ["jeans", "shorts", "skirt", "flares", "joggers", "tutu"]], want: [["puffer"], ["joggers"]] }, { match: [["hoodie", "blazer", "tee"], ["jeans", "shorts", "tutu"]], want: [["tee"], ["jeans", "tutu"]] }, { match: [["hoodie", "blazer", "puffer"], ["skirt", "shorts", "flares", "joggers"]], want: [["blazer"], ["shorts"]] }] }
  ],
}));
