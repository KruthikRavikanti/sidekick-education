// Growth Check: Caption This. Skill 8.F.B.4-3. Say what the rate and the start mean in the story.
// The known slip: naming the numbers without a meaning, or mixing up which is which.
Sidekick.game(Sidekick.shell({
  shell: "growthcheck",
  title: "Growth Check: Caption This",
  emoji: "💬",
  premise: "The film has a rule but no captions. Say what each number means, then play it back.",
  outro: "The number alone is the start. The number with x is the change each time.",
  hint: "Put 0 in for x. The number that is left is the start.",
  tag: "numbers_without_meaning",
  rounds: [
    { kind: "caption", look: "cash", b: 40, m: 25, top: 200, every: "hour", say0: "dollars to show up", say1: "dollars for each hour", odd: "hours of work", story: "A plumber: y dollars for x hours. Caption both numbers." },
    { kind: "caption", look: "candle", b: 20, m: -2, top: 24, every: "hour", rule: "y = 20 − 2x", say0: "cm tall at the start", say1: "cm change each hour", odd: "hours until it is gone", story: "A candle: y cm tall after x hours. Caption both numbers." },
    { kind: "caption", look: "plant", b: 4, m: 3, top: 24, every: "week", say0: "cm tall when planted", say1: "cm more each week", odd: "weeks in the pot", story: "A plant: y cm tall after x weeks. Caption both numbers." },
    { kind: "caption", look: "battery", b: 100, m: -15, top: 100, every: "hour", rule: "y = 100 − 15x", say0: "percent when unplugged", say1: "percent change each hour", odd: "hours of video", story: "A phone: y percent after x hours. Caption both numbers." },
    { alt: [{ kind: "caption", look: "tank", b: 8, m: 5, top: 40, every: "minute", rule: "y = 5x + 8", say0: "liters in it already", say1: "liters more each minute", odd: "minutes to fill it", story: "A tub: y liters after x minutes. Caption both numbers." }, { kind: "caption", look: "cash", b: 12, m: 6, top: 50, every: "class", rule: "y = 12 + 6x", say0: "dollars to join", say1: "dollars for each class", odd: "classes in a week", story: "A gym: y dollars for x classes. Caption both numbers." }] }
  ],
}));
