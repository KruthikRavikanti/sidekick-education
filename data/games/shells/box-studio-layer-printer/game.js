// Box Studio: Layer Printer. Skill 7.G.B.6-2. The volume of any right prism is its base area times its height.
// The known slip: using a rectangular side face as the base.
Sidekick.game(Sidekick.shell({
  shell: "boxstudio",
  title: "Box Studio: Layer Printer",
  emoji: "🖨️",
  premise: "Odd parcels need odd boxes. Stand each shape on its base and print it one layer at a time.",
  outro: "Any prism is its base times how tall it stands on that base.",
  hint: "The base is the end shape. It stays the same all the way through.",
  tag: "side_face_as_base",
  bench: "print",
  rounds: [
    { base: "tri", len: 10, trap: [0, 4], ask: "Triangle end 12 sq cm, length 10 cm. Print it.", hint: "Turn it so the triangle is on the bed." },
    { base: "L", len: 5, trap: [0, 3], ask: "The L end is 10 sq cm. The length is 5 cm. Print it." },
    { base: "trap", len: 4, trap: [0, 3], ask: "Base area 15 sq cm, height 4 cm. Print the prism." },
    { base: "house", len: 6, vol: 96, trap: [0, 5], ask: "This one uses 96 cubic cm of plastic. Print until it is all used.", hint: "Each layer uses 16. How many 16s are in 96?" },
    { alt: [ { base: "hex", len: 8, trap: [0, 4] }, { base: "slant", len: 9, trap: [0, 3] }, { base: "trap", len: 6, vol: 90, trap: [0, 3], ask: "This one uses 90 cubic cm of plastic. Print until it is all used." } ] }
  ],
}));
