// Tug of War: Stretch Noodle. Skill 1.OA.D.7-3. The missing number can be anywhere: both sides must be the same amount.
// The known slip: 4 + 5 = ? + 3 gets a 9, the answer to 4 + 5.
Sidekick.game(Sidekick.shell({
  shell: "tugwar",
  title: "Tug of War: Stretch Noodle",
  emoji: "🐶",
  sky: "snow",
  premise: "Noodle is the stretchiest dog in the world. Pull his tail until both sides pull the same!",
  outro: "Look at both sides. They must be the same amount.",
  hint: "How much is the whole other side? Noodle and his friend must pull that much together.",
  tag: "writes_the_answer_to_the_first_sum",
  rounds: [
    { kind: "grow", eq: "3 + 4 = ? + 2", trap: 7, ask: "Noodle's side has a 2. How long must Noodle be?" },
    { kind: "grow", eq: "8 = ? + 2", trap: 10, ask: "One big dog pulls 8. Noodle and a 2 pull back!" },
    { kind: "grow", eq: "? + 3 = 4 + 5", trap: 1, ask: "Noodle is on the left now! How long must he be?" },
    { kind: "grow", eq: "? = 3 + 6", trap: 3, ask: "Noodle is alone against 3 + 6. Stretch him!" },
    { alt: [
      { kind: "grow", eq: "4 + 5 = ? + 3", trap: 9, ask: "Noodle has a 3 with him. How long must he be?" },
      { kind: "grow", eq: "6 = 6 + ?", trap: 6, ask: "One 6 on each side already! How long must Noodle be?" },
      { kind: "grow", eq: "? + 4 = 2 + 6", trap: 8, ask: "Noodle has a 4 with him. How long must he be?" }
    ] }
  ],
}));
