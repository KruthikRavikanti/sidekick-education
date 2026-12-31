// Hot Tub Street: Gerald Breaks the Ice. Skill 6.SP.A.2-2. Clusters, empty stretches and outliers.
// The slip: taking the biggest number for the outlier, although its neighbors are right next to it.
Sidekick.game(Sidekick.shell({
  shell: "hottub",
  title: "Hot Tub Street: Gerald Breaks the Ice",
  emoji: "🧊",
  premise: "The street floats on a lake. Send Gerald the narwhal up where nobody lives and see who drifts off.",
  outro: "An outlier is far from all the others. It can be low, high or in the middle. Sometimes there is none.",
  hint: "Big does not matter. Look for a long stretch where nobody lives.",
  tag: "outlier_is_always_the_biggest",
  rounds: [
    { job: "split", homes: [3, 15, 16, 16, 17, 18, 19], axis: [1, 21], from: 19.5, ask: "The outlier wants some peace. Break the ice and let it float off." },
    { job: "split", homes: [3, 4, 4, 5, 6, 14, 15, 15, 16, 17], axis: [1, 19], from: 17.5, ask: "Is there an outlier here? Break the ice at the long empty stretch." },
    { job: "split", homes: [2, 3, 3, 4, 10, 16, 17, 17, 18], axis: [0, 20], from: 18.5, ask: "Who is far from everybody? Break the ice at every long empty stretch." },
    { job: "split", homes: [15, 5, 14, 17, 15, 16, 14], axis: [3, 19], from: 17.5, dark: true, ask: "Power cut! Find the outlier on the list and let it float off." },
    { alt: [
      { job: "split", homes: [13, 4, 20, 5, 19, 5, 21, 19], axis: [2, 23], from: 21.5, dark: true, ask: "Two clusters and one outlier. Break the ice on both sides of it." },
      { job: "split", homes: [11, 1, 10, 20, 11, 12, 10], axis: [0, 22], from: 20.5, dark: true, ask: "Two outliers on this list. Let both of them float off." },
      { job: "split", homes: [18, 10, 3, 11, 19, 2, 10, 18, 3], axis: [0, 21], from: 19.5, dark: true, ask: "Any outlier on this list? Break the ice at every long empty stretch." }] }
  ],
  spares: [
    { job: "split", homes: [2, 11, 12, 12, 13, 14, 15], axis: [0, 17], from: 15.5, ask: "The outlier wants some peace. Break the ice and let it float off." },
    { job: "split", homes: [6, 7, 7, 8, 9, 16, 17, 18, 18, 20], axis: [4, 22], from: 20.5, ask: "Is there an outlier here? Break the ice at the long empty stretch." },
    { job: "split", homes: [3, 4, 4, 5, 11, 17, 18, 19], axis: [1, 21], from: 19.5, ask: "Who is far from everybody? Break the ice at every long empty stretch." }
  ],
}));
