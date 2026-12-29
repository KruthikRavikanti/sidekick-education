// Beanstalk: More or Times? Skill 4.OA.A.2-3. "5 more than 8" and "5 times 8" are two very different beans.
// The known slip: uses the same operation for both.
Sidekick.game(Sidekick.shell({
  shell: "beanstalk",
  title: "Beanstalk: More or Times?",
  emoji: "🌿",
  premise: "Two pots, two orders. One bean gets a few more leaves. One gets whole copies!",
  outro: "More means add. Times as many means copies, so multiply.",
  hint: "More: one copy and some leaves. Times: only whole copies.",
  tag: "same_operation_for_both",
  sky: "dusk",
  friends: ["🐝", "🐛", "🦋", "🐸", "🐞", "🐌"],
  rounds: [
    { small: 4, more: 3, times: 3, names: ["small", "Ana", "Bo"], ask: "Small is 4. Ana's bean is 3 more. Bo's is 3 times as tall." },
    { small: 8, more: 5, times: 5, names: ["small", "Kai", "Mia"], ask: "Small is 8. Kai's bean is 5 more. Mia's is 5 times as tall." },
    { small: 6, more: 4, times: 4, first: "times", names: ["Ben", "Lu", "Sam"], ask: "Ben has 6. Lu has 4 times as many. Sam has 4 more than Ben.", hint: "Lu gets copies. Sam gets one copy and 4 leaves." },
    { small: 4, more: 8, times: 3, names: ["small", "Zoe", "Max"], ask: "Small is 4. Zoe's bean is 8 more. Max's is 3 times as tall.", hint: "Surprise! Look at both heights when you are done.", win: "4 + 8 = 12 and 3 × 4 = 12. Two ways to the same height!" },
    { alt: [{ small: 7, more: 4, times: 4, first: "times", names: ["Ed", "Joy", "Tom"], ask: "Ed has 7. Joy has 4 times as many. Tom has 4 more than Ed." }, { small: 9, more: 3, times: 3, names: ["Al", "Eve", "Sid"], ask: "Al has 9. Eve has 3 more than Al. Sid has 3 times as many." }, { small: 5, more: 6, times: 6, names: ["Jo", "Ray", "Kim"], ask: "Jo has 5. Ray has 6 more than Jo. Kim has 6 times as many." }] },
  ],
}));
