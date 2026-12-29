// Turtle Trek: Hop the Clock. Skill 4.MD.A.2-3. Show a trip on an even number line and read where it ends. 60 minutes make a new hour.
// The known slip: lands on 3:75.
Sidekick.game(Sidekick.shell({
  shell: "turtletrek",
  title: "Turtle Trek: Hop the Clock",
  emoji: "🕰️",
  premise: "Kelpie the giant turtle leaps along a rope of buoys. Big hops are hours. Small hops are minutes!",
  outro: "60 minutes make a new hour. There is no 3:75!",
  hint: "Hop to the next hour first. Then hop what is left.",
  tag: "minutes_past_60",
  sky: "day",
  rounds: [
    { time: "2:30", plus: [1, 45], line: [2, 5], write: false, tag: "only_the_hours", trap: "3:30", hint: "One hour hop. Then 45 minutes in small hops.", ask: "It is 2:30. Kelpie swims 1 hour 45 minutes. When does she land?" },
    { time: "10:50", plus: [0, 25], line: [10, 12], trap: "10:75", ask: "It is 10:50. Lunch is in 25 minutes. What time is lunch?", hint: "10 minutes reach 11:00. Then 15 more." },
    { time: "1:20", minus: [0, 45], line: [12, 14], trap: "1:25", ask: "The boat came at 1:20. It took 45 minutes. When did it leave?", hint: "Go back 20 minutes to 1:00. Then 25 more." },
    { time: "3:40", plus: [2, 35], line: [3, 7], trap: "5:75", ask: "The show starts at 3:40. It lasts 2 hours 35 minutes. When is it over?", hint: "2 hours later is 5:40. 20 minutes reach 6:00." },
    { alt: [
      { time: "1:45", plus: [1, 30], line: [1, 4], trap: "2:75", ask: "It is 1:45. Kelpie naps 1 hour 30 minutes. When does she wake?" },
      { time: "7:35", plus: [0, 50], line: [7, 9], trap: "7:85", ask: "The race starts at 7:35. It takes 50 minutes. When does it end?" },
      { time: "4:50", plus: [2, 20], line: [4, 8], trap: "6:70", ask: "It is 4:50. Kelpie swims 2 hours 20 minutes. When does she land?" },
    ] },
  ],
}));
