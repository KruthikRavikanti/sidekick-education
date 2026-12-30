// Squeaky Gecko: Much Too Clean. Skill 5.NBT.A.3-1. Read and write decimals: digits, words and parts (2.063 = 2 + 0.06 + 0.003).
// The known slip: the places after the point start with "oneths", so every digit is read one place off (0.04 as 4 tenths, 47 thousandths as 0.0047).
Sidekick.game(Sidekick.shell({
  shell: "squeakygecko",
  title: "Squeaky Gecko: Much Too Clean",
  emoji: "🧽",
  premise: "Gecko washes windows, and his customers are very shy. Clean just as much as they ask for!",
  outro: "After the point come tenths, then hundredths, then thousandths. There are no oneths!",
  hint: "The first place after the point is tenths. Which place is each digit on?",
  tag: "expects_oneths",
  rounds: [
    { kind: "wash", num: "0.04", trap: "0.4", who: "seal" },
    { kind: "sign", num: "0.047", trap: "0.0047", who: "cow" },
    { kind: "tool", num: "0.35", trap: "squeegee", who: "hippo" },
    { kind: "wash", num: "2.063", trap: "2.63", who: "croc", ask: "Croc brushes 66 teeth. Clean 2.063 windows!" },
    { alt: [
      { kind: "sign", num: "0.305", trap: "0.0305", who: "pig" },
      { kind: "sign", num: "0.062", trap: "0.0062", who: "hen" },
      { kind: "sign", num: "0.218", trap: "0.0218", who: "bear" }
    ] }
  ],
  spares: [
    { kind: "wash", num: "0.07", trap: "0.7", who: "bear" },
    { kind: "sign", num: "0.09", trap: "0.009", who: "giraffe" },
    { kind: "tool", num: "0.42", trap: "squeegee", who: "pig" },
    { kind: "wash", num: "1.052", trap: "1.52", who: "hen", ask: "Hen has band practice. Clean 1.052 windows!" },
    { kind: "sign", num: "0.126", trap: "0.0126", who: "croc" },
    { kind: "tool", num: "0.208", trap: "sponge", who: "giraffe" }
  ]
}));
