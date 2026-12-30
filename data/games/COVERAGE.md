# Game coverage

Written by `python -m backend.games coverage`. A skill counts as covered when a game for it ships in this repo
and passes the robot. Every other skill is waiting for `python -m backend.games generate --missing`.

**1533 of 1533 skills have a game** (1619 games).

| Subject | Grade | Skills | With a game |
|---|---|---|---|
| Math | K | 62 | 62 |
| Math | 1 | 62 | 62 |
| Math | 2 | 66 | 66 |
| Math | 3 | 75 | 75 |
| Math | 4 | 70 | 70 |
| Math | 5 | 61 | 61 |
| Math | 6 | 80 | 80 |
| Math | 7 | 64 | 64 |
| Math | 8 | 68 | 68 |
| Math | Algebra 1 | 85 | 85 |
| Math | Geometry | 73 | 73 |
| Math | Algebra 2 | 49 | 49 |
| Math | Precalculus / advanced (+) | 52 | 52 |
| Reading/ELA | K | 64 | 64 |
| Reading/ELA | 1 | 71 | 71 |
| Reading/ELA | 2 | 62 | 62 |
| Reading/ELA | 3 | 71 | 71 |
| Reading/ELA | 4 | 67 | 67 |
| Reading/ELA | 5 | 64 | 64 |
| Reading/ELA | 6 | 59 | 59 |
| Reading/ELA | 7 | 52 | 52 |
| Reading/ELA | 8 | 54 | 54 |
| Reading/ELA | 9-10 | 52 | 52 |
| Reading/ELA | 11-12 | 50 | 50 |

## Who wrote them, and how

Every shipped game still waits for a person in the review page before a child can play it.
`claude-stand-in` means Claude wrote the game while standing in for the model the app will call; no live model run produced it.

| Author | Games |
|---|---|
| claude-stand-in | 1077 |
| Claude (shell) | 542 |

A game that mixes patterns across its rounds is counted under each one.

| How it is built | Games |
|---|---|
| played in a painted world | 716 |
| play pattern: fill | 433 |
| play pattern: sort | 298 |
| play pattern: pick | 150 |
| play pattern: type | 106 |
| play pattern: row | 62 |
| built by hand on the kit | 27 |
| play pattern: dial | 21 |
| play pattern: plot | 17 |
| play pattern: build | 1 |
| play pattern: line | 1 |

## Games

| Skill | Grade | Game | What the child does |
|---|---|---|---|
| `GA-K-MDR.7.3-1` Answer questions using a simple graph or sorted objects | K | 🍌 Claw Machine: Ask the Graph | Kids picked their favorite snack. Read the graph and pack the drawer! |
| `GA-K-NR.1.4-1` Identify pennies, nickels, and dimes by look | K | 🫧 Coin Wash: Who Is Under the Mud? | Raccoon's wash is full of muddy coins. Rub off the mud and see who is hiding! |
| `GA-K-NR.1.4-2` Know the name and value of each coin | K | 🪙 Coin Wash: The Coin Scale | The old scale has one coin on it. Pile up pennies until both sides are worth the same. |
| `GA-K-PAR.6.1-1` Find the unit that repeats (AB, ABB, ABC) | K | 🥁 Monster Band: Find the Loop | The monsters play the same piece again and again. Rope that piece and hear if it fits! |
| `GA-K-PAR.6.1-2` Extend and create repeating patterns with shapes and numbers | K | 🎷 Monster Band: Keep It Going | The band stops in the middle of a song! Send the right players so the beat goes on. |
| `GA-K-PAR.6.2-1` Describe the order of daily events with time words | K | 🌞 Cuckoo Village: Day by Day | Bear's day is all mixed up! Hang every picture where it belongs. Then start the day. |
| `K.CC.A.1-1` Say the counting sequence 1 to 20 without skipping | K | 🦕 Dino Parade: One to Twenty | Baby dinos hatch and march in counting order. Tap the eggs one by one. Do not skip anybody! |
| `K.CC.A.1-2` Count by ones from 20 to 100, crossing each decade | K | 🥚 Dino Parade: A New Ten | Turn two number wheels and hatch the next dino. After 9 ones comes a brand new ten! |
| `K.CC.A.1-3` Count by tens to 100 | K | 🍿 Popcorn Boxes: Count by Tens | Bear's popcorn cart fills ten at a time. Count by tens and light up the fair! |
| `K.CC.A.2-1` Start counting forward from a given number instead of 1 | K | 🐢 Dino Parade: Turtle Stones | Baby dino wants to cross the river. The turtles are stepping stones. Keep counting from where she is! |
| `K.CC.A.2-2` Count forward across a decade from a given start (e.g. from 37 to 43) | K | 🎨 Dino Parade: Paint the Tens | The rain washed off some numbers! Paint the tens back on, so the dinos count in order. |
| `K.CC.A.3-1` Recognize numerals 0 to 20 | K | 🚩 Sky Writer: Hang the Number | The plane pulls a rope of flags. Hang the number the rabbit calls! |
| `K.CC.A.3-2` Write numerals 0 to 20 | K | ✈️ Sky Writer: Smoke Numbers | Write big numbers in the sky with smoke. The whole valley is watching! |
| `K.CC.A.3-3` Match a numeral to a set of objects, including 0 for an empty set | K | 🐚 Pearl Divers: Hungry Clams | Each clam wants just as many pearls as its number says. And 0 wants none at all! |
| `K.CC.B.4-1` Touch each object exactly once while saying one number name | K | 🦆 Duck Pond Hats: One Hat Each | Every duck wants one hat. Tap each duck just once, and count them all! |
| `K.CC.B.4-2` Know the last number said tells how many are in the set | K | 🍪 Duck Pond Hats: Cookie Count | Frog bakes one cookie for each duck. Count the ducks with hats, then show him how many! |
| `K.CC.B.4-3` Understand the count stays the same no matter the order or arrangement | K | 🌬️ Duck Pond Hats: Windy Day | Whoosh! Blow the ducks around the pond. Their hats fly off. How many new hats do they need? |
| `K.CC.B.4-4` Know each next number is one more | K | 🎩 Duck Pond Hats: One More Hat | These ducks love tall hats. Each one wants one more than the last. Or one less! |
| `K.CC.B.5-1` Count up to 20 objects in a line, array, or circle | K | 🐜 Bug Picnic: Big Picnic | So many bugs came! One treat for each. Then everybody rides home on Wiggle the caterpillar. |
| `K.CC.B.5-2` Count up to 10 scattered objects by keeping track of what is counted | K | 🐜 Bug Picnic: One Treat Each | The bugs are hungry! One treat for each. Then they all ride home on Wiggle the caterpillar. |
| `K.CC.B.5-3` Count out a requested number of objects from a larger group | K | 🦔 Firefly Night: Wake Just Enough | Hedgehog wants a night light. Wake up just enough fireflies, then stop! |
| `K.CC.C.6-1` Compare groups by matching objects one to one | K | 🐜 Bug Picnic: Same on Both Blankets | The bugs want to dance! Give everybody one partner, so nobody is left over. |
| `K.CC.C.6-2` Compare groups by counting each | K | 👑 Pearl Divers: Line Them Up | Huge pearls here, tiny pearls there. Line them up one by one, then crown the clam with more! |
| `K.CC.C.6-3` Use the words more, fewer, and the same | K | 🧸 Claw Machine: More, Fewer, Same | Captain Pinch wants more ducks. No, fewer! Can the claw keep up? |
| `K.CC.C.7-1` Use counting order to tell which number is greater | K | 🐡 Pearl Divers: Counting Rope | Two puffer fish shout two numbers. Dive down the rope to the greater one. Do not trust the big fish! |
| `K.CC.C.7-2` Compare numerals by picturing the amounts | K | 🏰 Pearl Divers: Two Towers | Two numbers, two glass towers. Fill each with that many pearls, then crown the greater one! |
| `K.G.A.1-1` Name shapes seen in everyday objects | K | 📷 Shape Safari: Photo Album | Ride through the valley with a camera. Snap real things that have the right shape! |
| `K.G.A.1-2` Use position words: above, below, beside, in front of, behind, next to | K | 🐭 Hide and Squeak: Where Is the Mouse? | The cat is asleep. Put every mouse in the place on its card before she opens one eye! |
| `K.G.A.2-1` Name a shape regardless of size | K | 🦖 Shape Muncher: Big and Small | The muncher eats just one shape. Feed it every one, big or tiny! |
| `K.G.A.2-2` Name a shape regardless of orientation | K | 🐸 Shape Muncher: Any Way Up | Some shapes are turned around! Feed the muncher every one that matches. |
| `K.G.A.3-1` Tell flat shapes from solid shapes | K | 🐻 Shape Muncher: Flat or Solid | Some shapes are flat. Some are solid! Feed the muncher the right kind. |
| `K.G.A.3-2` Name common solids: cube, cone, cylinder, sphere | K | 🦖 Shape Muncher: Name the Solids | Today the muncher eats solid shapes only. A cube is not a square! |
| `K.G.B.4-1` Count sides and corners of shapes | K | 🔥 Camp Sticks: Toast Every Corner | Every corner needs one marshmallow. Every side needs one stick. How many should we bring? |
| `K.G.B.4-2` Describe how two shapes are alike and different | K | 🔎 Shape Safari: Binoculars | Two shapes sit in the binoculars. Hang each clue where it is true: on one, or on both! |
| `K.G.B.5-1` Build shapes from sticks and clay | K | 🍡 Camp Sticks: Close the Chain | Join sticks with marshmallows. Curl the chain until its two ends meet. Then it toasts! |
| `K.G.B.5-2` Draw shapes with the right number of sides | K | ⛺ Camp Sticks: Pull the Rope Tight | Make a picnic cloth from a loop of rope. Hook the corners, then pull the sides straight! |
| `K.G.B.6-1` Combine two shapes to make a new shape | K | 🧸 Block Zoo: Two Make One | The block animal has an empty tummy! Fill it with triangle blocks. |
| `K.G.B.6-2` Fill an outline with smaller shapes | K | 🐻 Block Zoo: No Holes | Use square blocks and triangle blocks. Leave no holes! |
| `K.MD.A.1-1` Name attributes like length, height, and weight | K | 🐊 Seesaw Park: Long, Tall or Heavy? | The park animals want to be measured. Pull a ribbon, lift a pole, or stack stones on the seesaw! |
| `K.MD.A.1-2` Describe several attributes of one object | K | 🪣 Seesaw Park: What Can We Measure? | Lost things sit on the old stump. Drag tools onto them. Which tools can give a number? |
| `K.MD.A.2-1` Line up ends to compare which is longer or taller | K | 🐱 Nap Time: Start at the Nose | The pet is not at the edge of the mat! Find its nose and start there. |
| `K.MD.A.2-1` Line up ends to compare which is longer or taller | K | 👑 Seesaw Park: A Fair Start | Who is the longest caterpillar? Some of them start ahead! Line them all up, then give the crown. |
| `K.MD.A.2-2` Compare weights by holding or using a balance | K | 🐘 Seesaw Park: Which Is Heavier? | The elephant pulls heavy things. The balloons lift light things. Weigh each parcel on the seesaw first! |
| `K.MD.A.2-3` Use comparison words: longer, shorter, heavier, lighter | K | 🐛 Seesaw Park: Longer or Shorter? | Stretch the caterpillars and load the seesaw. Then hang the word flags! |
| `K.MD.B.3-1` Sort objects into given categories | K | 🛰 Space Junk Sort: Keep the Rule | The planet is a mess! Throw the junk to the hungry rockets. The sign shows what each one eats. |
| `K.MD.B.3-2` Count how many are in each category | K | 🐸 Claw Machine: Count Each Column | Some prizes are still loose! Put them away, then count every column. |
| `K.MD.B.3-3` Order categories by count (most to fewest) | K | 🤖 Space Junk Sort: Which Has Most? | Throw the junk to the hungry rockets. Then crown the one that ate the most! |
| `K.NBT.A.1-1` Show a teen number as a full ten frame plus extra ones | K | ✨ Firefly Night: Teen Numbers | Catch fireflies to light the meadow. The lantern holds ten. The rest go in the jar! |
| `K.NBT.A.1-2` Write a teen number as 10 + ones (16 = 10 + 6) | K | 🏮 Firefly Night: Ten Plus Some | Dark flowers are waiting for light. Hang a lantern, then catch the rest! |
| `K.NBT.A.1-3` Build a teen number from a ten and ones | K | 📦 Moving Day: Teen Numbers | Toys on the move! Pack ten in one box. Then lay the little number on the zero and see the teen number. |
| `K.OA.A.1-1` Act out putting together and taking apart with objects or fingers | K | 🐟 Penguin Slide: Lunch on the Ice | Penguins slide on and splash off. Then it is lunch time: one fish each! |
| `K.OA.A.1-2` Show addition and subtraction with drawings | K | ✏️ Penguin Slide: Snow Drawings | Draw the penguins in the snow. Did some swim away? Cross them out! |
| `K.OA.A.1-3` Connect an action to a simple expression like 3 + 2 | K | 🧊 Penguin Slide: Bump and Break | The sign says plus? Push the ice together. Minus? Break a piece off! |
| `K.OA.A.2-1` Solve 'add to' and 'take from' problems with objects or drawings | K | 🚌 Bus Stop: Hop On, Hop Off | You drive the bus! Riders hop on and off. |
| `K.OA.A.2-2` Solve 'put together' problems (total unknown) | K | 🎭 Story Stage: Put Together | Some puppets are on stage. More are coming. Act it out and see how many there are. |
| `K.OA.A.2-3` Retell what is happening in the story before solving | K | 📖 Penguin Slide: Tell It Again | Grandma penguin tells a story. Put her pictures in the book: first, then, now! |
| `K.OA.A.3-1` Find one way to split a number into two parts with objects | K | 🦭 Bo and Flo: Share the Balls | Bo and Flo juggle on the pier. Flick the balls to them and find new ways to share! |
| `K.OA.A.3-1` Find one way to split a number into two parts with objects | K | 🦭 Seal Show: Toss the Rest | Two seals share the balls. One seal has some already. Toss the rest to the other one! |
| `K.OA.A.3-2` Find several ways to split the same number (5 = 4 + 1 = 3 + 2) | K | 🐞 Ladybug Spots: A New Way | Both wings are empty! Make the number, then make it a new way. |
| `K.OA.A.3-3` Record splits with a drawing or equation | K | 📝 Seal Show: Make a Poster | Share the balls between two seals any way you like. Then make the number cards match! |
| `K.OA.A.3-3` Record splits with a drawing or equation | K | 🦭 Bo and Flo: Light the Sign | The big sign tells the seals what to do. Turn the numbers and switch on the lights! |
| `K.OA.A.4-1` Use a ten frame to find how many more make 10 | K | 🌙 Firefly Night: Fill the Ten | The lantern shines when all ten spots are full. Catch just enough fireflies! |
| `K.OA.A.4-2` Find the number that makes 10 with any number 1 to 9 | K | 🍓 Hedgehog Roll: Ten for the Picnic | Ten plates, and Prickles has only a few berries. Roll through the rest! |
| `K.OA.A.4-2` Find the number that makes 10 with any number 1 to 9 | K | 🧀 Hide and Squeak: Ten Mice | Ten mice live here, but you only see some of them. Put out one cheese for each hiding mouse! |
| `K.OA.A.4-2` Find the number that makes 10 with any number 1 to 9 | K | 🦋 Ladybug Spots: Make Ten | Every ladybug here wants 10 spots. How many more does she need? |
| `K.OA.A.5-1` Know addition facts within 5 without counting every object | K | 🎩 Bo and Flo: Pups and the Hat | Two balls and three balls go in the magic hat. Call one pup to catch each ball! |
| `K.OA.A.5-1` Know addition facts within 5 without counting every object | K | 📯 Seal Show: Honk Honk | Honk once for every ball. But look out: big hats drop on top of them! |
| `K.OA.A.5-2` Know subtraction facts within 5 | K | 🦭 Bo and Flo: Hop Down, Bo! | Bo hops down the stairs and drops a ball with every hop. Put his pillow where he lands! |
| `K.OA.A.5-2` Know subtraction facts within 5 | K | 🥁 Seal Show: Hop Back | A seal sits high up on a drum. Hop it back down. Then guess where it will land! |
| `1.G.A.1-1` Tell defining attributes (3 sides, closed) from non-defining ones (color, size) | 1 | 🦊 Shape Muncher: The Real Ones | Careful! Some plates only look right. Feed the muncher the real ones. |
| `1.G.A.1-1` Tell defining attributes (3 sides, closed) from non-defining ones (color, size) | 1 | 👾 Teach Bobo: What Is a Triangle? | Baby monster Bobo thinks all triangles are red. You are his teacher! Feed him shapes, then test him. |
| `1.G.A.1-2` Build and draw shapes with given attributes | 1 | 🌟 Camp Sticks: Star Shapes | Draw lines from star to star. Close the shape and a star friend wakes up! |
| `1.G.A.2-1` Combine 2D shapes into a composite shape | 1 | 🎭 Shadow Puppets: Shapes in Shapes | The tent is dark and the crowd is waiting. Fill each outline with shapes and the shadow wakes up! |
| `1.G.A.2-2` Combine 3D shapes into a composite shape | 1 | 🏰 Shadow Puppets: Hidden Blocks | Luna covered her block towers with clay. Which solid blocks are hiding inside? Build them again! |
| `1.G.A.3-1` Split circles and rectangles into 2 and 4 equal shares | 1 | 🍉 Melon Ninja: Fair Shares | Hungry guests sit on springs. Slice the melon into equal shares, or somebody goes boing! |
| `1.G.A.3-2` Use words: halves, fourths, quarters, half of | 1 | 😋 Melon Ninja: Half and Quarter | Momo the monster is hungry. He only says a word: half, fourth or quarter. Slice and feed him! |
| `1.G.A.3-3` Know more equal shares means smaller shares | 1 | 🥝 Melon Ninja: The Melon Press | The melon press can cut 2, 3, 4 or more equal shares. Which cut gives a bigger share? Weigh it! |
| `1.MD.A.1-1` Order three objects by length | 1 | 🐍 Snake Salon: Line Up the Tails | Three snakes want the right couch. Pull the tails to the wall, then see who is long! |
| `1.MD.A.1-2` Compare two lengths using a third object | 1 | 🎀 Snake Salon: The Traveling Ribbon | Shh! Two snakes sleep far apart. A ribbon can travel. Find out who is longest! |
| `1.MD.A.2-1` Lay units end to end with no gaps or overlaps | 1 | 🐶 Nap Time: Squish Together | Teddy laid the pillows apart! Push them together so nobody gets cold. |
| `1.MD.A.2-2` Count the units to give a length | 1 | 💤 Nap Time: Nose to Tail | A very long pet wants to lie down! Lay pillows from its nose to its tail. |
| `1.MD.A.2-3` Use same-size units only | 1 | 🪮 Snake Salon: Fair Combs | Big combs, small combs, what a mess! Measure each snake with combs of one size. |
| `1.MD.B.3-1` Read the hour on an analog clock | 1 | 🕰 Cuckoo Village: Call the Hour | Kiki the cuckoo cannot see her own clock. Read it for her and pull the chain! |
| `1.MD.B.3-2` Read half past the hour | 1 | 🌇 Cuckoo Village: Half Past | Kiki also calls once when the long hand is half way round. Help her find half past! |
| `1.MD.B.3-3` Match analog and digital times | 1 | ⛄ Cuckoo Village: Hands and Numbers | Snow blew all the number signs off the clock houses. Hang each one back on the right clock! |
| `1.MD.C.4-1` Sort data into up to 3 categories | 1 | 🐶 Claw Machine: One Place for Everything | What a mess in the pit! Find the right column for every prize. |
| `1.MD.C.4-2` Answer how many in each and in all | 1 | 🍇 Claw Machine: Tip It All In | Tip the columns into the tray and count. But which ones does the Captain want? |
| `1.MD.C.4-3` Compare categories (how many more or less) | 1 | 🕹️ Claw Machine: Lift Off the Extras | Two columns, not the same! Lift off the extra ones to see how many more. |
| `1.NBT.A.1-1` Count to 120 from any starting number | 1 | 🧺 Dino Parade: Berry Baskets | Each new dino carries one more berry. Ten berries fill a basket. Ten baskets fill a crate! |
| `1.NBT.A.1-2` Read and write numerals to 120 | 1 | ☁️ Sky Writer: Park on the Zeros | Slide a gold cloud onto a big white one. Can the valley read your number? |
| `1.NBT.A.1-3` Represent a number of objects with a numeral | 1 | 🪿 Sky Writer: Flocks of Ten | Geese fly in flocks of ten. Land them on the clouds and the plane writes how many! |
| `1.NBT.B.2-1` Think of 10 ones as one ten | 1 | 🚚 Moving Day: Same Toys, Fewer Boxes | Sam's truck broke down! Carry all the toys to your truck. It has room for one box fewer, but nobody may stay there. |
| `1.NBT.B.2-2` Know 11 to 19 are a ten and some ones | 1 | 🌟 Firefly Night: Digit Lights | Two digits glow in the sky. Give each one the light it is worth! |
| `1.NBT.B.2-3` Know 10, 20, ..., 90 are groups of tens with 0 ones | 1 | 📦 Popcorn Boxes: Tens and No Ones | Here comes the popcorn! Set out the boxes before it pours, or it will flood. |
| `1.NBT.B.2-4` Name the value of each digit in a two-digit number | 1 | 🐸 Hotel Elevator: Find the Room | Take the snack to the right room! The first digit is the floor. |
| `1.NBT.B.3-1` Compare tens first, then ones | 1 | 🦊 Digit Duel: Tens First | A duel on the beach! Send two of your three cards to beat Rex the dinosaur. |
| `1.NBT.B.3-2` Use the symbols >, =, < correctly | 1 | 🐊 Croc Canal: Open Wide! | Pickle is a baby croc with no teeth yet. Open her mouth to the bigger pile of fish! |
| `1.NBT.C.4-1` Add a two-digit and a one-digit number | 1 | 🐝 Honey Hive: Bring the Bees Home | Bedtime at the hive! Lead a line of sleepy bees home and give every one a bed. |
| `1.NBT.C.4-2` Add a two-digit number and a multiple of 10 | 1 | 🐻 Hotel Elevator: Add the Tens | Add tens by riding up the floors! |
| `1.NBT.C.4-3` Compose a new ten when ones add to 10 or more | 1 | 📦 Moving Day: Pack Ten | The toys are moving into a giant tree house! Pack ten loose toys in a box. Then make the number for the truck. |
| `1.NBT.C.4-4` Explain the strategy with models or drawings | 1 | 🍯 Honey Hive: Tuck In Ten | Some bees will not go to bed. Send them in, and pull a blanket over every ten! |
| `1.NBT.C.5-1` Find 10 more than a two-digit number without counting | 1 | 🔔 Hotel Elevator: Ten More, Ten Less | Ten rooms on every floor! Up one floor is 10 more. |
| `1.NBT.C.5-2` Find 10 less than a two-digit number | 1 | 🐻 Honey Hive: Ten to Hum | Mumble the bear cannot sleep. He needs exactly 10 bees to hum for him! |
| `1.NBT.C.6-1` Subtract tens from tens (70 - 30) | 1 | 🎪 Popcorn Boxes: Munch the Tens | Hungry friends eat whole boxes. Work out how much popcorn is left! |
| `1.NBT.C.6-2` Relate tens subtraction to single-digit facts | 1 | 🐭 Popcorn Boxes: Mouse and Bear | Mouse has single pieces. You have whole boxes. Do the same trick with tens! |
| `1.OA.A.1-1` Solve add-to and take-from problems with the result unknown | 1 | 🎭 Story Stage: What Happens Next? | A puppet show! Read the tiny story and act it out. |
| `1.OA.A.1-2` Solve problems with the change or start unknown (5 + ? = 12) | 1 | 🌨️ Penguin Slide: Under the Snow Cloud | A snow cloud hides part of the story. Slide penguins on or off to find it! |
| `1.OA.A.1-3` Solve compare problems (how many more, how many fewer) | 1 | 🎭 Story Stage: How Many More? | It is a dance! Whoever has no partner dances with a broom. How many brooms? |
| `1.OA.A.1-4` Write an equation with a symbol for the unknown | 1 | 🧱 Penguin Slide: The Ice Brick Story | Build the story with ice bricks. The cloud goes where nobody knows the number! |
| `1.OA.A.2-1` Add three numbers with a sum up to 20 | 1 | ⛄ Snowball Roll: Hat on Top | Three friends rolled snowballs. How tall is the snowman? Get the hat ready! |
| `1.OA.A.2-1` Add three numbers with a sum up to 20 | 1 | 🦔 Hedgehog Roll: Three Patches | Draw a path through the berries. Prickles rolls along and they all stick! |
| `1.OA.A.2-2` Look for a pair that makes 10 first | 1 | ✨ Snowball Roll: Find the Ten | Roll two snowballs together. A pair that makes 10 turns to gold! |
| `1.OA.B.3-1` Switch the order of addends (3 + 8 = 8 + 3) | 1 | 🚩 Seal Show: Swap Places | 8 balls and 3 balls make a row of 11. Swap the seals. Where will the new row end? |
| `1.OA.B.3-1` Switch the order of addends (3 + 8 = 8 + 3) | 1 | 🦭 Bo and Flo: Twirl the Baton | Flo wants a baton just like Bo's, but hers starts at the other end. Build it, then twirl! |
| `1.OA.B.3-2` Group addends to make tens (2 + 6 + 4 = 2 + 10) | 1 | ☃️ Snowball Roll: Twin Snowmen | This snowman has three balls. Build his twin with only two! |
| `1.OA.B.3-3` Know subtraction is not commutative | 1 | 💦 Goat Climb: Splash or Flower | The same two cards can lead to a flower, or right into the pond! |
| `1.OA.B.4-1` Solve 10 - 8 by thinking 8 + ? = 10 | 1 | 🪜 Goat Climb: Ladder to the Kid | A little goat is stuck on a high ledge. Build a ladder just long enough! |
| `1.OA.B.4-2` Use fact families to check answers | 1 | 🧮 Seal Show: Number Family | Three numbers, one family. Find the whole and its two parts, and four facts light up! |
| `1.OA.B.4-2` Use fact families to check answers | 1 | 👑 Bo and Flo: Family Photos | It is photo day and the seal family stands in a muddle. Swap them until every photo is true! |
| `1.OA.C.5-1` Count on from the larger addend | 1 | 🍎 Goat Climb: Count On Up | There is an apple on the mountain! Put the goat on a ledge and hop up to it. |
| `1.OA.C.5-2` Count back to subtract small numbers | 1 | 🏡 Goat Climb: Hop Back Down | The goat is up high and wants to go home. Count each hop on the way down! |
| `1.OA.C.6-1` Add and subtract within 10 fluently | 1 | 🌰 Acorn Catapult: Load and Launch | Zip wants the snack in the floating log. Every acorn throws her one step. Park the log where she will land! |
| `1.OA.C.6-2` Make ten to add (8 + 6 = 8 + 2 + 4) | 1 | 🚌 Bus Stop: Fill the Bottom Deck | Ten seats downstairs. The rest ride on top! |
| `1.OA.C.6-3` Use doubles and near doubles (6 + 7 = 6 + 6 + 1) | 1 | 🦋 Butterfly Garden: One Gold Dot | Paint a dot on one wing. Pop! The other wing copies it. The gold dot has no twin. |
| `1.OA.C.6-3` Use doubles and near doubles (6 + 7 = 6 + 6 + 1) | 1 | 🦋 Butterfly Twins: Double and One | Stamp a double on her wings. Add the one dot that has no twin. How many flowers wake up? |
| `1.OA.C.6-4` Use known facts to subtract (13 - 4 = 13 - 3 - 1) | 1 | 🚌 Bus Stop: Top Deck First | The bus is packed. The top deck gets off first! |
| `1.OA.D.7-1` Know = means 'the same amount as' | 1 | 🐶 Tug of War: The Same Pull | Very long dogs, one rope and a bubble bath. Make both sides pull the same, or somebody gets wet! |
| `1.OA.D.7-2` Judge equations true or false (6 = 6, 5 + 2 = 2 + 5) | 1 | 🦋 Tug of War: Still or Splash? | Butterflies nap on ropes that stay still. Find the ropes where both sides pull the same! |
| `1.OA.D.7-3` Read equations written in different formats | 1 | 🐶 Tug of War: Stretch Noodle | Noodle is the stretchiest dog in the world. Pull his tail until both sides pull the same! |
| `1.OA.D.7-3` Read equations written in different formats | 1 | 🐸 Whale Band: Same on Both Sides | Two frogs here, two frogs there. Both sides must pull the same, or it is bath time! |
| `1.OA.D.8-1` Find the unknown in a + ? = c | 1 | 🐞 Ladybug Spots: How Many More? | One wing has its spots. Give the other wing the rest! |
| `1.OA.D.8-1` Find the unknown in a + ? = c | 1 | ⚖️ Treasure Scale: Missing Coins | Captain Clawdia drinks her tea on a beam. Keep it level and find the hidden coins! |
| `1.OA.D.8-2` Find the unknown in ? - b = c | 1 | 🚩 Goat Climb: Where Did It Start? | You see where the goat landed. Can you find the ledge it jumped from? |
| `GA-1-MDR.6.3-1` Identify the quarter and its value | 1 | 🛁 Coin Wash: The Quarter's Bath | The quarter wants a bubble bath. It needs 25 cents of bubbles, and not one less! |
| `GA-1-MDR.6.3-2` Compare values of pennies, nickels, dimes, quarters | 1 | 🦆 Coin Wash: Water Stairs | Each jet shoots water as high as its coin is worth. Line them up so your bath toy can climb! |
| `GA-1-PAR.3.1-1` Predict what comes later in a repeating pattern | 1 | 🌟 Monster Band: Who Plays Beat 8? | A spotlight shines far down the road. Fold the road and find out who will stand in it! |
| `GA-1-PAR.3.2-1` Describe how a pattern grows or shrinks | 1 | 🏰 Stair Castle: What Is the Step? | Dot is too little to fly, so she needs stairs! Find the step that fits every tower. |
| `GA-1-PAR.3.2-2` Extend skip-counting patterns forward and backward | 1 | 🧱 Stair Castle: Keep Climbing | The stairs stop too soon! Build the next towers so Dot can keep hopping, up or down. |
| `2.G.A.1-1` Identify triangles, quadrilaterals, pentagons, hexagons, and cubes | 2 | 🐢 Shape Safari: Paint the Tortoise | The tortoise wants a new coat for her photo. Paint the plates that match each paint pot! |
| `2.G.A.1-2` Draw shapes with a given number of angles or faces | 2 | 🔷 Shape Workshop: Count the Sides | Stretch a band round the pegs and make a shape pet! |
| `2.G.A.2-1` Partition a rectangle into rows and columns of same-size squares | 2 | 🐧 Penguin Pool: Rows and Columns | Swim class starts soon! Pull lane ropes so every penguin gets a square of the same size. |
| `2.G.A.2-2` Count to find the total number of squares | 2 | ❄️ Penguin Pool: Tiles Under the Snow | Snow hides the pool floor. Only the first row and the first column peek out. How many tiles does it take? |
| `2.G.A.3-1` Split circles and rectangles into 2, 3, or 4 equal shares | 2 | 🪟 Stained Glass: Equal Panes | The castle hall is dark. Lay lead strips so every mouse gets the same patch of light! |
| `2.G.A.3-2` Describe shares with halves, thirds, fourths, a third of | 2 | 🎨 Stained Glass: Paint a Third | Blaze gets orders with one word: half, a third, a fourth. Set the panes and paint the right share! |
| `2.G.A.3-3` Know a whole is 2 halves, 3 thirds, 4 fourths | 2 | 🍊 Melon Ninja: Whole Again | Oops! The ninja sneezed and the melons fell apart. Put the slices back until each melon is whole. |
| `2.G.A.3-4` Know equal shares of the same whole can look different | 2 | 🔷 Stained Glass: Same Amount, New Shape | A piece fell out of the window! Find glass that is just as much, even if it looks different. |
| `2.MD.A.1-1` Choose a ruler, yardstick, meter stick, or tape | 2 | 📏 The Giant's Shoe Shop: The Right Tool | The giant must measure a pencil, a door and a hallway. Hand him the right tool, please! |
| `2.MD.A.1-2` Start measuring at 0 | 2 | 🐲 Dragon Daycare: Nose to Tail | Every baby dragon needs a bed that is just right. Measure from nose to tail! |
| `2.MD.A.1-2` Start measuring at 0 | 2 | 🥪 Sub Shop: Measure the Cut | It is the lunch rush at the sub shop. Cut every sub to just the length each customer asks for. |
| `2.MD.A.2-1` Measure the same object in two units | 2 | 🥾 The Giant's Shoe Shop: Same Boot, Two Numbers | One boot, two ways to measure. Did the boot grow? Lay the pieces and find out! |
| `2.MD.A.2-2` Explain why a smaller unit gives a bigger number | 2 | 🔍 The Giant's Shoe Shop: The Shoe Shrinker | A machine makes shoes bigger or smaller. How many will fit on the red carpet? |
| `2.MD.A.3-1` Use benchmark lengths (an inch, a foot, a meter) | 2 | 📎 The Giant's Shoe Shop: Made to Size | A paper clip of 1 foot? Set the unit for every order and see how big it comes out! |
| `2.MD.A.3-2` Estimate in inches, feet, centimeters, and meters | 2 | 🎯 The Giant's Shoe Shop: Let the Tape Fly | Guess how long it is, wind up the tape and let go. Watch out for the big nose! |
| `2.MD.A.4-1` Measure two objects and find the difference | 2 | 🧣 Snake Salon: The Extra Scarf | The short snake wants to be as long as her friend. Knit a scarf for the extra part! |
| `2.MD.A.4-2` Express the difference in a standard unit | 2 | 🍌 Snake Salon: The Hair Order | The hair machine needs a number and a unit. Forget the unit and you get bananas! |
| `2.MD.B.5-1` Solve add and subtract length problems with same units | 2 | 🚒 Fire Rescue: Longer or Shorter | Hiccup the baby dragon has the hiccups. Hic! Every hic makes fire. Bring him a drink of water! |
| `2.MD.B.5-2` Use drawings like rulers to solve | 2 | 🐘 Tightrope Circus: Big Jumps | Ella jumps along the rope. Big jumps are 10, small jumps are 1. Where does she land? |
| `2.MD.B.6-1` Place whole numbers on a number line with equal spacing | 2 | 🚩 Tightrope Circus: Even Flags | Uneven flags make the rope wobble! Hang every number on its own spot. |
| `2.MD.B.6-2` Show sums and differences as jumps on a number line | 2 | 🚂 Train Trip: Count the Jumps | Ride the train to the big city. At every stop, work out where the train or its load should end up. |
| `2.MD.C.7-1` Read the minute hand in 5-minute steps | 2 | 🕰️ Clock Tower: Count by Fives | The town clock has stopped and the shops are asleep. Set the clock right to wake them up. |
| `2.MD.C.7-2` Use a.m. and p.m. | 2 | 🌗 Plan the Day: AM or PM? | Every clock time comes twice a day. Carry each thing to the right one, or it is pancakes in the bath! |
| `2.MD.C.8-1` Know the value of pennies, nickels, dimes, quarters, and dollar bills | 2 | 🚙 Coin Wash: Pay for the Wash | Muddy cars are lined up. Pay the exact price with the exact number of coins! |
| `2.MD.C.8-2` Count a mix of coins | 2 | 🐷 Piggy Bank: Exact Change | Ka-Ching the cash register eats exact prices only. Too few pennies? Crack a dime with the hammer! |
| `2.MD.C.8-3` Solve money word problems with $ and cents | 2 | 💵 Piggy Bank: Break a Dollar | Bigger toys, bigger prices! Your piggy bank has dollars now. Ka-Ching still eats exact prices only. |
| `2.MD.D.10-1` Draw a picture graph and a bar graph with up to 4 categories | 2 | 📊 Pet Vote: Build the Graph | The pets are voting! Pull up a seat for every voter. |
| `2.MD.D.10-2` Solve put-together, take-apart, and compare problems from a graph | 2 | 🍦 Ice Cream Truck: The Extra Scoops | The truck lost its song! Read the ice cream towers, serve the right scoops, and bring the notes back. |
| `2.MD.D.9-1` Measure several objects to the nearest unit | 2 | 💤 Snake Salon: Bedtime for Babies | Five wiggly babies need a bed. Measure each one and put it over its number! |
| `2.MD.D.9-2` Show the data on a line plot | 2 | 🐲 Dragon Daycare: Growth Chart | Baby dragons hatch and lie down along the ruler. Carry each one to its length on the growth chart! |
| `2.NBT.A.1-1` Think of 10 tens as one hundred | 2 | 🚀 Rocket Fuel: Ten Tens | A sleepy rocket needs fuel. Pull the tens into the tank and push ten of them over! |
| `2.NBT.A.1-2` Know 100, 200, ..., 900 are hundreds with no tens or ones | 2 | 🛷 Popcorn Boxes: Crates of 100 | Ten boxes fill a crate. Load the sled for the next town with nothing loose! |
| `2.NBT.A.1-3` Name the value of each digit in a 3-digit number | 2 | 🛰️ Rocket Fuel: Same Digits, New Places | Three missions use the same three digits. The fuel is different every time. Why? |
| `2.NBT.A.1-4` Understand zero as a placeholder (406) | 2 | 🚀 Rocket Fuel: Hundreds, Tens, Ones | A rocket has three tanks: hundreds, tens and ones. Load exactly what mission control asks for. |
| `2.NBT.A.2-1` Count by ones within 1000 across hundreds | 2 | 🌋 Dino Parade: Lava Wheels | Big dinos hatch by the volcano. Turn the stone wheel, and carry the hot balls to the next wheel! |
| `2.NBT.A.2-2` Skip-count by 5s, 10s, and 100s | 2 | 🔔 Domino Night: Skip-Count Clatter | Stand up dominoes by 5s, 10s and 100s. Push the first one and watch! |
| `2.NBT.A.2-2` Skip-count by 5s, 10s, and 100s | 2 | 🚂 Mile Markers: Count by Tens | The night train is wound up. There is a post every 10 miles. Where will it stop? |
| `2.NBT.A.3-1` Read and write numerals to 1000 | 2 | 🪪 Agent ID Lab: Stack the Cards | Every agent has a secret number. Stack the see-through cards to make it! |
| `2.NBT.A.3-2` Write numbers in word form | 2 | 🎙️ Agent ID Lab: Say the Name | The door only opens for a voice. Put the right words on the tape! |
| `2.NBT.A.3-3` Write numbers in expanded form (352 = 300 + 50 + 2) | 2 | 🔎 Agent ID Lab: Pull It Apart | A number is hiding its zeros! Pull each card long to find them. |
| `2.NBT.A.4-1` Compare hundreds, then tens, then ones | 2 | 🏆 Digit Duel: Beat the Rival | Rex the dinosaur sends a number into the ring. Build a bigger one and he gets a pie! |
| `2.NBT.A.4-2` Use >, =, < correctly | 2 | 🚢 Croc Canal: Load the Boat | Pickle's mouth is stuck! Load the other boat with fish until the sign is true. |
| `2.NBT.B.5-1` Add two-digit numbers using place value | 2 | 🍬 Candy Factory: Pack a Box | Two candy orders come in at once. A box holds 10. Sweep the candies in, then write the label. Pockets the raccoon takes what is not on it! |
| `2.NBT.B.5-2` Subtract two-digit numbers using place value | 2 | 🍬 Candy Factory: Open a Box | Hungry customers! Fill each bag with what they ask for. Too few loose candies? Turn a box upside down: ten tumble out. |
| `2.NBT.B.5-3` Use the relationship of addition and subtraction to check | 2 | 📽️ Rewind Room: Back to the Start | He jumped back and landed on THE END. Is that true? Rewind the film! |
| `2.NBT.B.6-1` Add three or four two-digit numbers | 2 | 🍭 Candy Factory: Three Orders | A busy day! Many candy orders come in at once. Pack every ten and write the label. Pockets the raccoon is watching! |
| `2.NBT.B.6-2` Use properties to choose an easy order | 2 | 🛷 Snowball Roll: Easy Pair First | Load the sled for a night ride. A pair that ends in 0 rides smoothly! |
| `2.NBT.B.7-1` Add 3-digit numbers, composing tens and hundreds | 2 | 🏙 Toy Skyline: Snap and Stack | Mayor Duck is building a toy city. Click the blocks together and find each house number! |
| `2.NBT.B.7-2` Subtract 3-digit numbers, decomposing tens and hundreds | 2 | 🍭 Candy Factory: Open a Case | Big orders today! A case is ten boxes, a box is ten candies. Sometimes a whole shelf is empty. Then tip out a bigger one. |
| `2.NBT.B.7-3` Show the work with models and drawings | 2 | ⚙ Toy Skyline: The Trade Machine | Ten bricks go in, one row comes out. Burp! Find out what the little 1 really is. |
| `2.NBT.B.8-1` Add or subtract 10 to a 3-digit number | 2 | 🛰️ Rocket Fuel: Ten More, Ten Less | Mission control keeps changing the fuel by ten. Say what the gauge will read, then watch the pump prove it. |
| `2.NBT.B.8-2` Add or subtract 100 to a 3-digit number | 2 | 🎈 Honey Hive: A Hundred on the Move | Moving day by balloon! A whole hive has 100 bees. Move exactly one hundred. |
| `2.NBT.B.9-1` Explain a strategy using place value | 2 | 🏗 Toy Skyline: Show the Mayor | Mayor Duck asks: how does it work? Do not tell him. Show him with the crane! |
| `2.NBT.B.9-2` Explain a strategy using properties of operations | 2 | 🧣 Snowball Roll: Move the Snow | Move snow from one pile to the other. The total never changes! |
| `2.OA.A.1-1` Solve one-step problems with all unknown positions | 2 | ⛏️ Story Mole: Dig the Answer | Digby the mole digs stories! Find the tunnel that is missing and dig until the ends meet. |
| `2.OA.A.1-2` Solve two-step problems | 2 | 🦝 Hedgehog Roll: The Raccoon Gate | Berries stick to Prickles, but every way home goes past a hungry raccoon! |
| `2.OA.A.1-2` Solve two-step problems | 2 | 🎭 Story Stage: Two-Part Story | This show has two parts. Act out both! |
| `2.OA.A.1-3` Draw a bar or tape diagram to show the story | 2 | 🗺️ Story Mole: Draw the Map | Every story needs a map! Hang all of them on the long tunnel and the parts below. Then dig the ?. |
| `2.OA.A.1-4` Write equations with a symbol for the unknown | 2 | 🪨 Story Mole: Write It in Stone | Hang stones on the roots to write the story as one line. The ? stands for what nobody told us! |
| `2.OA.B.2-1` Recall sums of two one-digit numbers | 2 | 🌷 Butterfly Garden: Home to Bed | Bedtime in the garden! Every butterfly has a flower with her total. Tap her and a dot hops over. |
| `2.OA.B.2-1` Recall sums of two one-digit numbers | 2 | 🫐 Butterfly Twins: Tip to Ten | Tip the wings and the berries roll. Then stretch Boing until every berry has a seat! |
| `2.OA.B.2-2` Use mental strategies to subtract within 20 | 2 | 🍄 Acorn Catapult: Bounce at Ten | Zip has to go back a long way. There is a bouncy mushroom at ten. Boing! Where does she land? |
| `2.OA.C.3-1` Pair objects to decide odd or even | 2 | 🧦 Laundry Day: Odd or Even? | The penguins have cold feet! Pair up the socks. Does one foot stay cold? |
| `2.OA.C.3-2` Write an even number as a sum of two equal addends | 2 | 🧺 Laundry Day: Two Twins | Caterpillar twins grow one piece for every sock. Make them just as long as each other! |
| `2.OA.C.3-3` Use the ones digit to tell odd or even | 2 | 🎻 Butterfly Garden: The Meadow Ball | The meadow ball begins! Dots dance in pairs. Send a gold partner to every odd number. |
| `2.OA.C.3-3` Use the ones digit to tell odd or even | 2 | 🌙 Butterfly Twins: Moonlight Ball | The guests dance in twos. If one is left alone, Boing must dance! Which digit tells you? |
| `2.OA.C.4-1` Find the total in an array up to 5 by 5 | 2 | 🎺 Marching Band: One for Every Mouse | Main Street is asleep. Give every mouse something to play, then wake the whole street up! |
| `2.OA.C.4-2` Write the total as a sum of equal addends | 2 | 🥁 Marching Band: Drums That Add | The band is fast asleep. One drum wakes one row. Hang the right drums and march! |
| `GA-2-GSR.7.2-1` Find a line that splits an object into matching halves | 2 | ❄️ Paper Snowflakes: Fold to Match | Turn the thread and fold the paper. If both sides match, snip! It opens into lace. |
| `GA-2-PAR.4.1-1` Create number patterns that add or subtract the same amount | 2 | 👷 Stair Castle: Build Your Own | You are the builder! Pick a step and use it every time, up or down. Will Dot make it? |
| `GA-2-PAR.4.1-2` Explain the rule of a pattern | 2 | 🔧 Stair Castle: The Crooked Tower | Oh no, one tower is crooked! Say the rule with the flag, then fix the tower that breaks it. |
| `3.G.A.1-1` Know rhombuses, rectangles, and squares are quadrilaterals | 3 | 🔷 Shape Workshop: Square Corners | The robot is picky! It wants pets with just the right corners and sides. |
| `3.G.A.1-1` Know rhombuses, rectangles, and squares are quadrilaterals | 3 | 🦏 Shape Safari: Whose Net Is It? | Rhino collects rectangles. Rabbit collects rhombuses. Squirrel collects squares. Make each net for the right ones! |
| `3.G.A.1-1` Know rhombuses, rectangles, and squares are quadrilaterals | 3 | 🟦 Teach Bobo: Squares, Too! | Bobo goes to big school. He thinks a rectangle must be long and short. Is a square allowed in? |
| `3.G.A.1-2` Draw quadrilaterals that are not in those categories | 3 | 🐵 Shape Safari: The Net Nobody Owns | Three rangers collect squares, rectangles and rhombuses. Stretch a net that none of them can claim! |
| `3.G.A.2-1` Partition a shape into parts with equal area | 3 | 🧩 Stained Glass: Equal Area Mosaic | Every color gets the same area of glass. The parts may be long, bent or zigzag! |
| `3.G.A.2-2` Name each part as a unit fraction of the whole | 3 | 🏷️ Stained Glass: Name the Pane | Every pane needs a name plate. Stamp copies of the red pane. How many fill the window? |
| `3.MD.A.1-1` Tell and write time to the nearest minute | 3 | 🚂 Cuckoo Village: The Minute Train | The board at the little station is stuck. Write the exact time so the goat gets his train! |
| `3.MD.A.1-2` Find elapsed time in minutes | 3 | 🥖 Bakery Oven: How Long? | Customers are coming to pick up their orders. Set the oven timer so each bake is golden right when they arrive. |
| `3.MD.A.1-3` Solve time problems with a number line | 3 | 🚉 Station Dispatcher: Hop the Time Line | The toy train is wound up, and the station has legs. Work out where each train will stop. |
| `3.MD.A.2-1` Estimate and measure in grams, kilograms, and liters | 3 | 🐘 Elephant Spa: Gram, Kilogram, Liter | Peaches the elephant weighs her guests and fills their baths. Guess first, then let go! |
| `3.MD.A.2-2` Solve one-step problems with mass and volume | 3 | 🛁 Elephant Spa: Bath Time Stories | Big baths, small guests! Help Peaches balance, pour and share. Then watch the water. |
| `3.MD.B.3-1` Draw a scaled bar graph (each square = 5) | 3 | 📊 Pet Vote: Two Votes a Square | So many voters! Two of them share a bench, so one square is 2 votes. |
| `3.MD.B.3-2` Read a scaled picture graph with half symbols | 3 | 🍨 Ice Cream Truck: What a Scoop Means | One scoop is not one kid! Check the key, then pack one cone for every kid in line. |
| `3.MD.B.3-3` Answer how many more and how many less from a graph | 3 | 🚐 Ice Cream Truck: Catch Up | The short tower wants to be as tall! Send the right number of kids, then watch it grow. |
| `3.MD.B.4-1` Read a ruler to the nearest half and quarter inch | 3 | 🐲 Dragon Daycare: Half Inches | Camping with baby dragons! Some of them end between two numbers. Measure to the half inch. |
| `3.MD.B.4-1` Read a ruler to the nearest half and quarter inch | 3 | 🥪 Sub Shop: Half Inches | The snack-size subs are back. These customers order by the half inch, so watch the small marks. |
| `3.MD.B.4-2` Show measurements on a line plot | 3 | 🪲 Beetle Museum: Back to Bed | The beetles got loose at night! Put every beetle back above its length before the doors open. |
| `3.MD.C.5-1` Know a unit square has one square unit of area | 3 | 🧊 Penguin Pool: Square Units | Dig pools out of the ice! Each square of ice is one square unit. How much floor is inside? |
| `3.MD.C.5-2` Cover a figure with n unit squares with no gaps or overlaps | 3 | 💦 Penguin Pool: No Holes, No Overlaps | Somebody threw the tiles in a hurry! Slide them until the pool holds water. |
| `3.MD.C.6-1` Count unit squares to find area | 3 | 🐑 Fence the Farm: Count the Squares | The pen needs grass all over, also under the napping animals. Fill every square! |
| `3.MD.C.6-2` Use square cm, m, in, ft | 3 | 🪧 Penguin Pool: Say the Square | Every floor needs a sign. Lay the tiles, then hang the number and the right words! |
| `3.MD.C.7-1` Tile a rectangle and show area = side x side | 3 | 🖼️ Art Gallery: Rows and Columns | You run an art gallery. Pull the paint roller and make what each visitor wants. They love it so much, they jump in! |
| `3.MD.C.7-2` Multiply side lengths to find area in word problems | 3 | 🐑 Fence the Farm: Grass for the Pen | The pen is bare dirt! Bring one square of grass for every square inside. |
| `3.MD.C.7-3` Use area to show the distributive property | 3 | 🧶 Magic Carpet Loom: Split and Sew | Lulu the llama weaves flying carpets. Snip them, sew them, and fill every seat! |
| `3.MD.C.7-4` Find area of L-shapes by splitting into rectangles | 3 | 🏰 Magic Carpet Loom: L-Shaped Floors | These cloud rooms are shaped like an L. Cover each floor with two carpets, with no double layer! |
| `3.MD.D.8-1` Find perimeter by adding side lengths | 3 | 🐑 Fence the Farm: All the Way Round | The animals want out! Pull a fence all the way round the pen. |
| `3.MD.D.8-2` Find an unknown side from the perimeter | 3 | 🐑 Sheepdog Rope: The Missing Side | Biscuit runs a rope round the sheep. Pull the wall until the rope closes just right! |
| `3.MD.D.8-3` Show rectangles with the same perimeter can have different areas | 3 | 🪿 Cape Shop: Beat the Goose | Baron Goose jumps too! Same gold trim, but who has more cloth? More cloth floats longer. |
| `3.MD.D.8-3` Show rectangles with the same perimeter can have different areas | 3 | 🌿 Sheepdog Rope: Same Rope, More Grass | One rope can make long pens and fat pens. Pull the wall and watch the grass change! |
| `3.NBT.A.1-1` Find the two tens or hundreds a number is between | 3 | ⛰️ Mountain Road: Nearest Hundred | Bigger hills, muddy valleys at the hundreds! Put the hay where the car will roll. |
| `3.NBT.A.1-2` Use the halfway point to decide which is closer | 3 | ⛰️ Mountain Road: Nearest Ten | The valleys are full of mud! Put soft hay where the car will roll. |
| `3.NBT.A.1-3` Use a number line to show rounding | 3 | 🛞 Tightrope Circus: Roll to the Nearer Side | The rope is a hill. Which side will Ella roll down to? Put the pillow there! |
| `3.NBT.A.2-1` Add 3-digit numbers with regrouping | 3 | 💎 Dwarf Mine: Full Crates | Tip the carts and hear the gems fall! Ten gems fill a crate. |
| `3.NBT.A.2-2` Subtract 3-digit numbers with regrouping, including across zeros | 3 | 🔥 Oven Heat: How Much Hotter? | The oven is warm. The recipe wants it hotter! Chip the beaver eats the wood you do not need. |
| `3.NBT.A.2-3` Use the relationship of addition and subtraction to check | 3 | 🎞️ Rewind Room: Find the Frame | Did he forget a jump? Rewind the film jump by jump and catch it! |
| `3.NBT.A.3-1` Think of 9 x 80 as 9 x 8 tens | 3 | 🚂 Ferris Wheel: Trains of Ten | Every car holds ten riders! Pull the trains longer, then slide the number to its place. |
| `3.NBT.A.3-2` Use place value to explain the product | 3 | 🎢 Ferris Wheel: Ten Tens | Ten cars of ten fill one big wheel. Send the trains up and spin the number! |
| `3.NF.A.1-1` Know 1/b is one of b equal parts of a whole | 3 | 🍫 Chocolate Bar: Equal Pieces | A friend wants ONE fair piece. Cut the bar into equal pieces first. |
| `3.NF.A.1-2` Know a/b is a copies of 1/b | 3 | 🍫 Chocolate Bar: A Fair Piece | Make your own chocolate, cut it up, and share. Watch out for moustaches! |
| `3.NF.A.1-3` Identify the whole for a fraction | 3 | 🍋 Melon Ninja: Half of What? | A giant melon and a baby melon. Cut the same fraction off both, then find the melon a piece came from. |
| `3.NF.A.2-1` Split 0 to 1 into b equal parts to find 1/b | 3 | 🪢 Tightrope Circus: Knots and Spaces | Tie knots to cut the rope into equal spaces. Careful: count the spaces, not the knots! |
| `3.NF.A.2-2` Mark a/b by counting a lengths of 1/b from 0 | 3 | 🩰 Tightrope Circus: Hop to the Fraction | Ella hops from 0. Each hop is one equal space. Stop her at the right fraction! |
| `3.NF.A.2-3` Place fractions greater than 1 on the number line | 3 | 🥖 Sub Shop: Past One Whole | These customers are hungry. They want more than one whole meter of sub, in quarter steps. |
| `3.NF.A.3-1` Know equivalent fractions name the same point or size | 3 | 🧪 Fizz Lab: Same Height | Two tubes, different marks. Pour until the duck can swim straight across! |
| `3.NF.A.3-2` Generate simple equivalent fractions (1/2 = 2/4) with models | 3 | 🥁 Crank Organ: Same Time, Small Notes | The bear holds long, sleepy notes. Fill the same time with quick little ones and crank the organ! |
| `3.NF.A.3-2` Generate simple equivalent fractions (1/2 = 2/4) with models | 3 | 🍽️ Order Up: Same Amount | Every guest toasts a snack with hot breath! Make the same amount of the dish hot. No more, no less. |
| `3.NF.A.3-3` Write whole numbers as fractions (3 = 3/1, 4/4 = 1) | 3 | 🥤 Fizz Lab: Whole Glasses | Pour part by part and fill whole glasses. How many parts does it take? |
| `3.NF.A.3-4` Compare fractions with the same numerator or denominator | 3 | 🦆 Fizz Lab: Low to High | The tubes are wrapped. Line them up from low to high, then unwrap! |
| `3.OA.A.1-1` Read 5 x 7 as 5 groups of 7 | 3 | 🌻 Garden Plots: Rows Of | Bunnies come to lunch! Pull the bed until every bunny has its own row. |
| `3.OA.A.1-2` Show products with equal groups, arrays, and skip counting | 3 | 🎷 Marching Band: Floats, Rows and Jumps | Three ways to show one times fact. Load floats, line up rows, and boing down the street! |
| `3.OA.A.1-3` Write a multiplication equation for a picture | 3 | 🎸 Marching Band: The Big Sign | It is the night show! Spin the big sign until it tells how many mice are in the band. |
| `3.OA.A.2-1` Read 56 / 8 as sharing 56 into 8 equal groups | 3 | 🫖 Domino Night: Fair Spaces | Pull the row apart like an accordion. The last domino has to reach the end! |
| `3.OA.A.2-1` Read 56 / 8 as sharing 56 into 8 equal groups | 3 | 🥚 Egg Farm: Fair Shares | Granny Hen is full of eggs, and all the birds want some. Share them so it is fair! |
| `3.OA.A.2-1` Read 56 / 8 as sharing 56 into 8 equal groups | 3 | 🦣 Mammoth Roundup: Fair Pens | Huge mammoths are scared of one tiny mouse. You are the mouse! Chase them into warm pens. |
| `3.OA.A.2-2` Read 56 / 8 as how many groups of 8 are in 56 | 3 | 🍞 Domino Night: How Many Reach It? | Each domino covers a few inches when it falls. Take just enough to reach the end! |
| `3.OA.A.2-2` Read 56 / 8 as how many groups of 8 are in 56 | 3 | 🥚 Egg Farm: Fill the Boxes | The egg truck is waiting! Every box holds the same number of eggs. |
| `3.OA.A.2-3` Write a division equation for a picture | 3 | 🦜 Parrot and the Crew: Write It Down | Deal gold coins to the crew. Then write down what you did. The parrot checks it! |
| `3.OA.A.3-1` Solve equal-groups problems | 3 | 🩺 Clinic: Equal Groups | The waiting room is full. Count out or weigh the right amount for each patient. |
| `3.OA.A.3-1` Solve equal-groups problems | 3 | 🍋 Lemonade Stand: Lemons for Every Cup | Thirsty animals are lining up! Every cup takes the same number of lemons. Get them all. |
| `3.OA.A.3-2` Solve array and area problems | 3 | 🐟 Penguin Pool: Lunch for Every Row | The whole colony sits in rows. Load just enough fish, and do not forget the middle! |
| `3.OA.A.3-3` Solve measurement-quantity problems | 3 | 🪢 Parrot and the Crew: Ropes and Buckets | Ropes to join, barrels to fill, a bridge to build. How many? How far? Then watch it happen! |
| `3.OA.A.3-4` Draw a diagram and write an equation with a symbol for the unknown | 3 | 🚪 Story Mole: Rooms for Everyone | Dig equal rooms and fill them from the cart. Then write the line that tells it. |
| `3.OA.A.4-1` Find the unknown factor in 8 x ? = 48 | 3 | 🐸 Frog Hops: How Big a Jump? | The frog gets a set number of jumps. How big must each one be to land on the bug? |
| `3.OA.A.4-1` Find the unknown factor in 8 x ? = 48 | 3 | 🐳 Whale Band: The Missing Place | A frog band balances on a whale! Find the place where they pull just as hard as the walrus. |
| `3.OA.A.4-2` Find the unknown in ? / 3 = 5 and 18 / ? = 3 | 3 | 🎻 Clockwork Ballet: Count the Twirls | The poster says how often each dancer twirls. Find the cog, or the wheel, that does it! |
| `3.OA.A.4-2` Find the unknown in ? / 3 = 5 and 18 / ? = 3 | 3 | 🐸 Frog Hops: Fill the Blank | A division with a hole in it. The frog can find the missing number by jumping. |
| `3.OA.B.5-1` Use the commutative property (6 x 4 = 4 x 6) | 3 | 🎻 Marching Band: Turn It Sideways | Swipe the whole band sideways. Did anybody leave? Finish the sign and find out! |
| `3.OA.B.5-2` Use the associative property (3 x 5 x 2 = 3 x 10) | 3 | 🎟️ Ferris Wheel: Easy Order | Three numbers to multiply. Which two go first? Join them and watch the riders regroup! |
| `3.OA.B.5-3` Use the distributive property (8 x 7 = 8 x 5 + 8 x 2) | 3 | 🌻 Garden Plots: Fence It | This bed is big! A little fence cuts it into two easy beds. |
| `3.OA.B.5-3` Use the distributive property (8 x 7 = 8 x 5 + 8 x 2) | 3 | 🎺 Whale Band: Two Small Bands | One big band on the left. Two small bands on the right must pull just as hard together! |
| `3.OA.B.6-1` Solve 32 / 8 by finding 8 x ? = 32 | 3 | 🐢 Frog Hops: How Many Jumps? | Every jump is the same size. How many jumps to the bug? |
| `3.OA.B.6-2` Write related multiplication and division facts | 3 | 🚣 Parrot and the Crew: Four Little Boats | Three number pirates, four rowboats. Seat them so every boat floats level! |
| `3.OA.C.7-1` Know multiplication facts for 0, 1, 2, 5, 10 | 3 | 🌷 Garden Plots: Twos and Fives | Rows of 2 and rows of 5. Count by twos or by fives, then send the bunnies out to sow. |
| `3.OA.C.7-2` Know facts for 3, 4, 6 using known facts (6 x 7 = 5 x 7 + 7) | 3 | 🌻 Garden Plots: Seed Count | Every bunny has its own row. Get one seed ready for every hole! |
| `3.OA.C.7-3` Know facts for 7, 8, 9 | 3 | 🎡 Ferris Wheel: Ring the Bell | How many riders fit on the wheel? Set the bell. Then Turbo runs and the puck flies up! |
| `3.OA.C.7-4` Know division facts by thinking multiplication | 3 | 🦜 Parrot and the Crew: Up the Mast | How many coins will each pirate get? Send the parrot up the mast to say it. Then deal! |
| `3.OA.D.8-1` Choose the operations for each step | 3 | 🏃 Goo Run: Pick the Gate | You know this game from the ads. This one is real! Run the slimes through the right gates to the bus. |
| `3.OA.D.8-1` Choose the operations for each step | 3 | 🍪 Lemonade Stand: Two-Part Orders | The orders have two parts now. And a goat wants the lemons that are left over! |
| `3.OA.D.8-2` Write an equation with a letter for the unknown | 3 | 📜 Story Mole: One Long Line | Two things happen in this story. Write both in one long line. A letter stands for the answer! |
| `3.OA.D.8-3` Check answers with mental math and estimation | 3 | 🦜 Ballpark: Loud Lou | Fog is on the field and Lou yells answers all day. Is he right? |
| `3.OA.D.9-1` Find patterns in the addition and multiplication tables | 3 | 💡 Light Board: Hear the Pattern | A wall of number bulbs! Find the pattern, light what comes next, and hear it play. |
| `3.OA.D.9-2` Explain patterns using properties (4 x n is always even) | 3 | 🎚️ Light Board: Always Even? | Why is 4 times any number even? Cut the wall in two, then test it on every number! |
| `GA-3-GSR.6.1-1` Find parallel and perpendicular segments in polygons | 3 | 🌿 Spider Web: Twig Frames | Dot needs strong frames. Carry the gold silk to find sides that match. |
| `GA-3-GSR.6.1-2` Identify right angles | 3 | 🍃 Spider Web: Tuck Them In | Baby spiders sleep on square leaves. Find every corner where the leaf fits. |
| `GA-3-GSR.6.3-1` Draw lines of symmetry in polygons | 3 | 🧵 Paper Snowflakes: Thread the Lines | Pull a thread from pin to pin. Every matching fold makes more lace. |
| `GA-3-NR.1.1-1` Read and write 4-digit numbers in standard and expanded form | 3 | 🔦 Agent ID Lab: No Empty Windows | Light is leaking out of the lab! Cover every window with a digit. |
| `GA-3-NR.1.1-2` Compare 4-digit numbers with >, =, < | 3 | 🏬 Croc Canal: The Fish Lift | Two towers full of fish! Ride the lift from the top floor. Bite where the floors are not the same. |
| `GA-3-PAR.3.4-1` Decide if two expressions are equal (4 x 3 = 6 + 6) | 3 | 🐶 Tug of War: Rows of Dogs | Night race! Rows of dogs against rows of dogs. They line up, they pull, and somebody may get wet. |
| `4.G.A.1-1` Draw points, lines, segments, rays | 4 | 🕸️ Spider Web: Spin It | Dot spins silk from drop to drop. Will it stop, or run on forever? |
| `4.G.A.1-2` Draw right, acute, obtuse angles | 4 | 🌟 Mirror Maze: Kinds of Angle | Cubby is a square jelly between two beams of light. Turn one and see what it does to him! |
| `4.G.A.1-3` Draw perpendicular and parallel lines | 4 | ⭐ Mirror Maze: Twin Lasers | Cubby's wagon only rolls when both rails lean the same way. Turn the second one until they do! |
| `4.G.A.2-1` Classify 2D figures by parallel or perpendicular lines | 4 | 🕷️ Spider Web: Pull a Corner | Pull the loose corner of the frame until its sides are just right. |
| `4.G.A.2-2` Classify by angle size; identify right triangles | 4 | 📐 Shape Workshop: Right Triangles | The robot wants triangle pets with one square corner. Any way up! |
| `4.G.A.3-1` Identify lines of symmetry | 4 | 💎 Mirror Maze: The Other Wing | Half a glass butterfly is lit. Light the other half so it matches in the mirror! |
| `4.G.A.3-2` Draw lines of symmetry | 4 | ✂️ Paper Snowflakes: Corner to Corner | Drag a corner onto a corner to fold the paper. More matching folds, more lace! |
| `4.MD.A.1-1` Know relationships within metric units (1 m = 100 cm) | 4 | 🍲 Wizard Kitchen: Zap It Small | Pick a wand and zap big things into tiny ones. Then see who climbs out of the pot! |
| `4.MD.A.1-2` Know relationships within customary units and time (1 ft = 12 in) | 4 | 🍲 Wizard Kitchen: Fill One, Copy It | Fill one foot with inches, right to the end. Then wave the wand and copy it! |
| `4.MD.A.1-3` Make conversion tables | 4 | 🍲 Wizard Kitchen: The Recipe Scroll | The scroll has blank spots! Drop sacks into the pots and the scroll writes the numbers. |
| `4.MD.A.2-1` Solve problems with distance, time, volume, mass, and money | 4 | 🐢 Turtle Trek: Big Units, Small Units | Ropes, melons and movies! Kelpie hops in big units and small units on one long line. |
| `4.MD.A.2-2` Solve problems with fractions or decimals of units | 4 | 💰 Turtle Trek: Equal Hops | One hop for each thing you buy or fill. Stretch the hop to the right size and go! |
| `4.MD.A.2-3` Show measurements on a number line | 4 | 🕰️ Turtle Trek: Hop the Clock | Kelpie the giant turtle leaps along a rope of buoys. Big hops are hours. Small hops are minutes! |
| `4.MD.A.3-1` Apply A = l x w and P = 2l + 2w | 4 | 🪢 Sheepdog Rope: Rope and Grass | Each pen needs rope to go round and grass to fill it. Don't mix them up! |
| `4.MD.A.3-2` Find an unknown side from area or perimeter | 4 | 🌫️ Sheepdog Rope: Pens in the Fog | Fog hides one side of every pen. Use the clue, rope or grass, to find it! |
| `4.MD.A.3-2` Find an unknown side from area or perimeter | 4 | 🧵 Cape Shop: Pull the Hem | Madame Moth sews capes for tiny superheroes. Pull the cloth to the right size, then watch them fly! |
| `4.MD.B.4-1` Make a line plot with measurements in 1/2, 1/4, 1/8 | 4 | 🐞 Beetle Museum: Tiny Beetles | These beetles are measured in eighths of an inch! Hang the tags where they really belong. |
| `4.MD.B.4-2` Solve add and subtract problems using the line plot | 4 | 📏 Beetle Museum: The Measuring Bench | Read the case, then build the answer with blocks. How much longer? How long all together? |
| `4.MD.C.5-1` Know an angle is two rays with a shared endpoint | 4 | 🌟 Lighthouse: Open the Light | Grandpa Light opens his beam. Open yours just as wide. Long or short does not matter! |
| `4.MD.C.5-2` Measure an angle as a fraction of a circle | 4 | 💧 Dewdrop Lock: Parts of a Turn | A flower sleeps inside a lock of glass. Spin the rings, then let the dewdrop fall! |
| `4.MD.C.5-2` Measure an angle as a fraction of a circle | 4 | 🌟 Lighthouse: Turn the Light | Sea friends sleep around the bay. Turn the light part of a circle to wake them! |
| `4.MD.C.5-2` Measure an angle as a fraction of a circle | 4 | 🐧 Snow Globe: Turn the Whole World | Pom the penguin lives in a giant snow globe. Plan the turns, press the button, and watch her slide home! |
| `4.MD.C.5-3` Know one degree is 1/360 of a circle | 4 | 🌟 Lighthouse: 360 Little Lamps | A ring of little lamps, one for each degree. Drag the flame and light them up! |
| `4.MD.C.6-1` Measure angles with a protractor | 4 | 🌟 Lighthouse: Walk the Arch | A brass protractor has two rows of numbers. Walk your friend along it and find the right one! |
| `4.MD.C.6-1` Measure angles with a protractor | 4 | ⛳ Mini Golf: Putt the Angle | Turn your club to the angle and putt. The ball bounces off everything! |
| `4.MD.C.6-2` Sketch angles of a given measure | 4 | 🌟 Lighthouse: Brass Protractor | A ship is lost in the clouds. Set the brass protractor and shine at the right angle! |
| `4.MD.C.7-1` Know an angle's measure is the sum of its parts | 4 | ⛳ Mini Golf: Turn Some More | Your putter is already turned. Turn it some more, then putt! |
| `4.MD.C.7-1` Know an angle's measure is the sum of its parts | 4 | 🌷 Dewdrop Lock: Turn and Turn Again | One spin, and then one more. Where does the ring stop? Let the drop find out! |
| `4.MD.C.7-1` Know an angle's measure is the sum of its parts | 4 | 🚪 Snow Globe: Parts of a Turn | There is a little door in the snow globe. Turn it part by part until it stops right at the flag! |
| `4.MD.C.7-2` Find unknown angles in diagrams | 4 | 🌟 Lighthouse: The Dark Part | One light fills part of the corner. Fill the dark part. Do not wake the cat! |
| `4.NBT.A.1-1` Know a digit is worth 10 times as much one place to the left | 4 | 🧪 Grow Lab: Ten Times as Much | The grow ray makes a pet ten times as big. Slide its digits to show the new size. |
| `4.NBT.A.1-2` Use division to compare place values (700 / 70 = 10) | 4 | 🔭 Shrink Ray: Tiny Doors | Too big for the door! Load the ray with lenses, zap, and see if it fits. |
| `4.NBT.A.2-1` Read and write numbers to 1,000,000 in standard, word, and expanded form | 4 | 💼 Agent ID Lab: Crack the Case | A locked case, six wheels and one secret number. Dial it in! |
| `4.NBT.A.2-2` Compare multi-digit numbers using place value | 4 | 🌙 Croc Canal: Line Up the Barges | Two long barges glide in at night. Push them to the wall so the places line up. Then feed Pickle! |
| `4.NBT.A.3-1` Round multi-digit numbers to any place | 4 | 🏟️ Ballpark: Slide to the Base | The runner is stuck between two bases. Which one is closer? Slide! |
| `4.NBT.A.3-2` Use rounding to estimate | 4 | ⚾ Ballpark: Double Play | Two runners, two bases, one big hit. How far does it all go? |
| `4.NBT.B.4-1` Add multi-digit numbers with the standard algorithm | 4 | ⛏️ Dwarf Mine: Line Up the Trains | Two trains full of gems! Park the ones over the ones. Then tip! |
| `4.NBT.B.4-2` Subtract with the standard algorithm, including across zeros | 4 | 🔨 Dwarf Mine: Smash the Big Ones | The dwarfs came to load gems. Track empty? Smash a bigger gem! |
| `4.NBT.B.5-1` Multiply up to 4-digit by 1-digit using place value | 4 | ⭐ Sticker Shop: Pack the Box | Oh no, the cows lost their spots! Every cow wants the same number of stickers. Pull out enough for all of them. |
| `4.NBT.B.5-2` Multiply two 2-digit numbers with an area model | 4 | 🧵 Magic Carpet Loom: Four Pieces | A giant carpet is cut at the tens, so it has four pieces. Every piece needs the right ball of yarn! |
| `4.NBT.B.5-3` Connect partial products to the area model | 4 | 🌈 Sticker Shop: Two Piles | The cows lost their spots! Pull out one row of strips and one row of singles. Then the two rows join. |
| `4.NBT.B.6-1` Divide up to 4-digit by 1-digit using place value | 4 | ⛴️ Ferry Dock: Load Every Ferry | Share the cars so every ferry gets the same. Trucks of 100 first, then buses, then cars! |
| `4.NBT.B.6-2` Use partial quotients or area models | 4 | ⛴️ Ferry Dock: Send the Fleet | Too many cars! Send 100 boats, 10 boats or just 1. Watch the line get shorter! |
| `4.NBT.B.6-3` Write and explain remainders | 4 | ⛴️ Ferry Dock: Full Boats Only | Only a full boat may sail. Send them out until the cars left cannot fill one more! |
| `4.NF.A.1-1` Multiply numerator and denominator by the same number | 4 | 🍾 Fizz Lab: Pack the Crate | Every pack has the same mix. Pack a bigger crate that tastes just the same! |
| `4.NF.A.1-2` Explain with a model why the size stays the same | 4 | ✂️ Fizz Lab: Cut Every Part | Cut every part into more parts. Will the fizz go up, down, or stay? |
| `4.NF.A.2-1` Compare by finding a common denominator or numerator | 4 | 👑 Giant Cake, Mouse Cake: Crown the Share | Bo the giant and Pip the mouse both had cake. Who had more? Cut, then crown! |
| `4.NF.A.2-2` Compare using a benchmark like 1/2 | 4 | ♻️ Clean-Up Crew: Halfway Mark | The picnic is over and the bins are hungry. One wants less than half, one wants more. Feed them and the park comes back. |
| `4.NF.A.2-3` Know comparisons only work with the same whole | 4 | 🐭 Giant Cake, Mouse Cake: Play Fair | Half of a giant cake is not half of a mouse cake! Make it fair. |
| `4.NF.B.3-1` Add and subtract as joining and separating parts of the same whole | 4 | 🥤 Smoothie Bar: Same Size Pours | Two pours go in one glass. How full will it be? Hang the swimmer right at the top! |
| `4.NF.B.3-2` Decompose a fraction into a sum of unit fractions in more than one way | 4 | 💎 Crystal Cave: No Copycats | The cave friends eat crystals. They all get the same amount, but never the same pieces! |
| `4.NF.B.3-2` Decompose a fraction into a sum of unit fractions in more than one way | 4 | 🎶 Worm Choir: Verse and Chorus | Worms sing for as long as they are. Fill two logs with worms and hear your own song! |
| `4.NF.B.3-3` Add and subtract mixed numbers with like denominators | 4 | 💎 Crystal Cave: Crack a Whole One | Fill the cave lamps, or empty them. Not enough shards? Crack a whole crystal! |
| `4.NF.B.3-4` Solve word problems with like-denominator fractions | 4 | 🧁 Giant Cake, Mouse Cake: Crumb Stories | Pip nibbles, Bo gulps. Show how much of the cake each story tells! |
| `4.NF.B.4-1` Know a/b is a x 1/b | 4 | 💎 Crystal Cave: Copy the Shard | The press can copy one shard as often as you like. Copy it until it fills the shape! |
| `4.NF.B.4-2` Multiply a fraction by a whole number (3 x 2/5 = 6/5) | 4 | 💎 Crystal Cave: Tip the Carts | Every mine cart brings the same shards. Pick a rack, tip the carts and light the lamps! |
| `4.NF.B.4-3` Solve word problems multiplying a fraction by a whole number | 4 | 🍅 Pizza Party: How Many Pizzas? | Every friend eats the same part of a pizza. Order just enough! |
| `4.NF.C.5-1` Rewrite tenths as hundredths (3/10 = 30/100) | 4 | 👾 Pixel Pets: Tenths in Pixels | Light the screen to wake a pixel pet. Every pet is made of the pixels you light! |
| `4.NF.C.5-2` Add tenths and hundredths | 4 | 🎵 Goose in the Tuba: Big Loops, Tiny Loops | Some loops of the tuba are huge. Some are tiny! Open the right ones and blow the goose out. |
| `4.NF.C.5-2` Add tenths and hundredths | 4 | 👾 Pixel Pets: Bars and Pixels | Drop bars and pixels on the screen to build a pet. Ten pixels click into one bar! |
| `4.NF.C.6-1` Write tenths and hundredths as decimals | 4 | 🐢 Snail Trail: Fraction Cards | The snail smells a fraction! Pull its nose to the same spot on the path. |
| `4.NF.C.6-2` Place decimals on a number line | 4 | 🐌 Snail Trail: Find the Leaf | A leaf hides on the path! Pull the snail's nose to the right spot. Boing! |
| `4.NF.C.7-1` Compare decimals to hundredths by size | 4 | 🏆 Snail Race: Who Goes Furthest? | Race day! Pull each snail's nose as far as its number. Who gets the prize? |
| `4.NF.C.7-2` Know comparisons need the same whole | 4 | 🍰 Giant Cake, Mouse Cake: Tenths to Taste | 0.3 of a giant cake and 0.3 of a mouse cake. Is that the same? Taste and see! |
| `4.OA.A.1-1` Read 35 = 5 x 7 as '35 is 5 times as many as 7' | 4 | 🏠 Tiny House: Times Smaller | A tiny family lives under Gran's floor! Pull each tiny thing to just the right size. |
| `4.OA.A.1-2` Write comparison statements as equations | 4 | 🌱 Beanstalk: Write What Grows | Beans grow on the back of a giant tortoise. Write the sign, and the bean does what it says! |
| `4.OA.A.2-1` Solve 'times as many' problems with multiplication | 4 | ☁️ Beanstalk: Times as Tall | Slide the cloud to where the bean will stop. Then watch it grow, one copy at a time! |
| `4.OA.A.2-2` Solve 'how many times as many' problems with division | 4 | 🫘 Beanstalk: How Many Copies? | One bean is small, one is very tall. Stack small ones until they are the same height! |
| `4.OA.A.2-3` Tell multiplicative from additive comparison | 4 | 🌿 Beanstalk: More or Times? | Two pots, two orders. One bean gets a few more leaves. One gets whole copies! |
| `4.OA.A.2-3` Tell multiplicative from additive comparison | 4 | 🎈 Goo Run: More or Times | The balloon boat has just enough seats. Read the captain's order, then run for it! |
| `4.OA.A.3-1` Solve multistep problems with all four operations | 4 | 🧣 Expedition: Scarf for a Yeti | Nana Yak sends yarn up the mountain. Goats take some on the way. What is left for Yeti? |
| `4.OA.A.3-2` Interpret remainders in context | 4 | 🥚 Egg Farm: Leftover Eggs | The eggs do not come out even. What do you do with the extras? |
| `4.OA.A.3-3` Use estimation to check reasonableness | 4 | 🧤 Ballpark: Under the Pop Fly | The ball is lost in the fog! Work out about where it lands. |
| `4.OA.B.4-1` Find all factor pairs of a number 1 to 100 | 4 | 📸 Marching Band: Every Rectangle | Photo day! Line the mice up in every full rectangle you can find. Keep the goose out! |
| `4.OA.B.4-2` Know a number is a multiple of each of its factors | 4 | 🩰 Clockwork Ballet: Take a Bow | The wheel turns once. Will every dancer end up facing us? Pick the right cogs! |
| `4.OA.B.4-2` Know a number is a multiple of each of its factors | 4 | 🏎️ Pit Stop: Multiples | It is race day and you start at the back. Every good pit stop gains one place! |
| `4.OA.B.4-3` Tell prime from composite | 4 | 🎶 Marching Band: Skinny Street | Some bands fit in full rows. Some only fit in one long line. Send each one down its street! |
| `4.OA.C.5-1` Generate a number or shape pattern from a rule | 4 | 📜 Stair Castle: Follow the Rule | The rule hangs over the castle. Use it on the last tower, again and again. Watch × go wild! |
| `4.OA.C.5-2` Find features not stated in the rule (odd/even) | 4 | 🚩 Stair Castle: Flags in the Clouds | Some towers are hiding in the clouds. Will they be odd or even? Hang the flags first, then look! |
| `4.OA.C.5-3` Use input-output tables | 4 | 🏭 Mystery Machine: Crack the Rule | Gulp eats beans, and little friends jump out. How many? It always follows one rule! |
| `5.G.A.1-1` Know axes, origin, and ordered pairs | 5 | ⭐ Constellation: Star Rover | Roll the rover across, then beam up. Put the missing star where it belongs! |
| `5.G.A.1-2` Locate points from ordered pairs | 5 | ⭐ Constellation: Sky Map | Some stars fell off the map. Stick them back on and see what picture they make! |
| `5.G.A.2-1` Graph points in the first quadrant | 5 | 📦 Cardboard Spy: Hide and Dash | Agent Carton sneaks through a museum at night. Give him boxes to hide in! |
| `5.G.A.2-1` Graph points in the first quadrant | 5 | 🚕 City Driver: Across, Then Up | You drive the town taxi. Each passenger names a corner by its two numbers. Get them home. |
| `5.G.A.2-2` Interpret coordinates in context | 5 | ⭐ Constellation: What the Star Says | Every star on the graph tells a tiny story. Make the picture match it! |
| `5.G.A.2-2` Interpret coordinates in context | 5 | ⏰ Cardboard Spy: The Getaway Graph | Plan his run on a graph. Will he hide in time? Press Go and watch! |
| `5.G.B.3-1` Know subcategories share all attributes of their category | 5 | 🪩 Shape Club: Who Gets In? | Bo the bouncer checks the rule, not the look. Let in every guest who keeps the rule! |
| `5.G.B.3-2` Explain with examples (all rectangles have 4 right angles) | 5 | 🔎 Shape Club: True or Busted | Rumors fly around the club. Prove the true ones with a tool. Bust the others with a shape! |
| `5.G.B.4-1` Classify figures in a hierarchy | 5 | 🎟️ Shape Club: All the Bands | Every club has its own wristband. Give each guest all the bands that fit, not just one! |
| `5.G.B.4-2` Draw a hierarchy diagram | 5 | 🗺️ Shape Club: Rooms in Rooms | The club has rooms inside rooms. Hang the signs so every shape can find its way in! |
| `5.MD.A.1-1` Convert within metric units | 5 | 🍲 Wizard Kitchen: Slide the Snake | Same snake, other units! Slide the digits, cook it and see how long the snake comes out. |
| `5.MD.A.1-2` Convert within customary units | 5 | 🍲 Wizard Kitchen: The Soup Lift | Send the soup upstairs! Hang sacks that weigh the same as the pot, then let go and watch. |
| `5.MD.A.1-3` Use conversions in multistep problems | 5 | 🧊 Expedition: Over the Ice | The ice has cracks! Crack the meters into centimeters and pull a ladder that fits just right. |
| `5.MD.B.2-1` Make a line plot of fraction measurements | 5 | 🍯 Beetle Museum: Nectar Night | Who drank how much nectar? Cut the line, hang the tags and line up the cups before sunrise. |
| `5.MD.B.2-2` Use operations to answer questions about the data | 5 | 🦫 Level the Towers: Even It Out | The beavers carry towers of blocks, and it is not fair! Move blocks until every tower is the same. |
| `5.MD.C.3-1` Know a unit cube has one cubic unit of volume | 5 | 🧊 Ice Palace: Fill the Room | Queen Brrr wants rooms packed with ice, right to the top. Squares cover. Cubes fill! |
| `5.MD.C.3-2` Know volume is the number of unit cubes that fill a solid | 5 | 🐢 Aquarium: Count the Water | The tank is ready! Everybody gets a cube of water. How many can move in? |
| `5.MD.C.3-2` Know volume is the number of unit cubes that fill a solid | 5 | 🔦 Shadow Sculptor: The Hidden Cubes | Mole only sees shadows. Build statues for him out of real cubes, then switch on the lamps! |
| `5.MD.C.4-1` Count unit cubes to find volume | 5 | 🐧 Ice Palace: Penguin Movers | Every penguin carries one cube. Lift the layers, look inside, and call just enough penguins! |
| `5.MD.C.4-2` Use cubic cm, in, ft | 5 | 📏 Ice Palace: Stretch the Stick | Pull a stick into a square. Pull the square into a cube. That is the unit for every ice box! |
| `5.MD.C.5-1` Pack a prism and show V = l x w x h | 5 | 🐟 Aquarium: Build the Tank | A whole family moves in! Pull a glass tank to size: one cube for everybody. |
| `5.MD.C.5-1` Pack a prism and show V = l x w x h | 5 | 🍮 Jelly Tower: Layer by Layer | Penguin wants to bounce! Fill the pan for one layer, then pour it in layer by layer. |
| `5.MD.C.5-2` Apply V = l x w x h and V = B x h | 5 | 🍮 Jelly Tower: Any Base | Penguin found odd molds: a crooked one, a slice of cake. The trick with the layers still works! |
| `5.MD.C.5-2` Apply V = l x w x h and V = B x h | 5 | 🧊 Shadow Sculptor: Fill the Glass | A crowd of cubes wants to stand in the glass. Pull it to the right size, then let them in! |
| `5.MD.C.5-3` Find volume of figures made of two prisms | 5 | 🏰 Ice Palace: Two Rooms | Every palace is two ice rooms stuck together. Fit a blue room and a pink room. Never count a cube twice! |
| `5.NBT.A.1-1` Know a digit is 10 times the place to its right | 5 | 🔬 Grow Lab: Across the Point | Tiny pets this time. Ten times bigger or ten times smaller: slide the digits past the point. |
| `5.NBT.A.1-2` Know a digit is 1/10 of the place to its left | 5 | 🔭 Shrink Ray: Slab, Strip, Crumb | A slab of fudge, a thin strip, a tiny crumb. Pick the lens that makes just the right bite! |
| `5.NBT.A.2-1` Explain zeros in products when multiplying by powers of 10 | 5 | 🔭 Shrink Ray: The Zero Hen | Lenses slide the digits. Henrietta the hen lays a 0 in every empty place. How many eggs? |
| `5.NBT.A.2-2` Explain how the decimal point moves when multiplying or dividing by powers of 10 | 5 | 💡 Grow Lab: Slide the Digits | Zap your pet bigger or smaller! Slide the digits to set its new size. |
| `5.NBT.A.2-3` Use whole-number exponents for powers of 10 | 5 | 🤖 Grow Lab: Powers of Ten | The zapper now says 10² and 10³! Slide the digits to match. |
| `5.NBT.A.3-1` Read and write decimals in standard, word, and expanded form | 5 | 🔬 Agent ID Lab: Tiny Print | These agents are smaller than one. Read the tiny print! |
| `5.NBT.A.3-2` Compare decimals to thousandths | 5 | 🛷 Luge Run: Photo Finish | Two sleds stopped far down the track. Zoom in with three cameras. Who went further? |
| `5.NBT.A.4-1` Round decimals to any place | 5 | 🛷 Luge Run: Roll to the Flag | Zoom until the flags are the right distance apart. Then push the sled down to the closest one! |
| `5.NBT.A.4-2` Use a number line to justify | 5 | 🛷 Luge Run: Build the Hill | Put the halfway flag and the sled on the line. Then let go and watch which way it rolls! |
| `5.NBT.B.5-1` Multiply multi-digit numbers fluently | 5 | 🪡 Magic Carpet Loom: The Second Row | Big carpets, big numbers! Set the reels for each row and watch the carpet fill up. |
| `5.NBT.B.5-2` Estimate to check products | 5 | 🚀 Ballpark: Out of the Park | Every zero sends the ball ten times as far. Too many? Hello, moon! |
| `5.NBT.B.6-1` Divide up to 4-digit by 2-digit numbers | 5 | ⛴️ Ferry Dock: The Spyglass | Big boats, big numbers! Pull the rope along the pier, then zoom in on what is left. |
| `5.NBT.B.6-2` Explain with area models or equations | 5 | ⛴️ Ferry Dock: Build the Deck | Build a deck just wide enough for every car. First the tens part, then the ones part! |
| `5.NBT.B.7-1` Add and subtract decimals | 5 | 🪿 Goose in the Tuba: Just the Right Length | A goose lives in a giant tuba! Open the right loops of pipe, blow, and he lands on his note. |
| `5.NBT.B.7-1` Add and subtract decimals | 5 | 🪄 Wand Shop: Pay for Both | First day at magic school! Pay for two things with gold, silver and copper coins. |
| `5.NBT.B.7-2` Multiply decimals | 5 | 👾 Pixel Pets: Pull the Light | Pull a light across and down. The lit pixels are the answer. Then hop the point into place! |
| `5.NBT.B.7-3` Divide decimals | 5 | 💧 Slime Lab: Drop by Drop | Slime comes in tiny drops. Size a pouch, then fill pouches until the tubes are empty! |
| `5.NBT.B.7-4` Explain the strategy with models | 5 | 👾 Pixel Pets: A Bit of a Bit | Pip only wants a bit of a bit! Color it in to see how much of the whole thing it is. |
| `5.NF.A.1-1` Find a common denominator | 5 | 💎 Crystal Cave: One Cut Fits Both | Two crystals, two shard sizes. Turn the wheel to find light cuts that fit them both! |
| `5.NF.A.1-2` Add and subtract with unlike denominators | 5 | 🎶 Crank Organ: Fill the Bar | Nino's old organ plays paper songs. Fill the hole in every bar, turn the crank, and it is your song! |
| `5.NF.A.1-2` Add and subtract with unlike denominators | 5 | 🥤 Smoothie Bar: Mix Two Sizes | Two pours of different sizes go in one glass. Find marks that fit both. Keep the swimmer dry! |
| `5.NF.A.1-2` Add and subtract with unlike denominators | 5 | 🎵 Worm Choir: End Together | Two big worms sing a duet. Build a little choir, all one size, that ends at the very same moment! |
| `5.NF.A.1-3` Add and subtract mixed numbers with unlike denominators | 5 | 💎 Crystal Cave: Same Shards First | Halves and thirds do not mix. Cut them to the same shards, then fill or empty the lamps! |
| `5.NF.A.2-1` Solve add and subtract fraction word problems | 5 | 🗺️ Expedition: String on the Map | Real explorers measure a trail with string. Lay every part on the ruler, on or back, then walk it! |
| `5.NF.A.2-2` Use benchmarks to check reasonableness | 5 | 🏆 Ballpark: Half Way Home | Lay two fraction bats end to end. Does Lou get it right this time? |
| `5.NF.B.3-1` Know a/b = a / b | 5 | 🍕 Pizza Party: Fractions Are Division | Fewer pizzas than friends! Share them anyway and see what each friend gets. |
| `5.NF.B.3-1` Know a/b = a / b | 5 | 🎬 Stop Motion: Same-Size Steps | Make a clay movie! Lump must reach the prop in time, with every step the same size. |
| `5.NF.B.3-2` Solve sharing problems with fraction answers | 5 | 🍽 Pizza Party: Share It All | More friends than pizzas! Cut and share so everyone gets the same and nothing is left. |
| `5.NF.B.4-1` Find a fraction of a whole number or fraction | 5 | 🍫 Chocolate Bar: Part of a Part | Make your own chocolate! Only part of the bar is yours. Share a part of your part. |
| `5.NF.B.4-1` Find a fraction of a whole number or fraction | 5 | 🐭 Mammoth Roundup: Part of the Herd | Only part of the herd fits in the warm pen. You are the tiny mouse. Chase in just the right part! |
| `5.NF.B.4-1` Find a fraction of a whole number or fraction | 5 | 🔨 Marble Mill: Fair Chutes | Build a marble machine! Drop in a sorter and open the doors. Which cup will be just full? |
| `5.NF.B.4-2` Multiply two fractions | 5 | 🚩 Flag Shop: Paint It Twice | Roll yellow across. Roll blue down. Painted twice turns green! Nibbles the goat eats any flag with a silly tag. |
| `5.NF.B.4-2` Multiply two fractions | 5 | 🔨 Marble Mill: Two Sorters | One sorter feeds the next one. Build both, pick the cup and let the marbles roll! |
| `5.NF.B.4-3` Find area of rectangles with fraction sides | 5 | ✂️ Flag Shop: Cut a Patch | The mat is 1 square foot. Cut a patch. Then lay its tiles on the strip. How big is it? |
| `5.NF.B.5-1` Compare product size to factor size without multiplying | 5 | 🔭 Shrink Ray: Which Door? | Every pet has its own lens. Will it shrink, stay or grow? Send it to the right door! |
| `5.NF.B.5-2` Know multiplying by a fraction less than 1 makes it smaller | 5 | 🔭 Shrink Ray: Build a Lens | Smaller, bigger or just the same? Fill a lens with slices and make every wish come true! |
| `5.NF.B.6-1` Solve problems multiplying fractions and mixed numbers | 5 | 🎏 Flag Shop: Big Banners | Some banners are longer than one flag. Roll paint down every piece, then lay the paint on the strip! |
| `5.NF.B.6-2` Use models to represent the problem | 5 | ✨ Flag Shop: Glitter Coat | Glitter only sticks to paint! Cut the flag into equal parts. Then rub glitter on some of the paint! |
| `5.NF.B.7-1` Divide a unit fraction by a whole number (1/3 / 4) | 5 | 🧪 Slime Lab: Tiny Cups | Friends came for slime! Make the cups just the right size so everyone gets the same. |
| `5.NF.B.7-2` Divide a whole number by a unit fraction (4 / 1/5) | 5 | 🧀 Pizza Party: One Slice Each | The pizzas are cut. Everyone gets one slice. How many friends can come? |
| `5.NF.B.7-2` Divide a whole number by a unit fraction (4 / 1/5) | 5 | 🎞️ Stop Motion: Enough Film | Lump takes tiny steps. Pull out enough film so the camera never runs out! |
| `5.NF.B.7-3` Solve word problems with this division | 5 | 🫙 Slime Lab: Jar Orders | Orders are pouring in! Read each one, set out the jars, and use up every drop of slime. |
| `5.OA.A.1-1` Use parentheses, brackets, and braces | 5 | 🍽️ Robot Chef: Boxes First | Bolt cooks what the card says. Push the foods together, but cook the inside box first! |
| `5.OA.A.1-2` Evaluate expressions with grouping symbols | 5 | 🦖 Museum Heist: Brackets First | Sneak the dinosaur's bones BACK in! Brackets are a glass case. What is inside goes first. |
| `5.OA.A.2-1` Write an expression for a calculation in words | 5 | 🍽️ Robot Chef: Write the Order | Bolt can only read numbers and signs. Turn the guest's words into an order card! |
| `5.OA.A.2-2` Interpret an expression without evaluating it | 5 | 🍽️ Robot Chef: Do Not Solve It | The box of food stays shut. Build the order anyway! |
| `5.OA.B.3-1` Generate two patterns from two rules | 5 | ⭐ Constellation: Comet Hops | Two comets, two rules. Pull each one along by its own rule and let it land! |
| `5.OA.B.3-2` Form ordered pairs from corresponding terms and graph them | 5 | ⭐ Constellation: Star Partners | Tie each number in A to its partner in B. Every pair turns into a star! |
| `5.OA.B.3-3` Describe how the terms are related | 5 | ⭐ Constellation: The Star Lens | Set the lens and shine it on every A beam at once. Can one rule make them all match B? |
| `6.EE.A.1-1` Write repeated multiplication with exponents | 6 | 💗 Go Viral: Waves of Sharing | You post something silly. You tell 3 friends, each of them tells 3, and off it goes. |
| `6.EE.A.1-2` Evaluate expressions with whole-number exponents | 6 | 💗 Go Viral: Count the Views | The view counter is a mess of numbers. Melt it down to one, step by step. |
| `6.EE.A.2-1` Write expressions from words ('5 less than y' = y - 5) | 6 | 🎮 Level Editor: Write the Code | You design the level. Turn words into code, and the platform moves by itself. |
| `6.EE.A.2-2` Name parts of an expression: term, factor, coefficient | 6 | 🏷️ Level Editor: Name the Parts | Deep in the mine, the code lost its name tags. Hang them back and chop it into terms. |
| `6.EE.A.2-3` Evaluate expressions and formulas for given values | 6 | 🎁 Mystery Lunchbox: Open the Boxes | Every lunchbox hides the same number of treats. We call it x. Seat one gull for every treat! |
| `6.EE.A.2-4` Use order of operations, including exponents | 6 | 🖼 Museum Heist: Times Before Plus | Sneak the paintings BACK in! Every sign is a laser beam. Put them out in the right order. |
| `6.EE.A.3-1` Apply the distributive property (3(2 + x) = 6 + 3x) | 6 | 🧰 Marble Mayhem: Same Holes, New Track | The old track adds first, then multiplies. Build a new one that multiplies first and lands the same. |
| `6.EE.A.3-1` Apply the distributive property (3(2 + x) = 6 + 3x) | 6 | 🎁 Mystery Lunchbox: The Same for Everyone | Every gull wants the same order. Pack ONE tray for all of them. |
| `6.EE.A.3-2` Combine like terms (y + y + y = 3y) | 6 | 🎁 Mystery Lunchbox: One Label | Two gulls, two orders, ONE tray. How many boxes, and how many loose ones? |
| `6.EE.A.4-1` Test expressions with values to see if they are equivalent | 6 | 👾 Glitch Hunt: Twins or Fake | Two screens should show the same number for every x. One bug is faking it. Catch it on film. |
| `6.EE.A.4-2` Explain equivalence with properties | 6 | 🧲 Glitch Hunt: Prove It | Two expressions look different. Are they secretly the same? Use the tools and prove it. |
| `6.EE.B.5-1` Know a solution makes an equation or inequality true | 6 | 📡 Glitch Hunt: Lock the Signal | Something is hiding in the static. Tune x until both sides are the same and see what it is. |
| `6.EE.B.5-1` Know a solution makes an equation or inequality true | 6 | ✔ Switchyard: True or Not | The switch only opens for numbers that make its rule true. Guess who gets through, then press Go. |
| `6.EE.B.5-2` Substitute values to check | 6 | 🔌 Glitch Hunt: Plug It In | Someone says this number is a solution. Plug it into every x and find out. |
| `6.EE.B.6-1` Use a variable for an unknown number | 6 | 🎟️ Level Editor: Mystery Number | Every gate has a price, but nobody knows how many will come. Write code that works for any number. |
| `6.EE.B.6-2` Know a variable can stand for any number in a set | 6 | 🧮 Level Editor: Any Number Fits | The letters are hungry for numbers. Feed them everything that fits, then build the stairs. |
| `6.EE.B.7-1` Solve x + p = q | 6 | ⚖️ Treasure Scale: What Is x? | Captain Clawdia drinks her tea on a balance beam. Keep it level, and you can work out what is in the chest. |
| `6.EE.B.7-2` Solve px = q | 6 | 🧑‍🚀 Airlock: One x Alone | The hatch only opens when one x is alone. Whatever you do to one chamber happens to the other. |
| `6.EE.B.7-3` Write and solve one-step equations from word problems | 6 | ⚖️ Treasure Scale: Story Problems | A tiny story hides a number. Put the story on the scale and find it. |
| `6.EE.B.8-1` Write x > c or x < c for a constraint | 6 | 🎢 Ride Gate: Write the Rule | Every ride has a rule, but the signs are blank. Set each one before the line gets here. |
| `6.EE.B.8-2` Know an inequality has infinitely many solutions | 6 | 🔎 Ride Gate: Endless Riders | The rule lets in more riders than anyone can count. Find some, even in the tiny spaces. |
| `6.EE.B.8-3` Graph inequalities on a number line | 6 | 💡 Ride Gate: Light the Track | The rule hangs over the gate. Light up exactly the piece of track where it is true. |
| `6.EE.C.9-1` Name which quantity depends on the other | 6 | 🎛️ Stream Stats: What Leads? | Your tiny channel runs on a homemade rig. Wire it so one thing leads and the other follows. |
| `6.EE.C.9-2` Write an equation relating two variables | 6 | 🔮 Marble Mayhem: Every Marble Home | A marble run on the garage wall. Hang the gates, let go, and watch the numbers change. |
| `6.EE.C.9-2` Write an equation relating two variables | 6 | 🤖 Mystery Machine: Build the Rule | Feed Gulp and read the board. Then build a machine that does the same! |
| `6.EE.C.9-3` Connect the equation to a table and graph | 6 | 🎆 Stream Stats: Drone Show | Tonight the stream ends with a drone show. One rule tells every drone where to fly. |
| `6.G.A.1-1` Find area of right triangles as half a rectangle | 6 | ✂️ Quilt Shop: Mixed Patches | Corners, slants and triangles for the dog's quilt, all mixed up. Which ones take only half? |
| `6.G.A.1-2` Find area of any triangle with base and height | 6 | ✂️ Quilt Shop: Triangle Patches | A very large dog needs his quilt mended. Every triangle has a twin that helps you measure it. |
| `6.G.A.1-3` Find area of parallelograms, trapezoids, and polygons by decomposing | 6 | ✂️ Quilt Shop: Slanted Patches | A very large dog needs his quilt mended. How many squares of cloth does each slanted patch take? |
| `6.G.A.2-1` Pack a prism with fractional unit cubes | 6 | 🧊 Box Studio: Half-Size Cubes | Some boxes are two and a half units long. Find the cubes that pack them with no empty strip. |
| `6.G.A.2-2` Apply V = l x w x h with fractions | 6 | 🫧 Box Studio: Foam Fill | Fragile cargo needs foam. Pump in exactly enough to fill the box to the brim. |
| `6.G.A.3-1` Draw polygons from vertex coordinates | 6 | 🛸 Drone Show: One Laser | One laser, one line, no jumping. Draw each shape round its corners, in order. |
| `6.G.A.3-2` Find side lengths with the same x or y coordinate | 6 | 🛸 Drone Show: Light Tubes | Cut each light tube so it fits exactly between two drones. The sky has no grid tonight. |
| `6.G.A.4-1` Draw nets of prisms and pyramids | 6 | 📦 Box Studio: Fold It Shut | The studio ships strange cargo in handmade boxes. Finish each flat net so it folds shut. |
| `6.G.A.4-2` Find surface area from nets | 6 | 🎁 Gift Wrap: Cover Every Face | These gifts are alive, and they want to stay a surprise. Cut paper for every side of the box. |
| `6.NS.A.1-1` Explain fraction division with models (how many 3/4 are in 2/3) | 6 | 🎬 Clip Studio: How Many Fit | There is a hole in the timeline. Fill it with clips, and trim the last one if you have to. |
| `6.NS.A.1-2` Compute quotients of fractions | 6 | 🎞 Clip Studio: Flip the Second | Four numbers, one line. Put each number over or under it, then play your answer on the timeline. |
| `6.NS.A.1-3` Solve word problems with fraction division | 6 | 🍲 Clip Studio: Shoot the Story | Every story problem is a scene. Shoot it one serving at a time and count what you used. |
| `6.NS.B.2-1` Use the standard long division algorithm | 6 | 🧾 Split the Bill: One Each | A long dinner, one bill, far too many people. Deal it out one place at a time. |
| `6.NS.B.2-2` Check quotients with multiplication | 6 | 🫙 Split the Bill: Trust Nobody | Dave did the division on a napkin. Before anyone pays, multiply it back. |
| `6.NS.B.3-1` Add and subtract multi-digit decimals | 6 | 🎆 Fireworks Barge: Right on the Beat | Every rocket needs time to climb. Set the clock to the hundredth so the sky hits the music. |
| `6.NS.B.3-1` Add and subtract multi-digit decimals | 6 | 🪄 Wand Shop: Count the Change | You paid with big gold coins. Count out the change the shopkeeper owes you. |
| `6.NS.B.3-2` Multiply decimals with the standard algorithm | 6 | 🍜 Split the Bill: Place the Point | The register knows the digits but lost the decimal point. The kitchen cooks whatever you say. |
| `6.NS.B.3-3` Divide decimals, including by a decimal divisor | 6 | 🪙 Split the Bill: Same Coins | The gumball machine by the door only takes whole coins. Change your money and the price, then buy. |
| `6.NS.B.4-1` Find the greatest common factor of two numbers up to 100 | 6 | 🎸 Merch Table: Most Packs | Loud Toast needs a van that runs. Turn the leftover stickers and pins into packs and sell them all. |
| `6.NS.B.4-2` Find the least common multiple of two numbers up to 12 | 6 | 🎆 Fireworks Barge: Burst Together | Two launchers, two rhythms. Plan the show so the golden shell opens the first time they burst together. |
| `6.NS.B.4-2` Find the least common multiple of two numbers up to 12 | 6 | 🦆 Frog Hops: Meet on a Pad | Two frogs, two sizes of jump. Hop them until they share a pad for the first time! |
| `6.NS.B.4-3` Use the distributive property to factor out a GCF (36 + 8 = 4(9 + 2)) | 6 | 🏷️ Merch Table: Write the Label | Every box needs a neon label that says what is inside. Fill one pack, copy it, light it up. |
| `6.NS.C.5-1` Use signed numbers for real situations (temperature, elevation, money) | 6 | 🌊 Deep Dive: Above and Below 0 | A glass tower goes on under the sea. Write each order and the pod really goes there. |
| `6.NS.C.5-2` Explain what 0 means in each situation | 6 | 🌊 Deep Dive: Where Zero Lives | Every scale in the tower lost its 0. Put it back where it belongs, then switch it on. |
| `6.NS.C.6-1` Know opposite numbers are on opposite sides of 0; -(-3) = 3 | 6 | 🌊 Deep Dive: Mirror Floors | The sea is a mirror. Every minus sign flips the pod over it. Light the floor where it lands. |
| `6.NS.C.6-2` Use signs of coordinates to name quadrants | 6 | 🛸 Drone Show: Four Quarters | The sky has four quarters. Send every drone to the right one before the lights go on. |
| `6.NS.C.6-3` Place integers and rational numbers on horizontal and vertical number lines | 6 | 🌊 Deep Dive: Land on the Spot | Doors under the sea open only at the exact spot. Park the pods and the boats right on their numbers. |
| `6.NS.C.6-4` Plot rational-number pairs on the coordinate plane | 6 | 🛸 Drone Show: Lights On | Two drones are missing from the picture. Fly them to their points, then switch the lights on. |
| `6.NS.C.7-1` Read inequalities as positions on a number line | 6 | ❄ Cold Front: Roll the Snowball | Two cities, two thermometers, one snowball. It always rolls down from the higher number. |
| `6.NS.C.7-1` Read inequalities as positions on a number line | 6 | 🚇 Switchyard: Below Zero Line | Every train has a number and a home station. Write the rule on the switch, press Go and watch them run. |
| `6.NS.C.7-2` Write and explain order statements in context | 6 | ❄ Cold Front: Coldest First | The snow is coming. Draw the cold front across the map, then write the headline. |
| `6.NS.C.7-3` Know absolute value is distance from 0 | 6 | ❄ Cold Front: Storm Ring | The radio tower stands at 0. Grow the ring until it just reaches the city. |
| `6.NS.C.7-4` Tell absolute value comparisons from order | 6 | ❄ Cold Front: Two Questions | Same three numbers, two questions. Hang each tag where it belongs before the report goes out. |
| `6.NS.C.8-1` Graph points in all four quadrants to solve problems | 6 | 🛸 Drone Show: City from Above | The city lies below like a map. Fly to the one point that finishes each picture. |
| `6.NS.C.8-2` Find distances between points with the same x or y | 6 | ⚽ Across the Axis: Penalty Kicks | A night game, lots of fog, and a goal that pops up out of the grass. Walk the distance, then kick it that far. |
| `6.RP.A.1-1` Describe a ratio relationship in words (3 to 2, 3 for every 2) | 6 | 🥁 Beat Lab: 3 for Every 2 | Program a drum machine with ratios. Swap the order and the drummer plays exactly that. Loudly. |
| `6.RP.A.1-2` Tell part-to-part from part-to-whole ratios | 6 | 💿 Beat Lab: Part or Whole | Cut a record out of kicks and snares. Every hit is one slice. All hits is the whole disc. |
| `6.RP.A.1-3` Represent ratios with tape diagrams and double number lines | 6 | 🎚️ Beat Lab: Line It Up | Two tapes, one song. Every box must be the same length, or the drummers drift apart. |
| `6.RP.A.2-1` Find the unit rate a/b for a ratio a:b | 6 | 🏁 Speedrun: One Second Flat | It's speed trial day on the salt flats. Set the laser gate where each racer will be after one second. |
| `6.RP.A.2-2` Use rate language ('per', 'for each') | 6 | 📻 Speedrun: Pit Talk | The pit crew only listens to the radio. Deal out the gear, then say what each one gets. |
| `6.RP.A.3-1` Make tables of equivalent ratios and find missing values | 6 | 🎨 Paint Shop: Same Color, Bigger Pot | Norman the chameleon would like to vanish. Paint each wall exactly his color, whatever size the pot is. |
| `6.RP.A.3-2` Plot ratio pairs on the coordinate plane and compare ratios | 6 | 🛰 Launch Line: Ratio Pairs | Tonight you run the drone show. Fly each pair of numbers to its spot, then fire the laser. |
| `6.RP.A.3-3` Solve unit price and constant speed problems | 6 | 📸 Speedrun: Photo Finish | Two racers, two totals, one winner. Cut each run down to a single second and let the judges look. |
| `6.RP.A.3-3` Solve unit price and constant speed problems | 6 | 🎧 Pulse Crew: On the Drop | You wire the lights for a sold-out show. Draw the strips so every lamp fires right on the drop. |
| `6.RP.A.3-4` Find a percent of a quantity as a rate per 100 | 6 | 📦 Drop Day: Percent of the Wall | The stock wall needs its limited boxes marked. Spray the right share before the doors open. |
| `6.RP.A.3-5` Find the whole given a part and the percent | 6 | 🔋 Power Bank: Find the Whole | You know how much charge is in there and what percent that is. Build the battery it came from. |
| `6.RP.A.3-6` Convert measurement units with ratios | 6 | 🪵 Speedrun: Plank the Crack | The salt flat has cracks, and the planks come in other units. Build a bridge that just reaches. |
| `6.SP.A.1-1` Tell statistical questions from non-statistical ones | 6 | 📻 Podcast Poll: Worth Asking? | Your late-night show polls ten callers about anything. Find the questions that are worth it. |
| `6.SP.A.1-2` Know statistical questions expect variability | 6 | ☎️ Podcast Poll: Call It First | Ten callers are on the line. Guess where their answers will land before you open the lines. |
| `6.SP.A.2-1` Describe a distribution by center, spread, and shape | 6 | 🎥 Track Meet: Camera Crew | Your crew films the race. Light up the crowd first, then learn to show the whole story in one shot. |
| `6.SP.A.2-2` Recognize clusters, gaps, and outliers | 6 | 🚁 Track Meet: Spot the Loner | From above, the whole field makes sense. Mark the clusters, the empty stretches and the outlier. |
| `6.SP.A.3-1` Know a measure of center summarizes with one number | 6 | 📋 Scout Report: The Fair Share | The Midnight League needs players. Boil every rookie down to one honest number and sign the team. |
| `6.SP.A.3-2` Know a measure of variability describes spread | 6 | 🌙 Scout Report: Steady or Wild | Two players can have the same middle and be nothing alike. Measure who is steady and who is wild. |
| `6.SP.A.3-3` Find the mean as a fair share | 6 | 🦫 Level the Towers: Fair Share | The beavers want to carry the same load. Share the blocks, and later say it before you do it! |
| `6.SP.B.4-1` Make a dot plot | 6 | 📸 Track Meet: Dot Plot Photo | The number line is painted on the track. Send every runner to the right mark, then take the photo. |
| `6.SP.B.4-2` Make a histogram with equal intervals | 6 | 📊 Track Meet: Equal Hurdles | Runners drop from the gate into bins. Set the hurdles so that every bin is fair. |
| `6.SP.B.4-3` Make a box plot from the five-number summary | 6 | 📦 Track Meet: Box of Runners | Runners stand in order. Plant the flags and a box plot draws itself on the track. |
| `6.SP.B.5-1` Report the number of observations | 6 | 🪑 Podcast Poll: One Chair Each | Everyone who answered the poll is coming to the studio. Lead every guest to a chair. |
| `6.SP.B.5-2` Describe what was measured and how | 6 | 🏷️ Podcast Poll: 150 What? | The intern wrote down numbers and nothing else. Finish the report before you read it on air. |
| `6.SP.B.5-3` Find median, mean, IQR, and mean absolute deviation | 6 | 🪢 Rivals: Rope and Fold | How spread out is a team? Measure it with ropes, or line everybody up and fold the team in half. |
| `6.SP.B.5-3` Find median, mean, IQR, and mean absolute deviation | 6 | 👑 Level the Towers: The Middle One | The beavers have a parade! Line them up, shortest to tallest, and crown the one in the middle. |
| `6.SP.B.5-4` Choose measures that fit the shape of the data | 6 | 🌬️ Paper Plane Lab: One Wild Throw | Whoosh! One throw catches the wind. Lay the landing mat where the next five planes will really come down. |
| `6.SP.B.5-4` Choose measures that fit the shape of the data | 6 | ☄️ Scout Report: One Wild Night | One strange game can make a whole report lie. Find out which number to trust, then file it. |
| `7.EE.A.1-1` Combine like terms with rational coefficients | 7 | 🕹️ Neon Tiles: Shorter Signs | Oz pays for every glowing letter. Join the tiles, zap the opposites and make his signs shorter. |
| `7.EE.A.1-2` Expand expressions with negative coefficients | 7 | 👾 Neon Tiles: Flip the Box | A box of tiles, a minus beam and a high score to beat. Copy the box, then flip everything in it. |
| `7.EE.A.1-3` Factor linear expressions (6x + 9 = 3(2x + 3)) | 7 | 🟦 Neon Tiles: One Rectangle | Fold the bars, fold the squares, and lock them into one glowing rectangle. Gary never got this far. |
| `7.EE.A.2-1` Explain what an equivalent form reveals (a + 0.05a = 1.05a) | 7 | ⚡ Power Bank: One Move | Two pieces or one battery? Fuse the price and its boost, then test it on any price you like. |
| `7.EE.A.2-2` Choose a form that answers the question | 7 | 🧳 Power Bank: Pack It to Answer | Same parts, different packing. Pack the cases so the answer to the question is right there. |
| `7.EE.B.3-1` Convert between forms to solve (fractions, decimals, percents) | 7 | 🔌 Power Bank: The Converter | Percents, fractions, decimals: every plug is different. Convert first, then finish the job. |
| `7.EE.B.3-2` Estimate to check reasonableness | 7 | 🥡 Food Truck Night: Ballpark Hatch | Slide the hatch to where the answer should land. The right slip flies in. The silly ones go splat. |
| `7.EE.B.4-1` Solve px + q = r and p(x + q) = r | 7 | 🧲 Marble Mayhem: Roll It Back | A marble went through two gates and came out as 20. Roll it back to see what it was. |
| `7.EE.B.4-1` Solve px + q = r and p(x + q) = r | 7 | ⚖️ Treasure Scale: Two Steps | Now there is more than one chest, and every chest holds the same. Two steps will crack them. |
| `7.EE.B.4-2` Compare algebraic and arithmetic solutions | 7 | 🗝️ Airlock: Two Keys | This hatch has two locks. One wants an equation, one wants plain numbers. Turn both. |
| `7.EE.B.4-3` Solve px + q > r | 7 | 🪞 Ride Gate: Mirror Line | Get x alone, but watch the mirror at zero. Some moves swap the two sides. |
| `7.EE.B.4-3` Solve px + q > r | 7 | ✂ Switchyard: Write It Short | The old switch sign is far too long. Write a short one that sends every train the same way. |
| `7.EE.B.4-4` Graph and interpret the solution set | 7 | 🪧 Ride Gate: Say What It Means | A rule is only useful if people get it. Light the track, then hang the right words. |
| `7.G.A.1-1` Find actual lengths from a scale drawing | 7 | 🏠 Tiny House: The Real Size | The tiny family drew a plan. Carry it upstairs, lay it end to end, and build the real thing! |
| `7.G.A.1-2` Find actual areas from a scale drawing | 7 | 💡 Projection Map: Light Every Tile | The plan is tiny. The wall is huge. Find out how many tiles of light it takes to cover the real thing. |
| `7.G.A.1-3` Redraw at a different scale | 7 | 🎞️ Projection Map: Same Wall, New Slide | New projector, new scale. Redraw the slide so the picture on the wall stays exactly the same. |
| `7.G.A.2-1` Draw triangles from given angle or side measures | 7 | 🎪 Stage Rig: Swing It Shut | The Loud Librarians play tonight. Build the light trusses from bars and corners, or it stays dark. |
| `7.G.A.2-2` Know when conditions give one, many, or no triangle | 7 | 🎤 Stage Rig: One, Many or None | Every order for a truss is a riddle. Does it fit one truss, many, or none at all? |
| `7.G.A.3-1` Describe 2D shapes from slicing prisms and pyramids | 7 | 🔴 Laser Slice: Boxes and Pyramids | The glass museum is closed. You have a laser and until sunrise. Cut five perfect slices. |
| `7.G.A.3-2` Describe slices of cylinders, cones, spheres | 7 | 🔵 Laser Slice: Round Glass | Tonight it is the round room: tubes, cones and one very smug glass ball. Slice them all. |
| `7.G.B.4-1` Relate radius, diameter, and circumference | 7 | 🛞 Paint Roller Road: Turn After Turn | A wheel with wet paint, and a hamster on top. Plant the flag where it will stop! |
| `7.G.B.4-1` Relate radius, diameter, and circumference | 7 | 🛞 Paint Roller Road: One Full Turn | A wheel with wet paint rolls down the road. How long a stripe does one turn paint? |
| `7.G.B.4-2` Use C = 2(pi)r and A = (pi)r^2 | 7 | 🍪 Frosting Factory: Frosting or Sprinkles | Frosting covers the top. Sprinkles go round the edge. Which number goes with which? |
| `7.G.B.4-3` Derive the area formula informally | 7 | 🍪 Frosting Factory: Radius Squares | How much frosting covers a round cookie? Watch the trick, then try it. |
| `7.G.B.5-1` Use supplementary, complementary, vertical, and adjacent angle facts | 7 | 🎤 Laser Harp: Angle Pairs | Your harp has strings made of light. Fog hides one of them. Find its angle and strum. |
| `7.G.B.5-2` Write and solve equations for unknown angles | 7 | 📐 Corner Tear: Special Triangles | Square corners and matching corners. The straight-line trick still finds the missing ones! |
| `7.G.B.6-1` Find area of composite 2D figures | 7 | 🎨 Mural Wall: Odd Shapes | The city gave you five odd walls. Cover each one exactly once and buy just enough paint. |
| `7.G.B.6-2` Find volume of right prisms | 7 | 🖨️ Box Studio: Layer Printer | Odd parcels need odd boxes. Stand each shape on its base and print it one layer at a time. |
| `7.G.B.6-3` Find surface area of prisms and cylinders | 7 | 🎁 Gift Wrap: The Faces You Cannot See | Someone looks out of every bare side of this box. Even the sides you cannot see need paper! |
| `7.NS.A.1-1` Know opposites combine to 0 | 7 | 🎈 Hot Air Balloon: Cancel the Gust | The customer cannot find the wallet, and the wind is coming. Load the basket so you do not move at all. |
| `7.NS.A.1-1` Know opposites combine to 0 | 7 | 🥪 Zero-G Hall: Stop the Sandwich | In space, nothing stops by itself. Strap thruster cans on a runaway sandwich and let go. |
| `7.NS.A.1-2` Show p + q as moving |q| from p on a number line | 7 | 🎈 Hot Air Balloon: Heavy Sandbags | Parcels for the canyon town! A little balloon is +1 and lifts you. A sandbag is −1 and sinks you. |
| `7.NS.A.1-2` Show p + q as moving |q| from p on a number line | 7 | 🧯 Zero-G Hall: Chair Pilot | You have an office chair and a fire extinguisher. One blast is one move. Where will you stop? |
| `7.NS.A.1-3` Rewrite subtraction as adding the opposite | 7 | 🎈 Hot Air Balloon: Throw Out the Sandbags | Every door in this canyon has a number. Minus means take something off. What happens when you throw out a sandbag? |
| `7.NS.A.1-3` Rewrite subtraction as adding the opposite | 7 | 🥨 Zero-G Hall: Cans Off | Someone strapped far too many thrusters on the snacks. Pull cans off until the claw can catch them. |
| `7.NS.A.1-4` Find distance as absolute value of the difference | 7 | 🎬 Time Warp: How Far Apart | Two camera drones hover over the film set. Join them with a strip of film that is just long enough. |
| `7.NS.A.1-5` Add and subtract rational numbers fluently | 7 | 🎈 Hot Air Balloon: Mixed Moves | Now every balloon and every sandbag counts for 0.5. Read both signs, then find the right door. |
| `7.NS.A.2-1` Know the sign rules for multiplication | 7 | 🎞️ Time Warp: Roll It Backward | The drone flies left or right. The film runs forward or in reverse. Put the landing pad where it ends up. |
| `7.NS.A.2-2` Divide integers and know the quotient is rational | 7 | 📽️ Time Warp: Find the Frame | We need the frame where the drone passed the star. Turn the wheel to find that second, before or after the start. |
| `7.NS.A.2-3` Use properties to multiply and divide rational numbers | 7 | 📼 Time Warp: Flip the Whole Reel | A pie in the face, played backward! Grab the film and flip it over, every piece of it. |
| `7.NS.A.2-4` Convert fractions to decimals with long division; terminating or repeating | 7 | 🎹 Loop Station: Catch the Loop | Every fraction hides a tune. Print it one digit at a time, and find out if it ends or loops forever. |
| `7.NS.A.3-1` Solve real problems with all four operations on rational numbers | 7 | 🌮 Food Truck Night: Close the Till | Money comes in, money goes out, and the freezer has a mind of its own. Follow every ticket to the end of the night. |
| `7.NS.A.3-2` Use estimation to check | 7 | 🌶️ Food Truck Night: Salsa on the Receipt | Salsa got on the printer. It hid the sign and the decimal point. Use a quick estimate to put them back. |
| `7.RP.A.1-1` Compute unit rates from ratios of fractions | 7 | 🎚️ Pulse Crew: Split Second | The crew only timed a part of a beat. How far does the pulse run in a whole one? Wire it up! |
| `7.RP.A.1-1` Compute unit rates from ratios of fractions | 7 | ⏱ Speedrun: The Full Hour | Endurance day. You only saw a piece of the drive. Build the road for one full hour. |
| `7.RP.A.1-2` Interpret the unit rate in context | 7 | 🪧 Speedrun: Build the Sign | The rate signs blew away in the night. Work out what each machine does and build its sign again. |
| `7.RP.A.2-1` Decide if a relationship is proportional from a table or graph | 7 | 🛰 Launch Line: Proportional or Not | One laser. One launch pad. Find out which drone crews really fly in proportion. |
| `7.RP.A.2-2` Find the constant of proportionality | 7 | 🛹 Skate Ramp: How Steep? | Build a ramp up to the roof! Set how far UP it goes for every 1 step OVER. |
| `7.RP.A.2-2` Find the constant of proportionality | 7 | 🎯 Launch Line: Trick Shot | One mirror, one laser, one faraway drone. You only get to set the height above 1. |
| `7.RP.A.2-2` Find the constant of proportionality | 7 | 💦 Splash Zone: One Notch | A giant slingshot, a roof full of friends, one paddling pool. Test it short, then go for the big shot. |
| `7.RP.A.2-3` Write equations y = kx | 7 | 🛰 Launch Line: Write the Rule | Program the drones with one short rule. Get it right and they all fly into the rings. |
| `7.RP.A.2-4` Explain what (0,0) and (1, r) mean on the graph | 7 | 🛰 Launch Line: What the Point Says | Every glowing drone is a message. Read it, then act it out at the rooftop stand. |
| `7.RP.A.3-1` Solve percent increase and decrease problems | 7 | 📈 Drop Day: Resale Watch | Resale prices jump all day. Measure each jump and post the percent before the chat does. |
| `7.RP.A.3-2` Solve tax, tip, discount, interest problems | 7 | 🎟 Drop Day: Stack the Deals | Two deals on one pair. Grandma says half off twice means free. Is she right? |
| `7.RP.A.3-2` Solve tax, tip, discount, interest problems | 7 | 👟 Drop Day: Percent Off | It's release day at the sneaker shop. Set every price right before the line gets in. |
| `7.RP.A.3-3` Find percent error | 7 | 🎯 Power Bank: Percent Error | The toaster guesses everything. You check how far off each guess really was. |
| `7.SP.A.1-1` Know a sample can represent a population | 7 | 🍲 Taste Test: A Fair Table | The kitchen can ask only a few students what to cook. Seat a table that speaks for the whole school. |
| `7.SP.A.1-2` Know random sampling gives representative samples | 7 | 🥄 Taste Test: Stir First | All the carrots float on top. Mix the pot before you dip, or your spoon will tell a fib. |
| `7.SP.A.2-1` Estimate a population value from a sample | 7 | 🫘 Taste Test: Count Without Counting | How many beans are in the pot? Nobody wants to count them. Drop in some blue ones and take a scoop. |
| `7.SP.A.2-1` Estimate a population value from a sample | 7 | 🍅 Taste Test: Soup for Everyone | You asked a few students. Now cook for the whole school: not one bowl short, no soup on the ceiling. |
| `7.SP.A.2-2` Use multiple samples to judge variation | 7 | 🥕 Taste Test: No Two Spoons | Same pot, new spoon, new number. See how much samples wobble, then catch the next three in a net. |
| `7.SP.B.3-1` Judge overlap of two distributions | 7 | 🏆 Rivals: Mixed or Clear | Two teams, one line. Pull each hill to its real spread and see how many players get mixed up. |
| `7.SP.B.3-2` Express the difference in centers as a multiple of spread | 7 | 🤖 Rivals: Spread Jumps | A robot jumps from one team's mean to the other. Each jump is exactly one spread long. |
| `7.SP.B.4-1` Use measures of center and variability to compare two samples | 7 | 🎯 Rivals: Two Trophies | Two trophies tonight: one for the higher team, one for the steadier team. Star players do not count double. |
| `7.SP.B.4-1` Use measures of center and variability to compare two samples | 7 | ✉️ Paper Plane Lab: Air Mail | Three paper planes, one important letter. Test them, watch where they land, and pick the one you trust. |
| `7.SP.B.4-2` Draw informal conclusions | 7 | 👑 Rivals: Rematch | One team is ahead today. Would it win again tomorrow? Run rematches before you hand over the crown. |
| `7.SP.C.5-1` Express probability as a number from 0 to 1 | 7 | 🔮 Capsule Machine: Never to Always | You are the mechanic of a machine with a face. Set the chance of gold on a tube from 0 to 1. |
| `7.SP.C.5-2` Interpret near 0, near 1/2, near 1 | 7 | 🛸 Capsule Machine: Unlikely Is Not Never | Every machine needs a word: impossible, unlikely, even chance, likely or certain. Tag them, then run them. |
| `7.SP.C.6-1` Estimate probability from long-run frequency | 7 | 🔎 Capsule Machine: Curtain Call | One of three machines hides under a curtain. Crank it, watch what falls out, and catch it. |
| `7.SP.C.6-1` Estimate probability from long-run frequency | 7 | 🏀 Free Throw Lab: The Line Settles | How good is this robot, really? Run shot after shot until the jumpy line calms down. |
| `7.SP.C.6-2` Predict frequencies from probabilities | 7 | 🕵️ Free Throw Lab: Who Made It Up? | Every robot wrote down how often it scored. One stayed home and made its number up. Catch the faker. |
| `7.SP.C.6-2` Predict frequencies from probabilities | 7 | 🤖 Free Throw Lab: No Shot Is Due | Predict hundreds of shots from one little wheel. Then face a losing streak and keep your cool. |
| `7.SP.C.7-1` Build a uniform model (equally likely outcomes) | 7 | 🎡 Capsule Machine: Fair Slices | Turn a dome of capsules into a wheel. Every capsule gets one slice, and all slices are the same size. |
| `7.SP.C.7-2` Build a model from observed frequencies | 7 | 👾 Capsule Machine: Mystery Twin | Somebody painted the dome black. You only know what came out. Build a twin that behaves the same. |
| `7.SP.C.7-3` Compare theoretical and experimental results | 7 | 🎲 Free Throw Lab: Fine or Fishy | Someone sneaked bad dice and bad robots into the lab. Find them, but do not blame the good ones. |
| `7.SP.C.8-1` Know a compound probability is the fraction of outcomes in the sample space | 7 | 🕶 Outfit Builder: Dressed in the Dark | The power is out and the stylist grabs clothes at random. Mark the looks that fit and read the chance. |
| `7.SP.C.8-2` List sample spaces with tables and tree diagrams | 7 | 👗 Outfit Builder: Every Look | Fashion week. Send every possible look down the runway. Forget one, and somebody walks out with no pants. |
| `7.SP.C.8-3` Design simulations for compound events | 7 | 🌧️ Free Throw Lab: Build the Experiment | Two shots in a row? Rain all weekend? Build a machine that plays it out hundreds of times. |
| `8.EE.A.1-1` Apply product and quotient rules | 8 | 💗 Go Viral: Join the Waves | Every wave of sharing is one frame of film. Join the strips, or undo a few frames. |
| `8.EE.A.1-2` Use zero and negative exponents | 8 | 💗 Go Viral: Rewind | The post is everywhere. Rewind it, back to the first phone, and then further still. |
| `8.EE.A.2-1` Solve x^2 = p and x^3 = p | 8 | 🎤 LED Wall: Both Sides of Zero | The stage floor is a number line. Tape every spot where the singer lights up exactly the right wall. |
| `8.EE.A.2-2` Know perfect squares and cubes | 8 | 🎤 LED Wall: Use Every Panel | The truck is full of panels and the doors open soon. Build one perfect square and leave nothing over. |
| `8.EE.A.3-1` Write very large and small numbers in scientific notation | 8 | 🚀 Star Mail: Shipping Labels | Space mail only takes short labels. Slide the point until one digit is in front, and let the engine carry the rest. |
| `8.EE.A.3-2` Compare quantities as multiples of powers of 10 | 8 | 🪐 Star Mail: How Many Times? | The space post measures worlds. Grow a tiny one until it fits the giant, and match engines before you compare. |
| `8.EE.A.4-1` Multiply and divide in scientific notation | 8 | 🔥 Star Mail: Join the Engines | Two ships become one. Multiply the cargo, join the engines, and launch. |
| `8.EE.A.4-2` Add and subtract in scientific notation | 8 | 📦 Star Mail: Match, Then Add | Load two parcels on one rocket. First match their engines, then close the nose cone on the cargo. |
| `8.EE.A.4-3` Read calculator scientific notation (E notation) | 8 | 🧮 Star Mail: Calculator Code | The old mail scanner has a tiny screen. It writes 2.5E6. Pull the tape to print the number the long way. |
| `8.EE.B.5-1` Graph proportional relationships and read the unit rate as slope | 8 | 🚠 Downhill: How Far in One? | New lifts are going up. How far does each one climb in just one second? |
| `8.EE.B.5-2` Compare proportional relationships given in different forms | 8 | 🥇 Downhill: Lift Race | One lift has a rule, one has a table. Tilt both hills to the same scale and see who really wins. |
| `8.EE.B.6-1` Use similar triangles to show slope is constant | 8 | ⛷️ Downhill: Gates in the Fog | The run is one straight line, but fog hides the next gate. Find its height from the gates you can see. |
| `8.EE.B.6-2` Derive y = mx for lines through the origin | 8 | 🌙 Downhill: Night Groomer | After dark the groomer drives any rule you give it. Write the rule that starts at (0, 0) and hits every gate. |
| `8.EE.B.6-3` Derive y = mx + b for lines with intercept b | 8 | 🛖 Downhill: The Start Hut | Every run has a start hut and a tilt. Set both, read the rule, and drop in. |
| `8.EE.C.7-1` Know equations can have one, infinitely many, or no solutions | 8 | 🚪 Airlock: One, None or Every | Some doors open for one number. Some open for every number. Some never open. Which is this? |
| `8.EE.C.7-2` Solve equations with variables on both sides | 8 | ⚖️ Treasure Scale: Both Sides | Now there are chests on both sides of the scale. Every chest still holds the same. |
| `8.EE.C.7-3` Solve equations needing distribution and combining like terms | 8 | 📦 Airlock: Unpack the Pods | Cargo is stuck in sealed pods. Unpack every pod the right way, then get x alone. |
| `8.EE.C.7-4` Solve equations with fraction and decimal coefficients | 8 | 🚀 Airlock: Clear the Fractions | Half cans, thirds, loose decimals. One booster can make them all whole, if everybody gets it. |
| `8.EE.C.8-1` Know a solution is where two lines intersect | 8 | 📍 Ride Wars: The Same-Price Spot | Two ride apps, two price rules. Drop the pin where both rides cost exactly the same. |
| `8.EE.C.8-1` Know a solution is where two lines intersect | 8 | 🎬 One Take: Both in the Frame | Two window lifts pass on a hotel wall in the rain. You get one take to film the hand-over. |
| `8.EE.C.8-2` Solve systems by graphing and estimation | 8 | 🗺️ Ride Wars: Draw the Roads | The map lost both roads. Tilt each one to fit its rule, then pin the spot where they cross. |
| `8.EE.C.8-3` Solve systems by substitution and elimination | 8 | 🎟️ Ride Wars: One Color Gone | Two mystery ticket prices, two receipts. Make one color vanish and the rest is easy. |
| `8.EE.C.8-4` Write and solve systems from word problems | 8 | 🧾 Ride Wars: Write the Rules | The boss only talks in stories. Turn each one into two rules, and the street acts them out. |
| `8.F.A.1-1` Know a function gives exactly one output per input | 8 | 🎬 Clay Film: One Frame, One Spot | Pose a lump of clay frame by frame, press Play, and watch your own film. Every frame needs Smudge in exactly one spot. |
| `8.F.A.1-1` Know a function gives exactly one output per input | 8 | 🥨 Snack Machine: One Coin, One Snack | 2:07 a.m. The snack machine jams. Feed it a coin, find the slot with two wires, and pull a plug. |
| `8.F.A.1-2` Tell functions from non-functions in tables and graphs | 8 | 🎥 Clay Film: Catch the Twin | Some films glitch: Smudge shows up twice in one frame. Slide the camera along and catch the twin, if there is one. |
| `8.F.A.1-2` Tell functions from non-functions in tables and graphs | 8 | 📈 Snack Machine: Tables and Dots | The same machines, written as a table and as dots on a grid. Find the ones that jam. |
| `8.F.A.2-1` Compare rates of change across tables, graphs, equations, words | 8 | 🏁 Stream Stats: Growth Race | Rival channels are climbing. Rank them by how fast they grow, then run the race. |
| `8.F.A.2-2` Compare initial values | 8 | 🎬 One Take: First Positions | Two actors, two scripts written in different ways. Put both on their first mark, then roll. |
| `8.F.A.2-2` Compare initial values | 8 | 📼 Stream Stats: Head Start | Every channel says it began with nothing. Rewind the tape to hour 0 and check. |
| `8.F.A.3-1` Know y = mx + b graphs as a line | 8 | 🎬 Growth Check: Bar or Rope? | Film a rule frame by frame. Then drop a steel bar on the tops and see if it lies flat. |
| `8.F.A.3-2` Give examples of nonlinear functions | 8 | 🎞️ Growth Check: Make It Bend | The director is tired of straight lines. Shape films that grow, but never in a line. |
| `8.F.B.4-1` Find rate of change and initial value from two points or a table | 8 | 🛹 Skate Ramp: Platform to Platform | This ramp starts on a low roof. Count the CHANGE: how far over, how far up? |
| `8.F.B.4-1` Find rate of change and initial value from two points or a table | 8 | 🩱 Splash Zone: Where It Starts | The slingshot stands partway along the tape. A shot with no pull just plops down there. And the big one? |
| `8.F.B.4-2` Write a linear function from a description | 8 | 🕯️ Growth Check: Film the Story | Every story hides a rule. Set how it starts and how it changes, then play the film. |
| `8.F.B.4-3` Interpret rate and initial value in context | 8 | 💬 Growth Check: Caption This | The film has a rule but no captions. Say what each number means, then play it back. |
| `8.F.B.5-1` Describe where a graph increases, decreases, or stays constant | 8 | 🎢 Coaster Graph: Build the Ride | Each ride comes with a graph and no track. Build a track that makes the same graph. |
| `8.F.B.5-2` Sketch a graph from a story | 8 | 🎡 Coaster Graph: Sketch the Story | Your finger is the remote control. Draw a line, and Doug the gnome does what it says. |
| `8.G.A.1-1` Know rigid motions keep lines and lengths | 8 | 🪩 Choreo: Same Pole, New Spot | A rooftop crew dances with glow poles. Set the landing pole to the right length before they arrive. |
| `8.G.A.1-2` Know rigid motions keep angle measures | 8 | 🪭 Choreo: Fan Flip | The crew dances with giant folding fans. Each fold is 10 degrees. Open the landing fan to match. |
| `8.G.A.1-3` Know parallel lines stay parallel | 8 | 🚁 Choreo: Never Cross | Two lanes of dancers move as one. Set lane 2 so the light beams never cross, even across the whole city. |
| `8.G.A.2-1` Show two figures are congruent with a sequence of rigid motions | 8 | 🧸 Back in Place: Turn and Flip | The toy is the right shape, but it is facing another way. Turn it, flip it, slide it home! |
| `8.G.A.2-2` Describe the sequence precisely | 8 | 📝 Choreo: Copy the Steps | Another crew wants your routine. Write step cards so exact that they land on every teal mark. |
| `8.G.A.3-1` Find coordinates after translations and reflections | 8 | 🧸 Back in Place: Slide by the Rule | The toys came alive! Someone is coming. Slide each toy to its place by the rule. |
| `8.G.A.3-1` Find coordinates after translations and reflections | 8 | 👻 Ghost Pinball: Aim at the Mirror | A polite ghost is stuck in this pinball table. Bounce the ball off the mirror and light up his five letters. |
| `8.G.A.3-2` Find coordinates after rotations | 8 | 💿 Choreo: Spin to the Spot | The floor spins like a record. Light the tile where the dancer will land. |
| `8.G.A.3-2` Find coordinates after rotations | 8 | 💿 Ghost Pinball: The Spinning Disc | The letters ride on a spinning disc. Launch the ball at the spot where each one will stop. |
| `8.G.A.3-3` Find coordinates after dilations | 8 | 🔦 Projection Map: Follow the Beam | The projector stands at (0, 0). Drag every light to the spot where its beam lands on the wall. |
| `8.G.A.4-1` Show figures are similar with rigid motions and dilations | 8 | 🎨 Projection Map: Cover the Mural | Move the light onto the painted shape. Slide it, turn it, flip it, zoom it. Then say what kind of match it is. |
| `8.G.A.4-2` Describe the sequence of transformations | 8 | 📽️ Projection Map: Run the Cues | Write the cue list: zoom, slide, turn, flip. Then run the show and see if the light lands on the paint. |
| `8.G.A.5-1` Explain the triangle angle sum | 8 | 📐 Corner Tear: The Third Corner | Tear the corners off a paper triangle and something surprising happens. Watch! |
| `8.G.A.5-2` Use angles formed by parallel lines and a transversal | 8 | 🎹 Laser Harp: Parallel Rails | One string crosses two parallel rails of light. Know one angle and you know all eight. |
| `8.G.A.5-3` Use AA to show triangles are similar | 8 | 🎸 Laser Harp: Same Shape | The big triangle over the stage needs a small twin. Swing two beams until the shape matches. |
| `8.G.B.6-1` Explain a proof of the Pythagorean Theorem | 8 | 🟦 Mural Wall: The Sliding Proof | Four tiles, one square frame. Slide them around and an old, famous rule proves itself. |
| `8.G.B.6-2` Explain the converse | 8 | 📐 Mural Wall: Square Corners | A crooked frame ruins a mural. Use three numbers to tell if a corner is really square. |
| `8.G.B.7-1` Find a missing side of a right triangle | 8 | 🪢 Zip Line Rescue: How Long a Rope? | Somebody is on the roof again. Run a zip line over the pool, just long enough to reach the landing pad. |
| `8.G.B.7-1` Find a missing side of a right triangle | 8 | 🪢 Zip Line Rescue: The Missing Side | The rope is cut already. Slide the landing pad, or pull the roof up, until the rope just fits. |
| `8.G.B.7-2` Use it in 3D problems | 8 | 🏙️ Rooftop Run: Corner to Corner | Stretch a rope through a glass tower, from the bottom corner to the far top corner. Then swing some ladders. |
| `8.G.B.8-1` Draw a right triangle between two points | 8 | 🪁 Rooftop Run: Plank and Ladder | Cross the city without touching the street. Lay a plank along and a ladder up, each exactly long enough. |
| `8.G.B.8-2` Apply the theorem to find distance | 8 | 🎯 Rooftop Run: The Straight Leap | Fly straight from roof to roof on a cable. Cut it to the exact length first. |
| `8.G.C.9-1` Use V = (pi)r^2h for cylinders | 8 | 🍮 Jelly Tower: Round Molds | Round molds! One layer is a circle: π × r × r. Then stack the layers. |
| `8.G.C.9-2` Use V = 1/3(pi)r^2h for cones | 8 | 🍦 Gelato Lab: Cones | At the Gelato Lab every pour is measured in π. Fill the cones, not the floor. |
| `8.G.C.9-3` Use V = 4/3(pi)r^3 for spheres | 8 | 🍨 Gelato Lab: Perfect Scoops | The lab wants perfectly round scoops. Shape a block of gelato, melt it, and fill the ball. |
| `8.NS.A.1-1` Know irrational numbers have non-repeating decimals | 8 | 📼 Loop Station: Never the Same Twice | Some tapes end. Some loop. A few go on forever and never loop. Wrap each one round the drum to find out. |
| `8.NS.A.1-2` Convert repeating decimals to fractions | 8 | 💿 Loop Station: Peel the Tails | This decimal goes on forever. Slide a copy of it, peel off the endless tails, and fit it into one fraction. |
| `8.NS.A.2-1` Estimate square roots between whole numbers | 8 | 📏 LED Wall: Between the Posts | A square wall rolls out from 0 and stops who knows where. Catch its edge between two posts. |
| `8.NS.A.2-2` Place irrational numbers on a number line | 8 | 💡 LED Wall: Hang the Lights | Every light has a strange number: √5, π, √10. Hang each one over its exact spot before the show. |
| `8.SP.A.1-1` Make scatter plots for two variables | 8 | 👟 Hype Index: Hang the Drop | Hang every pair on the light wall at its hype and its price. Then see to the laces. |
| `8.SP.A.1-2` Describe association: positive, negative, none, linear, nonlinear | 8 | 🌶️ Hype Index: Wrap the Cloud | Shape a glowing tube around the cloud of dots, as tight as it goes. Its shape tells you what the dots do. |
| `8.SP.A.1-3` Identify clusters and outliers | 8 | 🎯 Hype Index: Rope Off | The crowd has split into groups. Rope off each one, and spot the pair that belongs to nobody. |
| `8.SP.A.2-1` Draw a line that fits the data informally | 8 | ⚡ Hype Index: Lay the Beam | Lay a beam of light through a cloud of dots. Every dot pulls on it. Find the spot where it hangs still. |
| `8.SP.A.2-2` Judge how well the line fits | 8 | 🔎 Hype Index: Check the Intern | The intern draws a line for every cloud, and loves to start at zero. Test each one. Fix it, or sign it off. |
| `8.SP.A.3-1` Predict with the equation of a linear model | 8 | 📣 Hype Index: Call the Price | The model knows what a pair will sell for. Drop the ticket in the right slot and build the number. |
| `8.SP.A.3-2` Interpret slope and intercept in context | 8 | 💬 Hype Index: What It Means | Say what the numbers in a model mean. The stairs on the wall do exactly what your sentence says. |
| `8.SP.A.4-1` Make two-way frequency tables | 8 | 📣 Club Fair: Fill the Lawn | The school lawn is a giant two-way table. Hang each number where those kids really stand. |
| `8.SP.A.4-2` Use relative frequencies to find associations | 8 | 🗞️ Club Fair: Fair Shares | The school paper needs a true headline. Pull both groups to 100%, then compare the shares. |
| `A-APR.A.1-1` Add and subtract polynomials | Algebra 1 | ➖ Subtract Every Term | Subtracting a polynomial means subtracting every one of its terms. The minus sign reaches all the way through the bracket. |
| `A-APR.A.1-2` Multiply polynomials | Algebra 1 | 🔳 Multiply Every Pair | To multiply two brackets, every term in the first meets every term in the second. Four products, then combine. |
| `A-APR.A.1-3` Know polynomials are closed under these operations | Algebra 1 | 🔒 Stays a Polynomial | Add, subtract or multiply polynomials and you always get a polynomial. Division is the one that can break out. |
| `A-CED.A.1-1` Write linear equations and inequalities from situations | Algebra 1 | 📱 At Most, At Least Equations | A situation with a limit becomes an inequality. At most means ≤. At least means ≥. Exactly means =. |
| `A-CED.A.1-2` Write quadratic and exponential equations from situations | Algebra 1 | 🦠 Doubling Needs an Exponent | Adding the same amount each step is linear. Multiplying by the same factor each step is exponential. Choose the right kind of equation. |
| `A-CED.A.2-1` Write equations relating two quantities | Algebra 1 | 🚕 Two Quantities, One Equation | An equation in two variables ties two quantities together. Decide which one depends on the other before you write it. |
| `A-CED.A.2-2` Graph them with labeled, scaled axes | Algebra 1 | 🏷️ Label and Scale the Graph | A graph without labels and even scales cannot be read. Name both axes, give units, and count in equal steps. |
| `A-CED.A.3-1` Write constraints as equations or inequalities | Algebra 1 | 🍕 All the Constraints | A real situation has more than one limit. The budget is one. You also cannot buy a negative number of things. |
| `A-CED.A.3-2` Decide whether a solution is viable in context | Algebra 1 | 🤔 Does the Solution Make Sense? | A pair of numbers can satisfy the inequality and still be nonsense. You cannot buy −1 pizzas or half a ticket. |
| `A-CED.A.4-1` Solve a formula for a given variable | Algebra 1 | 🔧 Solve the Formula | A formula can be turned around to give any of its letters. Use the same inverse steps you use on equations with numbers. |
| `A-REI.A.1-1` Explain each step with properties of equality | Algebra 1 | 🪜 Reason for Every Step | Each step in solving an equation is allowed for a reason. Whatever you do to one side, you do to the other. |
| `A-REI.B.3-1` Solve linear equations with letter coefficients | Algebra 1 | 🔡 Letters as Coefficients | An equation with letters for numbers is solved the same way. Just remember you can never divide by zero. |
| `A-REI.B.3-2` Solve linear inequalities | Algebra 1 | 🎚️ Inequality Solver | Solve an inequality like an equation, but flip the sign whenever you multiply or divide by a negative. |
| `A-REI.B.4-1` Complete the square; derive the quadratic formula | Algebra 1 | ⬜ Square Both Sides Fairly | To solve by completing the square, add the same number to both sides so the left becomes a perfect square. |
| `A-REI.B.4-2` Solve by square roots (x^2 = 49) | Algebra 1 | ± Plus or Minus Root | Taking a square root of both sides gives two answers, one positive and one negative. Keep both. |
| `A-REI.B.4-3` Solve by factoring | Algebra 1 | 🅾️ Zero Product Rule | If two things multiply to zero, one of them must be zero. That only works for zero, so get zero on one side first. |
| `A-REI.B.4-4` Solve with the quadratic formula | Algebra 1 | 🧮 Quadratic Formula Steps | The quadratic formula solves any quadratic. The trickiest part is −b: if b is negative, −b is positive. |
| `A-REI.C.5-1` Explain why adding a multiple of one equation keeps the same solutions | Algebra 1 | ♻️ Same Solution, New Equation | Doubling an equation or adding two equations makes a new equation with the same solution, as long as every term is treated the same. |
| `A-REI.C.6-1` Solve exactly by substitution and elimination | Algebra 1 | 🧹 Eliminate and Solve | Line up two equations so that adding them removes one variable. Then solve what is left. |
| `A-REI.C.6-2` Solve approximately by graphing | Algebra 1 | 📍 Cross Point Estimate | Graph both equations and the solution is where they cross. Read the point carefully from the grid. |
| `A-REI.D.10-1` Know every point on the graph is a solution | Algebra 1 | 🧵 On the Line or Off? | A graph is the set of ALL points that make its equation true. Not just the intercepts: every point on it is a solution. |
| `A-REI.D.12-1` Graph a linear inequality as a half-plane | Algebra 1 | 🌗 Shade the Right Side | An inequality in two variables is graphed as half of the plane. Test a point to see which side to shade. |
| `A-REI.D.12-2` Use dashed and solid boundaries correctly | Algebra 1 | 〰️ Solid or Dashed Line? | The boundary line is solid when points on it count as solutions, and dashed when they do not. |
| `A-REI.D.12-3` Graph systems of inequalities | Algebra 1 | 🟪 Where Both Shadings Overlap | A system of inequalities is solved only where every shaded region overlaps. A point must pass all the tests. |
| `A-SSE.A.1-1` Name terms, factors, and coefficients in context | Algebra 1 | 🎉 Parts of a Real Expression | Every piece of an expression means something in the situation. A term is added. A factor multiplies. A coefficient is the number in front. |
| `A-SSE.A.1-2` Interpret parts of complicated expressions (P(1 + r)^n) | Algebra 1 | 📈 Read the Growth Formula | In P(1 + r)^n the bracket is one single thing: the multiplier applied every period. The exponent counts the periods. |
| `A-SSE.A.2-1` See x^4 - y^4 as a difference of squares | Algebra 1 | 🔲 Difference of Squares Spotter | Any square minus another square splits into a sum times a difference. Spot the pattern even when it is in disguise. |
| `A-SSE.A.2-2` Factor using common factors, grouping, and special patterns | Algebra 1 | 🧩 Factor by Pattern | Factoring undoes multiplying. Look for a common factor first, then for a pattern such as a perfect square. |
| `A-SSE.B.3-1` Factor a quadratic to find zeros | Algebra 1 | 0️⃣ Zeros From Factors | Once a quadratic is factored, its zeros are easy: each factor is zero for one value of x. Watch the sign. |
| `A-SSE.B.3-2` Complete the square to find the max or min | Algebra 1 | ⬛ Complete the Square | Rewriting a quadratic as a square plus a number shows its lowest point at a glance. |
| `A-SSE.B.3-3` Rewrite exponential expressions (1.15^t = (1.15^(1/12))^(12t)) | Algebra 1 | 🔁 Same Growth, New Base | An exponential can be rewritten with a different base to show a rate over a different period. The exponent rules do the work. |
| `F-BF.A.1-1` Write explicit and recursive rules from context | Algebra 1 | 🏦 Explicit or Recursive Rule | A pattern can be described two ways. An explicit rule jumps straight to any step. A recursive rule builds each step from the one before. |
| `F-BF.A.1-2` Combine functions with arithmetic operations | Algebra 1 | 🧱 Build a Function From Parts | Functions can be added, subtracted and multiplied like numbers. Profit is revenue minus cost. |
| `F-BF.A.1-3` Compose functions | Algebra 1 | 🪆 Function Inside a Function | f(g(3)) means: put 3 into g first, then put that answer into f. Work from the inside out. |
| `F-BF.A.2-1` Write arithmetic sequences recursively and explicitly | Algebra 1 | ➕ Arithmetic Sequence Rules | An arithmetic sequence adds the same amount each step. To reach term n from term 1 you add that amount n − 1 times. |
| `F-BF.A.2-2` Write geometric sequences recursively and explicitly | Algebra 1 | ✖️ Geometric Sequence Rules | A geometric sequence multiplies by the same ratio each step. The ratio is a base with an exponent, never something you add. |
| `F-BF.B.3-1` Find the effect of f(x) + k and f(x + k) | Algebra 1 | ↔️ Slide the Graph | Adding a number outside the function lifts the graph. Adding it inside, next to x, slides the graph sideways the opposite way. |
| `F-BF.B.3-2` Find the effect of k f(x) and f(kx) | Algebra 1 | 🪗 Stretch and Squeeze | Multiplying outside the function stretches the graph up and down. Multiplying inside, next to x, squeezes it sideways. |
| `F-BF.B.3-3` Recognize even and odd functions | Algebra 1 | 🪞 Even, Odd or Neither | An even function mirrors across the y-axis. An odd function looks the same after a half turn about the origin. Most are neither. |
| `F-IF.A.1-1` Know each input has exactly one output | Algebra 1 | 🎛️ Function Test | A function assigns each input exactly one output. Two inputs can share an output. One input cannot have two. |
| `F-IF.A.1-2` Identify domain and range | Algebra 1 | ↔️ Domain and Range | The domain is the set of inputs. The range is the set of outputs. List each value once. |
| `F-IF.A.2-1` Evaluate f(3) | Algebra 1 | 🔌 Plug Into f | f(3) is not f times 3. It means: put 3 in place of x and work out the result. |
| `F-IF.A.2-2` Interpret f(x) statements in context | Algebra 1 | 🏀 What h(2) = 48 Means | A statement in function notation is a sentence. The number inside the brackets is the input. The other side is the output. |
| `F-IF.A.3-1` Know a sequence is a function on the integers | Algebra 1 | 🔢 Term Number In, Term Out | A sequence is a function. The input is the position: 1st, 2nd, 3rd. The output is the term in that position. |
| `F-IF.A.3-2` Use recursive definitions | Algebra 1 | 🔁 Use the Term Before | A recursive rule builds each term from the ones before it. You must start from the given first term. |
| `F-IF.B.4-1` Find intercepts, intervals of increase or decrease, max and min | Algebra 1 | 🔑 Key Features of a Graph | A graph has landmarks: where it crosses each axis, and where it turns. The x-intercepts sit on the x-axis. |
| `F-IF.B.4-2` Describe end behavior and symmetry | Algebra 1 | 🧭 Where the Graph Is Headed | End behavior describes what a graph does far to the left and far to the right, beyond the part you can see. |
| `F-IF.B.5-1` Relate the domain to the graph and the situation | Algebra 1 | ⏱️ Inputs That Make Sense | A formula may accept any number, but the situation does not. Time cannot be negative. You cannot sell half a ticket. |
| `F-IF.B.6-1` Calculate average rate of change over an interval | Algebra 1 | 📐 Average Rate of Change | The average rate of change between two inputs is the slope of the straight line joining those two points on the graph. |
| `F-IF.B.6-2` Estimate it from a graph | Algebra 1 | 🪜 Rate Between Two Points | On a curve, the rate of change keeps shifting. Between two marked points you can still estimate an average. |
| `F-IF.C.7-1` Graph linear and quadratic functions with intercepts and vertex | Algebra 1 | 🎯 Vertex and Intercepts | A parabola is pinned down by its vertex and its intercepts. The vertex is not simply (b, c) from the equation. |
| `F-IF.C.7-2` Graph square root, cube root, piecewise, step, and absolute value functions | Algebra 1 | 🖼️ Name That Graph Shape | Each family of functions has a signature shape: the V of absolute value, the half-arch of a square root, the stairs of a step function. |
| `F-IF.C.7-3` Graph polynomials from zeros and end behavior | Algebra 1 | 〽️ Zeros and Ends | A factored polynomial shows its zeros directly. A repeated factor makes the graph touch the axis and turn back. |
| `F-IF.C.7-4` Graph rational functions with zeros and asymptotes | Algebra 1 | 🚧 Asymptote Finder | A rational function has lines it approaches and never crosses where its denominator would be zero. |
| `F-IF.C.7-5` Graph exponential and logarithmic functions | Algebra 1 | 🌙 Curves That Hug a Line | An exponential graph flattens toward the x-axis without touching it. A logarithm graph does the same with the y-axis. |
| `F-IF.C.8-1` Use factoring and completing the square to find zeros, extremes, symmetry | Algebra 1 | 🔍 What Each Form Shows | One quadratic can be written three ways. Factored form shows the zeros. Vertex form shows the turning point. |
| `F-IF.C.8-2` Interpret growth or decay rates from exponential forms | Algebra 1 | 📉 Growth or Decay Rate | In y = a·b^t, the base b tells the story. Above 1 it grows. Below 1 it decays. The distance from 1 is the percent rate. |
| `F-IF.C.9-1` Compare properties of functions given as graphs, tables, equations, and words | Algebra 1 | ⚖️ Compare Across Forms | One function is an equation and another is a table. To compare them, find the same feature in each. |
| `F-LE.A.1-1` Show linear functions change by equal differences, exponential by equal factors | Algebra 1 | 📊 Add or Multiply Pattern | Linear patterns change by the same difference each step. Exponential patterns change by the same factor. |
| `F-LE.A.1-2` Recognize constant-rate situations | Algebra 1 | 🕯️ Steady Amount Each Step | When a quantity changes by the same amount in each equal time step, a linear model fits it. |
| `F-LE.A.1-3` Recognize constant-percent growth or decay | Algebra 1 | 🧫 Steady Percent Each Step | When a quantity grows or shrinks by the same percent in each time step, an exponential model fits it. |
| `F-LE.A.2-1` Write linear and exponential functions from graphs, tables, or two points | Algebra 1 | 📌 Two Points, Two Models | Two points can be joined by a line or by an exponential curve. The line adds. The curve multiplies. |
| `F-LE.A.3-1` Show exponential growth overtakes linear and polynomial growth | Algebra 1 | 🚀 Exponential Wins in the End | A steep line can lead for a while. Given enough steps, a quantity that keeps multiplying always overtakes one that keeps adding. |
| `F-LE.B.5-1` Interpret slope and intercept in linear models | Algebra 1 | 📞 Meaning of m and b | In a linear model, the number multiplied by the variable is a rate. The number standing alone is the starting amount. |
| `F-LE.B.5-2` Interpret initial value and growth factor in exponential models | Algebra 1 | 🚙 Start Value and Growth Factor | In an exponential model a·b^t, a is where it starts and b is what it is multiplied by each period. |
| `N-Q.A.1-1` Use units to check that an answer makes sense | Algebra 1 | ⛽ Units Tell the Story | Carry the units through a calculation the way you carry numbers. They tell you whether the answer makes sense. |
| `N-Q.A.1-2` Choose scales and origins for graphs | Algebra 1 | 📏 Pick a Sensible Scale | A graph’s scale should fit its data. Too fine and it runs off the page. Too coarse and the data is squashed flat. |
| `N-Q.A.2-1` Choose which quantities to model | Algebra 1 | 🚗 What Matters in the Model | Modeling starts by choosing which quantities matter for the question. Leave out the ones that do not affect the answer. |
| `N-Q.A.3-1` Choose a sensible level of accuracy for measurements | Algebra 1 | 🎯 How Precise Is Sensible? | An answer cannot be more precise than the tool that measured it. Extra decimal places are just noise. |
| `N-RN.B.3-1` Explain why rational + rational is rational | Algebra 1 | ➕ Rational Plus Rational | Add two fractions and you always get another fraction. The rational numbers never leak out under addition or multiplication. |
| `N-RN.B.3-2` Explain why rational + irrational is irrational | Algebra 1 | 🧪 Rational Meets Irrational | Add a rational number to an irrational one and the result is always irrational. The messy decimal cannot be cancelled. |
| `N-RN.B.3-3` Know nonzero rational x irrational is irrational | Algebra 1 | ✖️ Products With Roots | A nonzero rational times an irrational is irrational. Two irrationals multiplied can go either way. |
| `S-ID.A.1-1` Make dot plots, histograms, box plots | Algebra 1 | 📊 Display the Data | A histogram groups data into equal bins. A box plot shows the middle half. Both start from the same list of numbers. |
| `S-ID.A.2-1` Use statistics suited to the shape (median/IQR vs mean/SD) | Algebra 1 | 🧰 Which Statistics Fit? | For lopsided data with an outlier, the median and IQR describe it best. For balanced data, the mean and standard deviation work well. |
| `S-ID.A.2-2` Compare two or more data sets | Algebra 1 | ⚖️ Center and Spread Together | Two groups can share an average and still be very different. Compare how spread out they are too. |
| `S-ID.A.3-1` Interpret differences in context | Algebra 1 | 💬 Say It in Context | A difference in statistics should be put into words about the real situation, without claiming more than it shows. |
| `S-ID.A.3-2` Account for the effect of outliers | Algebra 1 | 🎈 What an Outlier Does | One extreme value can yank the mean a long way while the median barely moves. Do not throw it out without a reason. |
| `S-ID.B.5-1` Summarize categorical data in two-way tables | Algebra 1 | 🗃️ Fill the Two-Way Table | A two-way table sorts people by two categories. Row totals go across. Column totals go down. They must agree at the corner. |
| `S-ID.B.5-2` Interpret joint, marginal, and conditional relative frequencies | Algebra 1 | 🎯 Out of Which Total? | The same count gives different percents depending on what you divide by: the whole table, or just one row. |
| `S-ID.B.6-1` Fit a function to data and use it to predict | Algebra 1 | 🔭 Predict, But Not Too Far | A fitted line is trustworthy inside the range of the data it came from. Far outside that range, it is a guess. |
| `S-ID.B.6-2` Assess fit with residuals | Algebra 1 | 📉 Read the Residuals | A residual is how far a data point sits above or below the fitted line. Residuals from a good model look like random scatter. |
| `S-ID.B.6-3` Fit a linear function to linear-looking data | Algebra 1 | 〰️ Line or Curve Model? | A line only fits data that looks like a straight band. If the points bend, use a curve. |
| `S-ID.C.7-1` Interpret slope and intercept in context | Algebra 1 | 👶 Slope and Intercept of a Fit | The slope of a fitted line is a rate. Its intercept is the prediction at zero, which only means something if zero makes sense. |
| `S-ID.C.8-1` Compute r with technology and interpret it | Algebra 1 | 📏 Reading r | The correlation coefficient r runs from −1 to 1. Its size tells how tightly points follow a line. Its sign tells the direction. |
| `S-ID.C.9-1` Tell correlation from causation | Algebra 1 | 🍦 Cause or Coincidence? | Two things can rise together without one causing the other. Often a third thing is driving both. |
| `G-C.A.1-1` Prove all circles are similar with transformations | Geometry | ⭕ Every Circle Is Similar | Slide one circle so the centers match, then dilate. It lands exactly on the other. That works for any two circles. |
| `G-C.A.2-1` Relate inscribed and central angles | Geometry | 🎯 Inscribed Is Half | An angle at the center and an angle on the circle can stand on the same arc. The one on the circle is always half as big. |
| `G-C.A.2-2` Know a tangent is perpendicular to the radius | Geometry | 🛞 Tangent Meets Radius | A tangent line just touches a circle at one point. At that point it is always perpendicular to the radius. |
| `G-C.A.2-3` Know angles inscribed in a semicircle are right | Geometry | 🌗 Right Angle in a Semicircle | Pick any point on a circle and join it to the two ends of a diameter. The angle at that point is always a right angle. |
| `G-C.A.3-1` Construct inscribed and circumscribed circles of a triangle | Geometry | 🔺 Two Centers of a Triangle | A triangle has a circle through its corners and a circle touching its sides. Their centers are found in different ways. |
| `G-C.A.3-2` Prove opposite angles of an inscribed quadrilateral are supplementary | Geometry | 🔷 Opposite Angles on a Circle | When all four corners of a quadrilateral sit on a circle, its opposite angles always add to 180°. |
| `G-C.B.5-1` Derive arc length proportional to radius | Geometry | 🌈 Arc Length | An arc is a fraction of the whole circumference. The central angle tells you which fraction. |
| `G-C.B.5-2` Find sector area as a fraction of the circle | Geometry | 🍕 Slice of the Circle | A sector is a slice of the circle. Its area is the same fraction of the whole area as its angle is of 360°. |
| `G-C.B.5-3` Define radian measure from arcs | Geometry | 🧵 Radians From Arcs | Wrap one radius along the edge of its circle. The angle it marks out is one radian, in a circle of any size. |
| `G-CO.A.1-1` Define angle, circle, perpendicular, parallel, segment from undefined terms | Geometry | 📖 Precise Definitions | Geometry builds on exact definitions. “A round shape” is a description. “All points a fixed distance from a center” is a definition. |
| `G-CO.A.2-1` Represent transformations as functions on points | Geometry | 🎯 Rules That Move Points | A transformation is a function. It takes every point of the plane as input and gives a new point as output. |
| `G-CO.A.2-2` Tell rigid motions from stretches | Geometry | 📏 Rigid or Not? | Rigid motions move a figure without changing any length or angle. Dilations and stretches change lengths. |
| `G-CO.A.3-1` Describe rotations and reflections that map a polygon onto itself | Geometry | 🔲 Maps Onto Itself | Some turns and flips leave a shape looking exactly as it started. A square has more of these than most people count. |
| `G-CO.A.4-1` Define each rigid motion with angles, circles, perpendicular and parallel lines | Geometry | 🧭 What Defines Each Motion | Each rigid motion is fixed by a small set of facts. Give those and anyone can perform it exactly. |
| `G-CO.A.5-1` Draw a figure after a given transformation | Geometry | ✏️ Draw the Image | To draw a transformed figure, move each corner by the rule, then join the new corners. |
| `G-CO.A.5-2` Specify a sequence that maps one figure to another | Geometry | 🪜 Motions in Order | Two motions done in a different order can land a figure in a different place. Name the steps and their order. |
| `G-CO.B.6-1` Predict the effect of a rigid motion | Geometry | 🔄 Same Way Round? | Slides and turns keep a figure facing the same way round. A single flip reverses the order of its corners. |
| `G-CO.B.6-2` Decide if two figures are congruent with rigid motions | Geometry | 🧩 Congruent by Motion | Two figures are congruent if some rigid motion carries one exactly onto the other. A mirror image still counts. |
| `G-CO.B.7-1` Show triangles are congruent iff corresponding parts are congruent | Geometry | 🔗 Matching Parts | The order of letters in a congruence statement tells which parts match. First with first, second with second, third with third. |
| `G-CO.B.8-1` Explain ASA, SAS, SSS from rigid motions | Geometry | ✅ Which Shortcuts Work? | You do not need all six parts to prove triangles congruent. Three well-chosen parts will do, but not just any three. |
| `G-CO.C.10-1` Prove the triangle angle sum and base angle theorems | Geometry | 🔺 Angle Sum and Base Angles | Every triangle’s angles add to 180°. In an isosceles triangle, the two base angles are equal. |
| `G-CO.C.10-2` Prove midsegment and median facts | Geometry | ➗ Midsegment Half | A midsegment joins the midpoints of two sides of a triangle. It runs parallel to the third side and is exactly half as long. |
| `G-CO.C.11-1` Prove opposite sides and angles are congruent | Geometry | ▱ Parallelogram Angles | In any parallelogram, opposite angles are equal and neighboring angles add to 180°. It does not have to be a rectangle. |
| `G-CO.C.11-2` Prove diagonals bisect each other | Geometry | ✂️ Diagonals Meet Halfway | The two diagonals of a parallelogram cut each other exactly in half at the point where they cross. |
| `G-CO.C.9-1` Prove vertical angles are congruent | Geometry | ✖️ Prove Vertical Angles | A proof gives a reason for each step. “They look equal” is not a reason, and neither is the thing you are trying to prove. |
| `G-CO.C.9-2` Prove angle relationships with parallel lines | Geometry | 🛤️ Parallel Lines, Solve for x | With parallel lines, some angle pairs are equal and some add to 180°. Pick the right relationship before writing the equation. |
| `G-CO.D.12-1` Copy segments and angles; bisect segments and angles | Geometry | 🧭 Compass and Straightedge | A construction uses only a compass and an unmarked straightedge. Nothing is measured. Everything is built from arcs and lines. |
| `G-CO.D.12-2` Construct perpendicular and parallel lines | Geometry | 📐 Build It, Do Not Measure It | Perpendicular and parallel lines can be constructed exactly. The key is never changing the compass between matching arcs. |
| `G-CO.D.13-1` Construct an equilateral triangle, square, and hexagon in a circle | Geometry | ⭕ Shapes Inside a Circle | Step the radius around a circle and it fits exactly six times. That one fact builds a hexagon, a triangle and more. |
| `G-GMD.A.1-1` Explain circumference and area of a circle formulas | Geometry | 🍕 Why Pi r Squared | Cut a circle into thin wedges and flip every other one. They line up into something very close to a rectangle. |
| `G-GMD.A.1-2` Explain volume formulas with dissection and Cavalieri's principle | Geometry | 🪙 Slanted Stacks | Push a straight stack of coins into a leaning one. Every coin is still there, so the volume is unchanged. |
| `G-GMD.A.3-1` Use volume formulas for cylinders, pyramids, cones, spheres | Geometry | 🔺 The One-Third Solids | A pyramid fills exactly one third of the prism around it. A cone fills one third of its cylinder. |
| `G-GMD.B.4-1` Identify cross sections of 3D objects | Geometry | 🔪 What the Cut Shows | Cut straight through a solid and look at the fresh face. That flat shape is the cross section. |
| `G-GMD.B.4-2` Identify solids made by rotating 2D shapes | Geometry | 🌀 Spin a Shape | Spin a flat shape around a line, like a revolving door, and it sweeps out a solid. |
| `G-GPE.A.1-1` Derive the circle equation from the Pythagorean Theorem | Geometry | ⭕ Circle Equation | Every point on a circle is the same distance from the center. The Pythagorean theorem turns that into an equation. |
| `G-GPE.A.1-2` Complete the square to find center and radius | Geometry | 🎯 Find the Hidden Center | A circle equation can arrive scrambled. Complete the square for x and for y and the center and radius appear. |
| `G-GPE.B.4-1` Prove properties of figures with coordinates | Geometry | 📍 Prove It With Coordinates | Coordinates turn geometry into arithmetic. Slopes prove sides parallel. Distances prove sides equal. |
| `G-GPE.B.5-1` Know parallel lines have equal slopes | Geometry | 🛤️ Parallel Means Same Slope | Parallel lines climb at exactly the same rate, so they never meet. Same slope, different starting point. |
| `G-GPE.B.5-2` Know perpendicular slopes are opposite reciprocals | Geometry | ➕ Flip and Negate | Perpendicular lines meet at a square corner. Their slopes are opposite reciprocals: flip the fraction and change the sign. |
| `G-GPE.B.5-3` Write equations of parallel and perpendicular lines through a point | Geometry | ⭐ Line Through the Star | A slope tells the tilt. A point pins the line down. Together they give exactly one line. |
| `G-GPE.B.6-1` Find a point that divides a segment in a given ratio | Geometry | 🪚 Split the Segment | A ratio of 1 to 2 cuts a segment into 3 equal steps. The point sits 1 step from the start. |
| `G-GPE.B.7-1` Use the distance formula to find perimeters | Geometry | 🧮 Perimeter on the Grid | Flat sides are easy to count. A slanted side needs the distance formula, which is the Pythagorean theorem in disguise. |
| `G-GPE.B.7-2` Find areas of triangles and rectangles on the plane | Geometry | 🟩 Area on the Grid | For a triangle on a grid, the height is the straight-up distance from the base to the far corner, not a slanted side. |
| `G-MG.A.1-1` Describe real objects with geometric shapes | Geometry | 🌳 Model It With a Solid | Engineers treat real things as simple solids so they can estimate size. Pick the solid that keeps the key features. |
| `G-MG.A.2-1` Apply density based on area and volume (people per square mile) | Geometry | 🏙️ How Crowded? | Density tells how much is packed into each unit of space: people per square mile, grams per cubic centimeter. |
| `G-MG.A.3-1` Solve design problems with constraints | Geometry | 🌻 Best Garden for the Fence | A design problem has a goal and a limit. Here the limit is the fence you own, and the goal is the most growing space. |
| `G-SRT.A.1-1` Know a dilation maps a line to a parallel line | Geometry | 🔍 Dilated Lines Stay Parallel | A dilation pushes points away from its center. A line through the center stays put. Any other line moves to a parallel line. |
| `G-SRT.A.1-2` Know segments scale by the scale factor | Geometry | 📏 Scale the Segment | A dilation multiplies every length by the scale factor. It never adds. |
| `G-SRT.A.2-1` Decide if figures are similar using transformations | Geometry | 🔺 Check All Three Ratios | Two triangles are similar only if every pair of matching sides has the same ratio. Two matching pairs are not enough. |
| `G-SRT.A.2-2` Know similar means equal angles and proportional sides | Geometry | 👯 What Similar Really Means | Similar triangles are the same shape at different sizes. Their angles match exactly. Their sides are in proportion. |
| `G-SRT.A.3-1` Establish AA similarity from transformations | Geometry | 📐 AA Makes Them Similar | Two pairs of equal angles force the third pair to match, and that is enough for similarity. |
| `G-SRT.B.4-1` Prove the side-splitter theorem | Geometry | ✂️ Side Splitter | A line drawn parallel to one side of a triangle cuts the other two sides in the same ratio. |
| `G-SRT.B.4-2` Prove the Pythagorean Theorem with similarity | Geometry | 🪜 Altitude to the Hypotenuse | Drop a height onto the hypotenuse of a right triangle and it splits into two smaller triangles, each similar to the whole. |
| `G-SRT.B.5-1` Find unknown lengths with similar triangles | Geometry | 🌳 Shadow Math | At the same moment, every upright object and its shadow make similar triangles. Height over shadow is the same for all of them. |
| `G-SRT.B.5-2` Prove relationships in figures | Geometry | ⚖️ Justify Every Claim | In a proof, a picture that looks right proves nothing. Each claim needs a named reason: a shared side, a criterion, matching parts. |
| `G-SRT.C.6-1` Know trig ratios depend only on the angle | Geometry | 📐 Same Angle, Same Ratio | All right triangles with the same acute angle are similar. So the ratio of two sides depends only on the angle, not on the size. |
| `G-SRT.C.6-2` Define sine, cosine, tangent for acute angles | Geometry | 📏 Sine, Cosine, Tangent | From an acute angle, a right triangle has an opposite side, an adjacent side and the hypotenuse. Three ratios name their relationships. |
| `G-SRT.C.7-1` Use sin(x) = cos(90 - x) | Geometry | 🔁 Complementary Angles Trade | The two acute angles of a right triangle add to 90°. The side opposite one is adjacent to the other, so sine and cosine swap. |
| `G-SRT.C.8-1` Find missing sides with trig ratios | Geometry | 🧗 Find the Side With Trig | Know one side and one acute angle of a right triangle and a trig ratio gives you any other side. |
| `G-SRT.C.8-2` Find missing angles with inverse trig | Geometry | 🧭 Find the Angle With Inverse Trig | When you know two sides and want the angle, work backward: the inverse function turns a ratio into an angle. |
| `G-SRT.C.8-3` Solve applied problems (angle of elevation) | Geometry | 🔭 Angle of Elevation | Looking up at the top of something makes a right triangle: the ground, the height, and your line of sight. |
| `S-CP.A.1-1` Describe events with 'and', 'or', 'not' | Geometry | 🎲 And, Or, Not | Roll a die. "Or" collects every outcome in either event. "And" keeps only the ones in both. |
| `S-CP.A.2-1` Know A and B are independent if P(A and B) = P(A)P(B) | Geometry | 🎰 Independent or Not? | Two events are independent when one happening tells you nothing about the other. There is a quick multiplication test. |
| `S-CP.A.3-1` Interpret P(A given B) as P(A and B)/P(B) | Geometry | 🔦 Given That | Once you know B happened, B becomes your whole world. The chance of A inside that world is a conditional probability. |
| `S-CP.A.4-1` Build two-way tables and use them to judge independence | Geometry | 🎺 Table Test for Independence | A two-way table sorts people by two questions at once. Compare rates, not raw counts, to see if the answers are linked. |
| `S-CP.A.5-1` Explain conditional probability and independence in real situations | Geometry | 🔄 Which Way Is the Condition? | The chance of A given B and the chance of B given A are different questions. The group you start from changes everything. |
| `S-CP.B.6-1` Find P(A|B) as the fraction of B's outcomes that are in A | Geometry | 🔍 Shrink the World | Given B means: ignore everyone outside B. Count how many of B are also in A. |
| `S-CP.B.7-1` Apply P(A or B) = P(A) + P(B) - P(A and B) | Geometry | ♊ Do Not Count the Overlap Twice | Add P(A) and P(B) and anything in both gets counted twice. Subtract the overlap once to fix it. |
| `S-CP.B.8-1` Apply P(A and B) = P(A)P(B|A) | Geometry | 🔴 Draw Without Putting Back | Pull a marble and keep it. The bag has changed, so the chance for the second draw changes too. |
| `S-CP.B.9-1` Use permutations when order matters | Geometry | 🏅 Order Matters | Gold, silver, bronze: the same three runners in a different order is a different result. Count choices spot by spot. |
| `S-CP.B.9-2` Use combinations to compute probabilities | Geometry | 🤝 Choose a Committee | On a committee nobody is first or second. The same people in another order is the same committee, so divide the repeats out. |
| `S-MD.B.6-1` Use random devices to make fair decisions | Geometry | ⚖️ Is It Really Fair? | A fair way to choose gives every person the same chance. Feeling fair is not enough: check the probabilities. |
| `S-MD.B.7-1` Analyze decisions like medical testing and game strategy | Geometry | 🧪 Positive Does Not Mean Certain | When a condition is rare, most positive results can come from people who do not have it. Count both kinds of positives. |
| `A-APR.B.2-1` Know p(a) is the remainder when dividing by (x - a) | Algebra 2 | 🎁 Remainder Shortcut | To find the remainder when p(x) is divided by x − a, skip the division. Just work out p(a). |
| `A-APR.B.2-2` Use it to test factors | Algebra 2 | 🔑 Factor Test | If plugging in a gives zero, then x − a divides the polynomial with nothing left over. It is a factor. |
| `A-APR.B.3-1` Find zeros from factored form | Algebra 2 | 🎯 Three Factors, Three Zeros | A product is zero when one of its factors is zero. Each factor hands you one zero, with the sign flipped. |
| `A-APR.B.3-2` Sketch a rough graph from the zeros | Algebra 2 | 🏀 Cross or Bounce | At a single zero the graph cuts through the axis. At a double zero it touches and turns back, like a ball bouncing. |
| `A-APR.C.4-1` Prove identities like (x^2 + y^2)^2 = (x^2 - y^2)^2 + (2xy)^2 | Algebra 2 | ♾️ True for Every Number | An identity is true for every value. Checking one example cannot prove that. Algebra can. |
| `A-APR.D.6-1` Rewrite a(x)/b(x) as q(x) + r(x)/b(x) | Algebra 2 | ✂️ Cancel Factors, Not Terms | You may cancel something that multiplies the whole numerator and denominator. You may not cancel pieces of a sum. |
| `A-APR.D.6-2` Use long division for polynomials | Algebra 2 | 🗄️ Hold the Place | Long division needs a column for every power of x. If a power is missing, hold its place with a zero term. |
| `A-REI.A.2-1` Solve rational equations | Algebra 2 | 🚧 Mind the Denominator | Clear the fraction to solve a rational equation. Then check that your answer does not make any denominator zero. |
| `A-REI.A.2-2` Solve radical equations and check for extraneous solutions | Algebra 2 | 🕵️ Check for Impostors | Squaring both sides can create answers that do not fit the original equation. Those are extraneous. Always check. |
| `A-REI.C.7-1` Solve a system of a line and a quadratic algebraically | Algebra 2 | 🎢 Line Meets Parabola | Set a line equal to a parabola and you get a quadratic. A quadratic can have two answers, so look for two crossing points. |
| `A-REI.C.7-2` Solve graphically | Algebra 2 | ✖️ Count the Crossings | Graph the line and the parabola together. Every point they share is a solution of the system. |
| `A-REI.D.11-1` Explain intersection x-values as solutions of f(x) = g(x) | Algebra 2 | 🤝 Where f Equals g | Where two graphs cross, both functions give the same output. The x-value of that point solves f(x) = g(x). |
| `A-REI.D.11-2` Find approximate solutions with technology or tables | Algebra 2 | 🔎 Hunt in the Table | Some equations cannot be solved by algebra alone. A table of values shows where the two sides meet. |
| `A-SSE.B.4-1` Derive the sum formula for a finite geometric series | Algebra 2 | 📈 Sum a Doubling Series | In 1 + 2 + 4 + 8 + … each total is one less than the next term. A geometric series has its own shortcut. |
| `A-SSE.B.4-2` Use the formula to solve problems (mortgage payments) | Algebra 2 | 🏦 Count Every Payment | Savings that grow by the same factor each time form a geometric series. The total depends on exactly how many terms there are. |
| `F-BF.B.4-1` Solve f(x) = c to find an inverse | Algebra 2 | ↩️ Undo the Function | An inverse function undoes the original. To find it, swap x and y, then solve for y. |
| `F-BF.B.4-2` Verify inverses by composition | Algebra 2 | 🔄 There and Back Again | Run a number through a function and then through its inverse, and you land right where you started. In both directions. |
| `F-BF.B.4-3` Read inverse values from graphs and tables | Algebra 2 | 🔙 Read the Table Backward | The inverse reads a table backward: find the number in the output row, then report the input above it. |
| `F-BF.B.4-4` Restrict a domain to make a function invertible | Algebra 2 | ✂️ Make It One-to-One | A function has an inverse only if no output is used twice. If one is, trim the domain until each output appears once. |
| `F-BF.B.5-1` Use the inverse relationship to solve problems | Algebra 2 | 🪵 Logs Ask for the Exponent | A logarithm is a question: what exponent turns the base into this number? Log base 2 of 8 asks 2 to the what is 8. |
| `F-LE.A.4-1` Express solutions of ab^(ct) = d as logarithms | Algebra 2 | ⬇️ Bring the Exponent Down | When the unknown is stuck in the exponent, take the log of both sides. The exponent comes down where you can solve for it. |
| `F-LE.A.4-2` Evaluate logs with technology | Algebra 2 | 🧮 Log or ln? | The log key uses base 10. The ln key uses base e, about 2.718. Same idea, different base. |
| `F-TF.A.1-1` Know a radian as arc length over radius | Algebra 2 | 🎡 One Radius Along the Rim | A radian measures an angle by its arc: how many radius-lengths fit along the rim. |
| `F-TF.A.1-2` Convert radians and degrees | Algebra 2 | 🔁 Degrees and Radians | A half turn is 180 degrees, and it is also π radians. That one fact converts everything. |
| `F-TF.A.2-1` Use the unit circle to define sine and cosine for any angle | Algebra 2 | 🧭 Sine and Cosine on the Unit Circle | Walk around a circle of radius 1. At any angle, your x-coordinate is the cosine and your y-coordinate is the sine. |
| `F-TF.A.2-2` Find signs of trig values by quadrant | Algebra 2 | 🧲 Signs by Quadrant | Sine is the height and cosine is the across distance. So their signs follow the signs of y and x in each quadrant. |
| `F-TF.B.5-1` Choose amplitude, frequency, and midline from context | Algebra 2 | 🎡 Shape the Wave | A Ferris wheel, a tide, a swing: each repeats like a sine wave. Amplitude is its height from the middle. The midline is its middle. |
| `F-TF.C.8-1` Prove sin^2 + cos^2 = 1 | Algebra 2 | ⭕ The Pythagorean Identity | Every point on the unit circle is 1 away from the center. Apply the Pythagorean theorem to its coordinates. |
| `F-TF.C.8-2` Find one trig value from another and the quadrant | Algebra 2 | 🧲 Find the Other One | The identity gives the size of the missing trig value. The quadrant decides whether it is positive or negative. |
| `N-CN.A.1-1` Know i^2 = -1 | Algebra 2 | 🌀 The Number i | No real number squares to a negative. So mathematicians named a new one: i, the number whose square is −1. |
| `N-CN.A.1-2` Write complex numbers as a + bi | Algebra 2 | 🧩 Real Part, Imaginary Part | Every complex number has two parts that stay separate: a real part and an imaginary part, written a + bi. |
| `N-CN.A.2-1` Add and subtract complex numbers | Algebra 2 | ➕ Real With Real | Adding complex numbers works like combining like terms. Real parts go together. Imaginary parts go together. |
| `N-CN.A.2-2` Multiply complex numbers using i^2 = -1 | Algebra 2 | ✖️ Multiply, Then Swap i Squared | Multiply complex numbers like binomials. Then finish the job: every i^2 turns into −1. |
| `N-CN.C.7-1` Solve quadratics with negative discriminants | Algebra 2 | 👻 Solutions That Are Not Real | x^2 = −4 has no real answer. In the complex numbers it has two: 2i and −2i. |
| `N-CN.C.7-2` Use the discriminant to predict solution types | Algebra 2 | 🔮 What the Discriminant Says | The number under the root in the quadratic formula, b^2 − 4ac, predicts the kind of solutions before you solve. |
| `N-RN.A.1-1` Explain why 5^(1/3) is the cube root of 5 | Algebra 2 | 🌱 Fraction Exponents Are Roots | Cube 8^(1/3) and the exponents multiply to 1, giving 8. So 8^(1/3) must be the number whose cube is 8. |
| `N-RN.A.1-2` Extend exponent rules to rational exponents | Algebra 2 | 🪜 Root First, Then Power | In 8^(2/3) the bottom number is a root and the upper number is a power. Take the root first to keep the numbers small. |
| `N-RN.A.2-1` Convert between radical and rational exponent form | Algebra 2 | 🔁 Radical or Exponent | A radical and a fraction exponent are two outfits for the same number. The root goes in the bottom of the fraction. |
| `N-RN.A.2-2` Simplify radical expressions | Algebra 2 | 🧰 Pull Out the Perfect Square | A square root splits over multiplication, never over addition. Find a perfect square factor and pull it out. |
| `S-IC.A.1-1` Know samples are used to infer population parameters | Algebra 2 | 🗳️ Sample or Whole Population? | A statistic describes a sample you measured. A parameter describes the whole population, which you usually cannot measure. |
| `S-IC.A.2-1` Use simulation to judge a model | Algebra 2 | 🪙 Is the Model Believable? | To test a claim, simulate it many times and see how often your result shows up. Rare results cast doubt. Common ones do not. |
| `S-IC.B.3-1` Tell the three study types apart | Algebra 2 | 🔬 Survey, Observe or Experiment | A survey asks. An observational study watches. An experiment assigns a treatment and compares. |
| `S-IC.B.3-2` Explain how randomization relates to each | Algebra 2 | 🎲 Two Jobs for Randomness | Randomly choosing who is in a study and randomly assigning treatments are different tools with different powers. |
| `S-IC.B.4-1` Estimate a population mean or proportion from a sample | Algebra 2 | 📋 Estimate From a Sample | A sample proportion is your best single guess for the whole population. Find it, and remember it is an estimate. |
| `S-IC.B.4-2` Develop a margin of error through simulation | Algebra 2 | ↔️ Plus or Minus | A poll result comes with a margin of error. Together they give a range that probably holds the true value. |
| `S-IC.B.5-1` Use simulation to decide if differences are significant | Algebra 2 | 🃏 Real Difference or Shuffle Luck? | Shuffle the group labels many times. If a difference as big as yours shows up often, chance alone could explain it. |
| `S-IC.B.6-1` Critique study design and conclusions in reports | Algebra 2 | 📰 Question the Headline | A number in an ad or a headline is only as good as the study it came from. Ask how it was done before you believe it. |
| `S-ID.A.4-1` Use mean and SD to fit a normal distribution | Algebra 2 | 🔔 Does a Bell Curve Fit? | The normal model is a symmetric bell around the mean. It only describes data that pile up in the middle and thin out evenly. |
| `S-ID.A.4-2` Estimate percents with the Empirical Rule and z-scores | Algebra 2 | 📊 68, 95, 99.7 | In any normal distribution, about 68% of values fall within one standard deviation of the mean, and 95% within two. |
| `A-APR.C.5-1` Expand (x + y)^n with the Binomial Theorem | Precalculus / advanced (+) | 🔺 Pascal Powers | Expanding (x + y)^n gives more than the two end terms. The middle terms get their coefficients from Pascal’s triangle. |
| `A-APR.D.7-1` Add, subtract, multiply, divide rational expressions | Precalculus / advanced (+) | 🧮 Fractions With Letters | Rational expressions follow the same rules as number fractions. To add them you need a common denominator. |
| `A-REI.C.8-1` Write a system as a matrix equation | Precalculus / advanced (+) | 🗃️ System in a Matrix | A system of equations packs into one matrix equation: coefficients in a grid, unknowns in a column, constants in a column. |
| `A-REI.C.9-1` Use an inverse matrix to solve a system | Precalculus / advanced (+) | 🗝️ Solve With the Inverse | If AX = B, multiply both sides by the inverse of A, on the left. What remains is X, the solution. |
| `F-TF.A.3-1` Find sin, cos, tan at pi/6, pi/4, pi/3 | Precalculus / advanced (+) | 📐 Special Angle Values | Two special triangles give exact trig values. In the 30-60-90 triangle, the short leg is half the hypotenuse. |
| `F-TF.A.3-2` Use symmetry for related angles | Precalculus / advanced (+) | 🪞 Mirror Angles | Every angle has a reference angle in the first quadrant. The trig value is the same size. The quadrant gives the sign. |
| `F-TF.A.4-1` Explain odd and even trig functions | Precalculus / advanced (+) | 🌊 Odd and Even Waves | Flip an angle to its negative and the point reflects across the x-axis. Its height changes sign. Its across distance does not. |
| `F-TF.A.4-2` Explain periodicity with the unit circle | Precalculus / advanced (+) | 🎠 Round and Round | Go all the way around the unit circle and you are back where you started. So sine and cosine repeat every full turn. |
| `F-TF.B.6-1` Restrict domains so trig functions are invertible | Precalculus / advanced (+) | 🎚️ One Answer From Arcsin | Many angles share the same sine. For arcsin to be a function it must pick just one, so its outputs are limited to a set range. |
| `F-TF.B.7-1` Solve trig equations in context with inverses | Precalculus / advanced (+) | 🎯 Find Every Angle | A trig equation usually has more than one solution in a full turn. The calculator gives one. Symmetry gives the other. |
| `F-TF.C.9-1` Use sum and difference formulas | Precalculus / advanced (+) | ➕ Sine of a Sum | The sine of a sum is not the sum of the sines. It mixes sines and cosines of both angles. |
| `G-C.A.4-1` Construct a tangent from an outside point | Precalculus / advanced (+) | 🧷 Tangent From Outside | From a point outside a circle you can draw a line that just grazes it. That tangent meets the radius at a right angle. |
| `G-GMD.A.2-1` Argue the sphere volume formula informally | Precalculus / advanced (+) | 🌐 Why Four Thirds | Slice a half sphere and a cylinder with a cone scooped out. At every height the slices have equal area, so the volumes match. |
| `G-GPE.A.2-1` Derive a parabola equation from focus and directrix | Precalculus / advanced (+) | 🛰️ Focus and Directrix | Every point of a parabola is as far from a point, the focus, as from a line, the directrix. The vertex sits exactly halfway. |
| `G-GPE.A.3-1` Derive equations from foci | Precalculus / advanced (+) | 🥚 Ellipse or Hyperbola | An ellipse keeps the sum of its two focus distances constant. A hyperbola keeps the difference constant. One sign tells them apart. |
| `G-SRT.D.10-1` Prove the Law of Sines and Law of Cosines | Precalculus / advanced (+) | ⚖️ Laws for Any Triangle | SOH-CAH-TOA needs a right angle. The Law of Sines and the Law of Cosines work in every triangle. |
| `G-SRT.D.11-1` Solve non-right triangles | Precalculus / advanced (+) | 🔺 Solve Any Triangle | With the two laws you can find missing sides in triangles that have no right angle at all. |
| `G-SRT.D.11-2` Apply to surveying and forces | Precalculus / advanced (+) | 🚤 Boats and Sight Lines | Surveyors and sailors measure two distances and the angle between them. The Law of Cosines gives the distance they cannot reach. |
| `G-SRT.D.9-1` Derive and use A = 1/2 ab sin(C) | Precalculus / advanced (+) | 📐 Area From Two Sides and an Angle | You do not need the height to find a triangle’s area. Two sides and the angle between them are enough. |
| `N-CN.A.3-1` Find conjugates and use them to divide | Precalculus / advanced (+) | 🪞 Conjugate to the Rescue | A conjugate flips the sign of the imaginary part only. Multiply a complex number by its conjugate and the i disappears. |
| `N-CN.A.3-2` Find the modulus | Precalculus / advanced (+) | 📏 How Far From Zero | The modulus of a complex number is its distance from 0 on the complex plane. The two parts are the legs of a right triangle. |
| `N-CN.B.4-1` Plot complex numbers on the complex plane | Precalculus / advanced (+) | 🗺️ Map of Complex Numbers | Every complex number is a point. The real part says how far across. The imaginary part says how far up. |
| `N-CN.B.4-2` Convert between rectangular and polar form | Precalculus / advanced (+) | 🧭 Distance and Direction | Polar form describes a complex number by how far it is from 0 and which way it points. |
| `N-CN.B.5-1` Show addition and multiplication on the complex plane | Precalculus / advanced (+) | 🛷 Slide and Stretch | On the complex plane, adding slides a point. Multiplying by a real number stretches it away from 0. |
| `N-CN.B.5-2` Use rotation to understand multiplication by i | Precalculus / advanced (+) | 🔄 Times i Is a Quarter Turn | Multiply any complex number by i and it swings a quarter turn counterclockwise around 0, keeping its distance. |
| `N-CN.B.6-1` Find distance as the modulus of the difference | Precalculus / advanced (+) | 📡 Distance Between Complex Numbers | To find how far apart two complex numbers are, subtract them. The modulus of the difference is the distance. |
| `N-CN.C.8-1` Factor x^2 + 4 as (x + 2i)(x - 2i) | Precalculus / advanced (+) | 🧩 Factor a Sum of Squares | x^2 + 4 will not factor with real numbers. With i, it splits just like a difference of squares. |
| `N-CN.C.9-1` Know a degree n polynomial has n complex roots (with multiplicity) | Precalculus / advanced (+) | 🌳 Count Every Root | The Fundamental Theorem of Algebra: a polynomial of degree n has exactly n complex roots, when repeats are counted. |
| `N-VM.A.1-1` Recognize vector quantities | Precalculus / advanced (+) | 🧭 Size and Direction | A scalar is just a size. A vector has a size and a direction. Thirty miles per hour is a speed. Thirty miles per hour north is a velocity. |
| `N-VM.A.1-2` Use vector notation | Precalculus / advanced (+) | 🏹 Length of an Arrow | The vector (3, 4) goes 3 across and 4 up. Its magnitude is the length of the arrow, not either of those numbers. |
| `N-VM.A.2-1` Find components by subtracting initial from terminal point | Precalculus / advanced (+) | ➡️ Tip Minus Tail | A vector’s components say how far it moves across and up. Subtract where it starts from where it ends. |
| `N-VM.A.3-1` Solve problems with velocity and forces as vectors | Precalculus / advanced (+) | ⛵ Boat in a Current | A boat heads east while the current pushes north. Its real path is the diagonal, and its real speed is the length of that diagonal. |
| `N-VM.B.4-1` Add vectors end to end, by components, and parallelogram rule | Precalculus / advanced (+) | 🔗 Tip to Tail | To add two vectors, walk along the first, then along the second from where you stopped. Or just add the components. |
| `N-VM.B.4-2` Find magnitude and direction of a sum | Precalculus / advanced (+) | 💪 How Big Is the Sum? | Two forces together make one total force. Its size comes from adding components first, then finding the length. |
| `N-VM.B.4-3` Subtract vectors as adding the opposite | Precalculus / advanced (+) | ↩️ Subtract an Arrow | Subtracting a vector means adding its opposite: turn the second arrow around, then add. |
| `N-VM.B.5-1` Scale vectors graphically | Precalculus / advanced (+) | 🪄 Stretch the Arrow | A positive number stretches or shrinks a vector along the same line. A negative number also turns it around. |
| `N-VM.B.5-2` Compute magnitude of cv | Precalculus / advanced (+) | 📐 Length After Scaling | Scaling a vector by c multiplies its length by the size of c. A length is never negative, even when c is. |
| `N-VM.C.10-1` Use zero and identity matrices | Precalculus / advanced (+) | 🪞 The Do-Nothing Matrices | The zero matrix acts like 0 in addition. The identity matrix acts like 1 in multiplication. It has 1s only on the diagonal. |
| `N-VM.C.10-2` Know a square matrix has an inverse when the determinant is nonzero | Precalculus / advanced (+) | 🔐 Determinant Check | The determinant of a 2 by 2 matrix is one number: ad − bc. If it is zero, the matrix cannot be undone. |
| `N-VM.C.11-1` Multiply a vector by a matrix | Precalculus / advanced (+) | 🎯 Matrix Meets Vector | A matrix can act on a vector and turn it into a new vector. Each row of the matrix makes one entry of the answer. |
| `N-VM.C.12-1` Interpret the determinant as area scaling | Precalculus / advanced (+) | 🟪 How Much Area Grows | A 2 by 2 matrix reshapes the plane. Its determinant tells how many times bigger every area becomes. |
| `N-VM.C.6-1` Use matrices to organize data | Precalculus / advanced (+) | 🗄️ Rows and Columns | A matrix is a grid of numbers. Rows go across. Columns go down. Each position means something. |
| `N-VM.C.7-1` Multiply every entry by a scalar | Precalculus / advanced (+) | 🔆 Scale Every Entry | Multiplying a matrix by a number multiplies every single entry, in every row. |
| `N-VM.C.8-1` Add and subtract matrices of the same size | Precalculus / advanced (+) | 🧮 Match the Positions | To add matrices, add the entries that sit in the same position. That only works when the shapes match. |
| `N-VM.C.8-2` Multiply matrices with matching dimensions | Precalculus / advanced (+) | ✖️ Row Times Column | Matrix multiplication is not entry by entry. Each answer comes from a whole row of the first times a whole column of the second. |
| `N-VM.C.9-1` Know AB may not equal BA | Precalculus / advanced (+) | 🔀 Order Matters for Matrices | With numbers, 3 × 5 and 5 × 3 agree. With matrices, AB and BA can be completely different. |
| `S-MD.A.1-1` Define a random variable and graph its distribution | Precalculus / advanced (+) | 🪙 Give Each Outcome a Number | A random variable turns each outcome into a number. Flip two coins and let X count the heads: X can be 0, 1 or 2. |
| `S-MD.A.2-1` Calculate expected value as the mean of the distribution | Precalculus / advanced (+) | 🎰 The Long-Run Average | Expected value is the average you would get over a huge number of tries. Likely values count more than rare ones. |
| `S-MD.A.3-1` Build distributions from theoretical probabilities | Precalculus / advanced (+) | 🧩 Probabilities Must Total One | Build a distribution from theory: find the probability of every value. Together they must add up to exactly 1. |
| `S-MD.A.4-1` Build distributions from observed frequencies | Precalculus / advanced (+) | 🐾 Distribution From Data | When theory is not available, use data. Each probability is a relative frequency: the count divided by the total. |
| `S-MD.B.5-1` Find expected payoff of a game | Precalculus / advanced (+) | 🎟️ Is the Game Worth It? | A game’s expected payoff is what you win on average, minus what you pay to play. |
| `S-MD.B.5-2` Compare strategies with expected values | Precalculus / advanced (+) | 🤔 Sure Thing or Long Shot | A giant prize can be a poor choice if it rarely comes. Compare options by their expected values, not their biggest numbers. |
| `L.K.1-1` Print many upper- and lowercase letters | K | 🅰️ Big and Small Letters | Every letter comes in two sizes: uppercase and lowercase. A name starts with an uppercase letter. |
| `L.K.1-2` Use common nouns and verbs | K | 🏃 Naming or Doing | Some words name a thing. Other words tell what something does. A sentence needs both. |
| `L.K.1-3` Form regular plurals by adding s or es | K | 🐕 More Than One | One dog, two dogs. To show more than one, add s. Some words need es. |
| `L.K.1-4` Understand question words (who, what, where, when, why, how) | K | 🗝️ Question Word Keys | Each question word opens a different kind of answer. Who is for people, where is for places, when is for time. |
| `L.K.1-5` Use common prepositions (to, from, in, out, on, off) | K | 📦 In, On, To | Little words like in, on, to and off tell where things are and where they go. |
| `L.K.1-6` Speak and write complete sentences in shared language activities | K | ✅ Whole Sentence Check | A whole sentence tells who and what they do. Just a few words are not enough. |
| `L.K.2-1` Capitalize the first word of a sentence and the pronoun I | K | 🤖 Robot Reader: Big Letters | The reader reads just what you write! Give the right words a big first letter. |
| `L.K.2-2` Recognize and name end punctuation | K | ❓ End Mark Machine | Every sentence ends with a mark. Telling gets a period, asking gets a question mark, and shouting gets an exclamation point. |
| `L.K.2-3` Write a letter for most consonant and short vowel sounds | K | 🧩 Missing Middle | Every little word has a vowel sound in the middle. Listen for it and drop in the letter. |
| `L.K.2-4` Spell simple words phonetically | K | 🐖 Spell It by Sound | Say the word slowly and stretch it out. Then put down one letter for each sound you hear. |
| `L.K.4-1` Know new meanings for familiar words (duck as a bird and duck as an action) | K | 🦆 One Word, Two Meanings | Some words mean two different things. The rest of the sentence tells you which one. |
| `L.K.4-2` Use common inflections and affixes (-ed, -s, re-, un-) as clues | K | 🔧 Word Part Clues | Little parts added to a word change what it means. Un means not. Re means again. |
| `L.K.5-1` Sort objects into categories (shapes, foods) | K | 🧺 Sorting Baskets | Things that go together belong in the same basket. Think about what kind of thing each one is. |
| `L.K.5-2` Use opposites for common verbs and adjectives | K | 🔥 Opposite Day | Opposites are as different as can be: hot and cold, up and down, big and small. |
| `L.K.5-3` Connect words to real-life use (places at school that are colorful) | K | 🧸 Word in the World | A describing word fits lots of real things. Find the things around you that it fits. |
| `L.K.5-4` Act out shades of meaning among verbs (walk, march, strut) | K | 🥁 Tiptoe, Walk, March | Some words mean almost the same thing, but not quite. Tiptoe, walk and march are three ways to move. |
| `L.K.6-1` Use words and phrases learned through conversations, reading, and being read to | K | 🐘 Fancy Word Fit | Books teach us big new words. Try them out by putting each one where it fits. |
| `RF.K.1-1` Follow print left to right, top to bottom, page by page | K | 🚗 Reading Road | Words are read like a road: start at the left, drive to the right, then go down to the next line. |
| `RF.K.1-2` Know spoken words match written words | K | 👆 One Touch, One Word | Every word you say matches one word on the page. Touch each word once as you read it. |
| `RF.K.1-3` Know words are separated by spaces | K | 🚀 Space Between | Words on a page have little spaces between them. The spaces show where one word ends and the next begins. |
| `RF.K.1-4` Name all upper- and lowercase letters | K | 🔤 Letter Partners | Every big letter has a small partner. Some small letters look alike, so check which way they face. |
| `RF.K.2-1` Recognize and produce rhyming words | K | 🐸 Rhyme Pond | Each frog can only land on a lily pad that rhymes with its word. |
| `RF.K.2-2` Count, say, blend, and segment syllables | K | 👏 Clap the Beats | Words have beats. Say the word slowly and clap once for each beat you hear. |
| `RF.K.2-3` Blend and segment onsets and rimes (c-at) | K | 🧲 Snap the Word Together | A word has a first sound and a rest. Snap the two parts together to name the picture. |
| `RF.K.2-4` Isolate first, middle, and last sounds in CVC words | K | 👂 Same Sound Hunt | Say each picture word out loud and listen. Which ones start, or end, with the same sound? |
| `RF.K.2-5` Add or change sounds to make new words (cat to bat) | K | 🚂 Word Train: Change One Car | The train spells a word. Change one car to make a new word! |
| `RF.K.3-1` Know the most common sound for each consonant | K | 🎣 First Letter Fishing | Each picture word starts with one sound. Catch the letter that makes that first sound. |
| `RF.K.3-2` Know long and short sounds for the five vowels | K | 🎵 Short or Long Vowel | Vowels have two sounds. The long sound says the letter name, like the a in cake. The short sound is quick, like the a in cat. |
| `RF.K.3-3` Read common high-frequency words by sight (the, of, to, you) | K | 🕶️ Sight Word Spotter | Some little words show up all the time. Spot them fast, just by how they look. |
| `RF.K.3-4` Tell similar words apart by the letters that differ (cat vs cut) | K | 🧐 One Letter Apart | Some words look almost the same. Only one letter is different, so look at every letter. |
| `RF.K.4-1` Read emergent-reader texts with purpose and understanding | K | 🔎 Read and Find | Read the little story, then find the answer. The words on the page tell you everything you need. |
| `RI.K.1-1` Ask and answer questions about key details in an informational text | K | 🐸 Frog Facts | A fact book tells true things. The answers to questions about it are right there in the words. |
| `RI.K.10-1` Engage in group reading of informational texts with purpose | K | 🐋 Stay on the Whale | When we read a fact book together, good listeners think and talk about the topic of the book. |
| `RI.K.2-1` Identify the main topic | K | ☂️ Umbrella Topic | It is raining! Hang the topic sign that opens an umbrella over everyone in the row. |
| `RI.K.2-2` Retell key details | K | 🐝 What the Book Said | After a fact book, tell what you learned. Only tell things the book really said. |
| `RI.K.3-1` Describe the connection between two people, events, or ideas | K | 🦋 How They Connect | Fact books show how things are linked. One thing can grow and change into another. |
| `RI.K.4-1` Ask and answer questions about unknown words | K | 🔦 Fact Word Finder | Fact books use special words. When one is new, the book often tells you what it means. |
| `RI.K.5-1` Identify the front cover, back cover, and title page | K | 📕 Parts of a Book | A book has a front cover, a back cover and a title page. Each one is in its own place. |
| `RI.K.6-1` Name the author and illustrator and their roles | K | 🚚 Fact Book Makers | A book about trucks needs two jobs. The author writes the facts. The illustrator makes the pictures. |
| `RI.K.7-1` Describe how illustrations relate to the text | K | 🕸️ Fact and Picture | In a fact book, the pictures show what the words are teaching. Match each fact to its picture. |
| `RI.K.8-1` Identify the reasons an author gives to support points | K | 🦵 Because Why? | An author says something, then gives a reason for it. The reason tells you why it is true. |
| `RI.K.9-1` Name basic similarities and differences between two texts on the same topic | K | 📚 Two Frog Books | Two books on the same topic share some facts. Each one also tells something the other does not. |
| `RL.K.1-1` Answer who, what, where questions about key details with prompting | K | 📖 Storybook: Pond Day | Pick who is in your book. Then read each page and answer to turn it. |
| `RL.K.1-2` Ask questions about a story | K | 🪁 Question Kite | Good readers wonder about the story. A good question is about what is happening in the book. |
| `RL.K.10-1` Engage in group reading activities with purpose and understanding | K | 🐸 Join In Line | Some books say one line again and again. When you spot it, you can join in and read along. |
| `RL.K.2-1` Retell a story with key details in order | K | 🌱 Tell It Again | Retelling a story means telling the big things that happened, in the same order as the book. |
| `RL.K.2-2` Tell beginning, middle, and end | K | 📖 Storybook: Snow Day | Pick who is in your book. Then read it and tell what happened in order. |
| `RL.K.3-1` Name the characters and setting | K | 🏰 Who and Where | Characters are who the story is about. The setting is where and when the story happens. |
| `RL.K.3-2` Identify major events in a story | K | ⛈️ Big Things That Happened | Stories have big events and tiny details. The big events are the ones the story could not do without. |
| `RL.K.4-1` Ask and answer questions about unknown words in a text | K | 🕵️ New Word Detective | When you meet a word you do not know, stop and be a detective. The words around it give clues. |
| `RL.K.5-1` Recognize storybooks and poems | K | 📜 Story or Poem? | Stories and poems look and sound different. Poems have short lines, a beat, and often words that rhyme. |
| `RL.K.6-1` Name the author and illustrator and what each does | K | 📚 Book Makers | A new book came in pieces. Send each piece back to the person who made it. |
| `RL.K.7-1` Describe how pictures connect to the story | K | 🖼️ Picture Match | The pictures in a book show what the words are telling. Match each picture to its part of the story. |
| `RL.K.9-1` Compare the adventures and experiences of characters in familiar stories | K | 🦊 Two Adventures | Two characters each go on an adventure. Some things are the same in both, and some are different. |
| `W.K.1-1` State an opinion about a topic or book | K | 💭 Think Bubbles | Froggy wants to know what you think. Tap the cards that say what someone thinks or likes. |
| `W.K.1-2` Give a reason for the opinion | K | 🎈 Because Balloon | When you say what you like, tell why. A reason makes other people understand. |
| `W.K.2-1` Name what they are writing about | K | ✏️ What Is It About? | When you write to teach, you start by naming what you are writing about. That is your topic. |
| `W.K.2-2` Supply some information about the topic | K | 🐕 Add a True Fact | One word is only a label. Writers add true facts so the reader learns something. |
| `W.K.3-1` Tell about one or more events in order | K | 📖 Comic Cutter: What Comes First? | The comic is all mixed up! Lay it in order and watch it play. |
| `W.K.3-2` React to what happened | K | 😊 How Did It Feel? | A good ending tells how you felt about what happened. It lets the reader feel it too. |
| `W.K.5-1` Respond to questions and add details to strengthen writing | K | 🖍️ Add the Detail | A friend asks a question about your writing. Make it stronger by adding the answer. |
| `W.K.6-1` Use digital tools to produce and publish writing with adults | K | ⌨️ Key Finder | Writers can type their words with keys. Find each letter key, in order, to type the word. |
| `W.K.7-1` Take part in shared research and writing projects | K | 🐻 Bear Chart | The class read books about bears. Now we make a chart of what the books taught us. |
| `W.K.8-1` Recall experiences or gather information from sources to answer a question | K | 🧭 Where to Look | To answer a question you have to know where to look: in a book, out the window, or in your own memory. |
| `L.1.1-1` Print all letters correctly | 1 | 🔡 Alphabet Trail | The letters of the alphabet walk in a line, always in the same order. Fill in the ones that wandered off. |
| `L.1.1-10` Write simple and compound sentences, statements, questions, commands, exclamations | 1 | 🎪 Kinds of Sentences | Sentences do different jobs. Some tell, some ask, and some give an order. |
| `L.1.1-2` Use common, proper, and possessive nouns | 1 | 🦴 Whose Is It? | To show that something belongs to someone, add an apostrophe and s. The bone of the dog is the dog’s bone. |
| `L.1.1-3` Match singular and plural nouns with verbs (he hops, we hop) | 1 | 🐸 The Traveling S | Each sentence has one letter S. Give it to the animal word or to the action word. |
| `L.1.1-4` Use personal, possessive, and indefinite pronouns | 1 | 🙋 I or Me? | Little words like I, me, my, she and they stand in for names. Each one has its own job in a sentence. |
| `L.1.1-5` Use verbs for past, present, and future | 1 | 📅 Yesterday, Today, Tomorrow | Verbs change to show when something happens: before now, right now, or later on. |
| `L.1.1-6` Use frequently occurring adjectives | 1 | 🎨 Describing Word Hunt | Describing words tell what kind: big, red, soft, tiny. They paint a picture in your mind. |
| `L.1.1-7` Use conjunctions (and, but, or, so, because) | 1 | 🪢 Joining Words | Joining words link two ideas. And adds, but turns, or gives a choice, so tells what happened next, and because tells why. |
| `L.1.1-8` Use determiners (a, an, this, that) | 1 | 🍎 A or An | Use an before a word that starts with a vowel sound. Use a before all the others. |
| `L.1.1-9` Use common prepositions (during, beyond, toward) | 1 | 🌉 Across the Bridge | Words like across, toward, during and beyond tell where, which way, or when. |
| `L.1.2-1` Capitalize dates and names of people | 1 | 🚓 Capital Letter Patrol | Names of people, days and months get a capital letter. So does the first word of a sentence. |
| `L.1.2-2` Use end punctuation correctly | 1 | 🦜 Robot Reader: Stop or Ask? | The reader needs marks to know when to stop! Put the right mark at the end. |
| `L.1.2-3` Use commas in dates and lists | 1 | 🦉 Robot Reader: Little Pauses | Lists need little pauses! Put a comma after each thing in the list. |
| `L.1.2-4` Spell common spelling patterns and irregular high-frequency words | 1 | 🐝 Spell the Tricky Ones | Some words are not spelled the way they sound. Learn how they look so you can spell them right. |
| `L.1.2-5` Spell untaught words phonetically | 1 | 💦 Stretch and Spell | For a word you have not learned, stretch it out and write the sounds in order. Do not forget the vowel. |
| `L.1.4-1` Use sentence context as a clue | 1 | 🐕 Clue in the Sentence | When a word is new, the rest of the sentence helps. Look for the clue hiding nearby. |
| `L.1.4-2` Use affixes as clues | 1 | 👟 Untie and Retie | A small part stuck on the front of a word changes its meaning. Un means not or undo. Re means again. |
| `L.1.4-3` Find root words and their inflected forms (look, looks, looked) | 1 | 👀 Root Word Family | Look, looks, looked and looking are one family. They all grow from the same root word. |
| `L.1.5-1` Sort words into categories and define them by category | 1 | 🧺 Word Baskets | Words that name the same kind of thing go in one basket. Think about what each word means. |
| `L.1.5-2` Define words by category and key attributes (a duck is a bird that swims) | 1 | 🦆 Define It Well | A good definition says what kind of thing it is, and what makes it special. |
| `L.1.5-3` Connect words to real-life use | 1 | 🛋️ Cozy Spots | A word means more when you link it to real places and things you know. |
| `L.1.5-4` Tell shades of meaning (look, peek, glance, stare) | 1 | 🙈 Peek, Look, Stare | Some words mean almost the same thing, but one is stronger. A peek is quick. A stare goes on and on. |
| `L.1.6-1` Use words learned from reading and conversation, including conjunctions like because | 1 | 🧥 Because Bridge | The word because builds a bridge from what happened to why it happened. |
| `RF.1.1-1` Know a sentence starts with a capital and ends with punctuation | 1 | 🔍 Sentence Spotter | A sentence starts with a capital letter and stops at an end mark. A line on the page is not always one sentence. |
| `RF.1.2-1` Tell long from short vowels in one-syllable words | 1 | ✨ Magic E | A silent e at the end changes a word. Add it or take it away to make the picture. |
| `RF.1.2-2` Blend sounds into words, including consonant blends | 1 | 🐸 Blend Builder | Some words start with two consonants that slide together, like fr in frog. Say both sounds. |
| `RF.1.2-3` Isolate and say initial, medial vowel, and final sounds | 1 | 🚢 First, Middle, Last | Every short word has a first sound, a vowel sound in the middle, and a last sound. |
| `RF.1.2-4` Segment words into each sound | 1 | 🔵 Sound Dots | Break a word into every little sound. Push up one dot for each sound you say. |
| `RF.1.3-1` Know common consonant digraphs (sh, ch, th, wh, ck) | 1 | 🧀 Two Letters, One Sound | Some letter pairs team up to make one new sound: sh, ch, th, wh and ck. |
| `RF.1.3-2` Decode regularly spelled one-syllable words | 1 | 🐸 Word Train: Load the Letters | Say what you see. Load its letters onto the train, first to last! |
| `RF.1.3-3` Know final -e and vowel team patterns for long vowels | 1 | 🦸 Quiet E Changes It | An e at the end of a word stays quiet, but it makes the vowel say its name. Cap becomes cape. |
| `RF.1.3-4` Know every syllable has a vowel sound | 1 | 🐰 Count the Beats | Every beat in a word has a vowel sound in it. Say the word and count how many beats you hear. |
| `RF.1.3-5` Decode two-syllable words by breaking them into syllables | 1 | 🧲 Syllable Snap | A long word is just two short parts snapped together. Read each part, then say them fast. |
| `RF.1.3-6` Read words with inflectional endings (-s, -ed, -ing) | 1 | 🦘 Word Endings | The end of a word tells when it happens. Jumps, jumped and jumping all come from jump. |
| `RF.1.3-7` Read irregularly spelled grade-level words | 1 | 🦉 Tricky Word Spotter | Some words do not follow the rules. You cannot sound them out, so learn how they look. |
| `RF.1.4-1` Read grade-level text with purpose and understanding | 1 | 🐾 Read to Find Out | Reading is more than saying words. Read the story so you can tell what happened. |
| `RF.1.4-2` Read aloud with accuracy, rate, and expression | 1 | 🎭 Voice Coach | Good readers make their voice match the words. End marks tell your voice what to do. |
| `RF.1.4-3` Use context to confirm or self-correct, rereading as needed | 1 | 🐴 Does That Make Sense? | Sometimes a word comes out not quite right. Stop when it does not make sense, look again, and fix it. |
| `RI.1.1-1` Answer questions using key details in a text | 1 | 🐜 Ant Book Answers | A book about ants has the answers inside it. Find each answer in what the book says. |
| `RI.1.10-1` Read informational texts of grade 1 complexity with support | 1 | 🐧 Penguin Page | Read a page from a fact book all by yourself. Then check what you learned from it. |
| `RI.1.2-1` Identify the main topic | 1 | 📰 Headline Desk: What Is It About? | You run the paper! Cut the headline out of the story. |
| `RI.1.2-2` Retell key details | 1 | 🦉 Tell Two Details | After you name the topic, tell the key details. They are the facts the page gives about the topic. |
| `RI.1.3-1` Describe the connection between two individuals, events, ideas, or pieces of information | 1 | 🔗 This Leads to That | In a fact book, one thing often leads to another. Connect each fact to what it makes happen. |
| `RI.1.4-1` Ask and answer questions to clarify words and phrases | 1 | 🛟 Word Helper | Fact books explain their hard words. The meaning is often right after the word. |
| `RI.1.5-1` Know and use headings, tables of contents, glossaries, menus, icons | 1 | 📑 Find It Fast | You do not have to read a whole fact book to find one thing. The table of contents tells you which page to turn to. |
| `RI.1.6-1` Tell information from pictures apart from information in the words | 1 | 🕵️ Picture or Words | Every clue came from the picture or from the words. File each one where it was found. |
| `RI.1.7-1` Use illustrations and details to describe key ideas | 1 | 🐞 Diagram Detective | A fact book teaches with words and with diagrams. Use both to get the whole idea. |
| `RI.1.8-1` Identify reasons that support points in a text | 1 | 🪱 Reasons Why | An author makes a point, then backs it up with reasons. Find the reasons the book gives. |
| `RI.1.9-1` Identify basic similarities and differences between two texts on the same topic | 1 | 📗 Two Ant Books | Two books about ants say some of the same things. Each one also says something new. |
| `RL.1.1-1` Answer questions using key details from the story | 1 | 🗝 Case Board: Who Did It? | A mystery! Read the notes and pull a string from the proof to the right photo. |
| `RL.1.1-2` Ask questions about key details | 1 | 🦊 Why and How Questions | Some questions only get a yes or a no. Why and how questions make you think more about the story. |
| `RL.1.10-1` Read prose and poetry of appropriate complexity for grade 1 with support | 1 | 🪵 Poem on a Log | Read a little poem. Listen for the words that rhyme and think about what the poem is about. |
| `RL.1.2-1` Retell stories with key details | 1 | 🐶 Most Important Parts | A retell is short. It tells only the most important parts of the story, not every little thing. |
| `RL.1.2-2` Show understanding of the central message or lesson | 1 | 🐜 What the Story Teaches | Many stories teach a lesson. The lesson is a big idea you can use in your own life. |
| `RL.1.3-1` Describe characters, settings, and major events using key details | 1 | 🥪 What Are They Like? | You can tell what a character is like from what they do and say, not just from how they look. |
| `RL.1.4-1` Find words and phrases that suggest feelings or appeal to the senses | 1 | 💭 Feelings HQ: Find the Clues | Read what happened. Make the face, then paint the clues that show the feeling! |
| `RL.1.5-1` Explain differences between books that tell stories and books that give information | 1 | 🍯 Story or Fact Book? | Some books tell a made-up story. Other books teach true information. You can tell by what is inside. |
| `RL.1.6-1` Identify who is telling the story at various points | 1 | 🗣️ Who Is Talking? | In a story, different characters take turns telling what happens. The words said and asked show who is talking. |
| `RL.1.7-1` Use illustrations and details to describe characters, setting, events | 1 | 😢 Picture Plus Words | Use the picture AND the words together. The two of them tell you how a character feels. |
| `RL.1.9-1` Compare and contrast adventures and experiences of characters | 1 | 🐭 Mouse and Bird Trips | Two characters go on trips. Find what is alike about their trips, and what is different. |
| `W.1.1-1` Introduce the topic or book, state an opinion, give a reason | 1 | 🐕 Opinion and Reason | An opinion says what you think. A reason says why. Good opinion writing has both. |
| `W.1.1-2` Provide a sense of closure | 1 | 🎀 Wrap Up Your Opinion | Opinion writing needs an ending. A good ending tells the reader your opinion one more time. |
| `W.1.2-1` Name a topic and supply some facts | 1 | 🐸 Fact Finder | Writing that teaches needs facts. A fact is true for everyone. An opinion is what one person thinks. |
| `W.1.2-2` Provide closure | 1 | 📘 Close the Fact Book | Writing that teaches needs an ending too. The ending tells the reader that you are done. |
| `W.1.3-1` Recount two or more sequenced events with details | 1 | 🦊 Comic Cutter: Four-Panel Stories | Four pictures, all mixed up! Lay the story in order and watch it play. |
| `W.1.3-2` Use time words to show order (first, next, then) | 1 | 🤖 Robot Chef | Robo follows time words exactly. Label each step so the robot does them in order. |
| `W.1.3-3` Provide closure | 1 | 🌙 Story Endings | A story should not just stop. A good ending tells how things turned out or how someone felt. |
| `W.1.5-1` Respond to feedback and add details | 1 | ❔ Reader Questions | A reader asks questions about your story. Answer each one by adding a detail to your sentence. |
| `W.1.6-1` Use digital tools to produce and publish writing | 1 | 🖥️ Type and Share | Writers use computers to type their work and share it. There are steps to follow, in order. |
| `W.1.7-1` Take part in shared research (read books on a topic and record observations) | 1 | 🌿 Plant Notes | The class read two books about plants. Write down what the books taught, not just anything you think of. |
| `W.1.8-1` Recall or gather information from sources to answer a question | 1 | 🕵️ Answer Hunt | To answer a question, pick the right place to look. Then find the answer there. |
| `L.2.1-1` Use collective nouns (group) | 2 | 🐺 Group Names | Some words name a whole group at once. A team is many players. A flock is many birds. |
| `L.2.1-2` Form irregular plural nouns (feet, children, teeth) | 2 | 🦷 Odd Plurals | Most words add s to mean more than one. A few change in their own special way. |
| `L.2.1-3` Use reflexive pronouns (myself, ourselves) | 2 | 🪞 By Myself | Words like myself and themselves point back to the person doing the action. |
| `L.2.1-4` Form past tense of irregular verbs (sat, hid, told) | 2 | 🕰️ Yesterday Machine | The machine sends action words back to yesterday. Some take -ed. Some change shape. |
| `L.2.1-5` Choose adjectives or adverbs correctly | 2 | 🐆 Quick or Quickly? | Adjectives describe things. Adverbs describe how something is done, and many end in -ly. |
| `L.2.1-6` Write and expand simple and compound sentences | 2 | 🐕 Stretch the Sentence | A short sentence can grow. Add words that tell which one, how, where and when. |
| `L.2.2-1` Capitalize holidays, product names, geographic names | 2 | 🗽 Capital Places and Days | Special names get capital letters: holidays, places on the map, and the names of products. |
| `L.2.2-2` Use commas in greetings and closings of letters | 2 | 💌 Letter Commas | A friendly letter has a comma after the greeting and a comma after the closing. |
| `L.2.2-3` Use apostrophes for contractions and possessives | 2 | ✒️ Apostrophe Spot | An apostrophe does two jobs. It takes the place of missing letters, and it shows who owns something. |
| `L.2.2-4` Generalize spelling patterns (cage to badge, boy to boil) | 2 | 🧩 Spelling Patterns | Spelling follows patterns. After a short vowel the j sound is dge. The oi sound is oy at the end of a word. |
| `L.2.2-5` Check spellings with beginning dictionaries | 2 | 📔 Dictionary Check | When you are not sure how to spell a word, look it up. A dictionary lists words in ABC order. |
| `L.2.3-1` Compare formal and informal uses of English | 2 | 🎩 Formal or Casual? | You talk one way to a friend and another way to a teacher or in a letter. Both are fine in the right place. |
| `L.2.4-1` Use sentence context as a clue | 2 | 🥾 Narrow Path Clues | The words around a new word explain it. Read the whole sentence and look for the clue. |
| `L.2.4-2` Use prefixes to find meaning (happy/unhappy) | 2 | 🏭 Word Lab: Front Parts | Click a part onto the front of the word. Run the machine, and the new word does what it says! |
| `L.2.4-3` Use a known root to find meaning of an unknown word (addition/additional) | 2 | 🌱 Find the Root | A big word often has a smaller word you know hiding inside it. That root word is a clue. |
| `L.2.4-4` Use parts of compound words (birdhouse) | 2 | 🏠 Compound Word Maker | Two small words can join to make one new word. A house for a bird is a birdhouse. |
| `L.2.4-5` Use glossaries and dictionaries | 2 | 📒 Glossary Lookup | A glossary at the back of a book lists special words and what they mean. Look a word up when you are not sure. |
| `L.2.5-1` Connect words to real-life use (foods that are spicy) | 2 | 🌶️ Spicy and Juicy | Describing words fit some things and not others. Link each word to real foods you know. |
| `L.2.5-2` Tell shades of meaning (toss, throw, hurl; thin, slender, skinny) | 2 | ⚾ Toss, Throw, Hurl | Toss, throw and hurl all mean to send something through the air, but each one is stronger than the last. |
| `L.2.6-1` Use words learned from reading, including adjectives and adverbs to describe | 2 | 🎬 Stronger Word Swap | Good and nice are tired words. Swap them for words that say exactly what you mean. |
| `RF.2.3-1` Tell long and short vowels in regularly spelled one-syllable words | 2 | 🌲 Long or Short? | A vowel can be short, like the i in pin, or long, like the i in pine. Spelling gives you the clue. |
| `RF.2.3-2` Know spelling-sound patterns for common vowel teams | 2 | ⛵ Vowel Teams | Two vowels can team up to make one long sound. Drop the right middle into each word. |
| `RF.2.3-3` Decode regularly spelled two-syllable words with long vowels | 2 | 🐯 Open Syllable Snap | In words like tiger, the first part ends with a vowel that says its name. Snap the two parts together. |
| `RF.2.3-4` Decode words with common prefixes and suffixes | 2 | 🧱 Front and Back Parts | Many long words are a base word with a part added to the front or the back. Read every part. |
| `RF.2.3-5` Read words with inconsistent spelling-sound patterns | 2 | 🍞 Same Letters, Two Sounds | The letters ea do not always sound the same. In bread they say eh. In bead they say ee. |
| `RF.2.3-6` Read irregular grade-level words | 2 | 🦹 Rule Breaker Words | Some words break the spelling rules. You have to know them by heart. |
| `RF.2.4-1` Read grade-level text with purpose and understanding | 2 | 🦫 Read, Then Tell | Reading fast is not the goal. Read so that you can tell what the text was mostly about. |
| `RF.2.4-2` Read aloud with accuracy, rate, and expression | 2 | 🍨 Scoop the Phrases | Smooth readers do not read one word at a time. They scoop words into groups that belong together. |
| `RF.2.4-3` Self-correct using context and rereading | 2 | 🐎 Fix-Up Reader | Good readers listen to themselves. When a sentence does not make sense, they go back and fix the word. |
| `RI.2.1-1` Answer questions about key details in a text | 2 | 🐝 Bee Article Answers | An article gives real information. The answers to questions about it are in the text. |
| `RI.2.10-1` Read informational texts in the grades 2-3 band with support | 2 | 🌋 Science Book Section | A section of a science book packs in a lot. Read it with care, then check what it really said. |
| `RI.2.2-1` Identify the main topic of a multi-paragraph text | 2 | 🧭 Main Topic Finder | An article has many sentences but one main topic. The topic is what all the parts are about. |
| `RI.2.2-2` Identify the focus of specific paragraphs | 2 | 🧩 What Is This Paragraph About? | Each paragraph in an article has its own job. Each one is mostly about one thing. |
| `RI.2.3-1` Describe connections among historical events, scientific ideas, or steps in a procedure | 2 | 🌰 Steps in Order | Some texts tell how to do something. The steps only work when they are in the right order. |
| `RI.2.4-1` Determine meanings of words and phrases relevant to a grade 2 topic | 2 | 🌸 Topic Word Meanings | Science and social studies texts use special words. The text itself usually explains them. |
| `RI.2.5-1` Use captions, bold print, subheadings, glossaries, indexes, menus, icons | 2 | 📖 Book Tools | A fact book has tools that find things fast. Send each question to the tool that answers it. |
| `RI.2.6-1` Identify the main purpose of a text: what the author wants to answer, explain, or describe | 2 | ✍️ Why Did the Author Write It? | Every author writes for a reason: to answer a question, to explain how something works, or to describe something. |
| `RI.2.7-1` Explain how images (a diagram of a machine) clarify the text | 2 | ⚙️ What the Diagram Adds | A diagram shows what words alone cannot. It lets you see the parts and where they are. |
| `RI.2.8-1` Describe how reasons support specific points the author makes | 2 | 🧲 Reasons That Fit | An author makes a point and gives reasons for it. A good reason matches the point. |
| `RI.2.9-1` Compare the most important points of two texts on the same topic | 2 | 🍯 Two Bee Texts | Two texts on the same topic share some big points. Each also has a point of its own. |
| `RL.2.1-1` Answer who, what, where, when, why, and how questions about key details | 2 | 🗝️ Six Question Words | Who, what, where, when, why and how each ask for a different kind of answer. A why question needs a reason. |
| `RL.2.10-1` Read literature in the grades 2-3 complexity band with support | 2 | 📖 Chapter Book Page | Chapter books have longer pages with more to think about. Read a page and show you understood it. |
| `RL.2.2-1` Recount fables and folktales from diverse cultures | 2 | 🦁 Lion and Mouse | Fables are short tales that teach a lesson. Retell one by putting its key events in order. |
| `RL.2.2-2` Determine the central message, lesson, or moral | 2 | 📖 Storybook: The Tortoise and the Hare | A very old story about a race. Read it, then work out what it is trying to teach. |
| `RL.2.3-1` Describe how characters respond to major events and challenges | 2 | 🤖 Feelings HQ: How They Take It | Something happens. How does the character take it? Make the face and paint the clues! |
| `RL.2.4-1` Describe how beats, rhyme, repeated lines, and alliteration add meaning | 2 | 🥁 Sound of a Poem | Poets choose words for how they sound. Rhyme, a steady beat, and repeated sounds make a poem feel like music. |
| `RL.2.5-1` Describe how the beginning introduces and the ending concludes the action | 2 | 🎬 Beginning and Ending Jobs | A story has a shape. The beginning sets things up. The ending wraps things up. |
| `RL.2.6-1` Notice characters' different points of view and use voices when reading dialogue | 2 | 🐺 Two Points of View | Two characters can see the same thing in different ways. Each one has a point of view. |
| `RL.2.7-1` Use information from pictures and words to understand characters, setting, or plot | 2 | 🏕️ Words Plus Picture | The words tell part of the story and the picture tells another part. Put them together. |
| `RL.2.9-1` Compare two or more versions of the same story (Cinderella from different cultures) | 2 | 👠 Two Cinderellas | The same story is told in many lands. Each telling keeps some parts and changes others. |
| `W.2.1-1` Introduce the topic and state an opinion | 2 | 📣 Say What You Think | Opinion writing starts by naming the topic and saying clearly what you think about it. |
| `W.2.1-2` Give reasons and use linking words (because, and, also) | 2 | 🔗 Because and Also | One reason is a start. Two reasons are stronger. Words like because and also link them together. |
| `W.2.1-3` Provide a concluding statement | 2 | 🍔 Opinion Burger | Stack an opinion burger: the opinion first, reasons in the middle, and an ending to hold it together. |
| `W.2.2-1` Introduce a topic and use facts and definitions to develop points | 2 | 🐻 Paragraph Burger: Stick to the Topic | The top bun is a topic! Add only the facts about it. |
| `W.2.2-2` Provide a concluding statement | 2 | 🔚 Closing Sentence | Informative writing ends with a sentence that wraps up the topic. It should not add a brand new fact. |
| `W.2.3-1` Recount a well-elaborated event or short sequence | 2 | 🎁 And Then, And Then | A story that only says and then, and then is flat. Details let the reader see what happened. |
| `W.2.3-2` Include actions, thoughts, and feelings | 2 | 💭 Act, Think, Feel | Strong stories tell what the character did, what they thought, and how they felt. |
| `W.2.3-3` Use time words and provide closure | 2 | ⏰ Time Words and The End | Time words guide the reader through a story. The last one leads to the ending. |
| `W.2.5-1` Strengthen writing by revising and editing with feedback | 2 | 🛠️ Revise and Edit | Revising makes your ideas better. Editing fixes spelling, capitals and end marks. Just copying it neatly does neither. |
| `W.2.6-1` Use digital tools to produce and publish writing with peers | 2 | ⌨️ Typing Tools | A computer has tools that help writers fix and share their work. Know which tool does which job. |
| `W.2.7-1` Take part in shared research (read books on one topic to write a report) | 2 | 🌋 In Your Own Words | A report tells what you learned in your own words. Copying a sentence straight from the book is not your writing. |
| `W.2.8-1` Recall or gather information from sources to answer a question | 2 | 🔎 Source and Answer | A research question needs the right source. Then the answer you write has to match the question. |
| `L.3.1-1` Explain the function of nouns, pronouns, verbs, adjectives, adverbs | 3 | 🧑‍🔧 Word Jobs | Every word in a sentence has a job. Nouns name, verbs do, adjectives describe nouns, and adverbs describe verbs. |
| `L.3.1-2` Form and use regular and irregular plural nouns | 3 | ⚡ Twin Ray Zoo | The twin ray turns one into two! Fix each sign so it names two, then zap. |
| `L.3.1-3` Form and use simple verb tenses (walked, walk, will walk) | 3 | 🕰️ Tense Time Machine | A verb can travel in time. Past tells what already happened, present what happens now, and future what will happen. |
| `L.3.1-4` Ensure subject-verb and pronoun-antecedent agreement | 3 | 🤝 Make Them Agree | A subject and its verb have to match. One dog runs. Two dogs run. |
| `L.3.1-5` Form and use comparative and superlative adjectives and adverbs | 3 | 🦒 Tall, Taller, Tallest | To compare two things add -er. To compare three or more add -est. Long words use more and most instead. |
| `L.3.1-6` Write simple, compound, and complex sentences | 3 | 🧩 Sentence Joiner | Two short sentences can be joined into one. Words like because, when and although do the joining. |
| `L.3.2-1` Capitalize words in titles | 3 | 🎩 Title Capitals | In a title, the first word, the last word and all the important words get capitals. Little words like in, the and of do not. |
| `L.3.2-2` Use commas in addresses | 3 | 📬 Address Commas | In an address, a comma goes after the street and after the city. |
| `L.3.2-3` Use commas and quotation marks in dialogue | 3 | 🗨️ Quotation Marks | The exact words someone says go inside quotation marks. The end mark goes inside too. |
| `L.3.2-4` Form and use possessives | 3 | 🦴 Who Owns It? | An apostrophe shows ownership. One owner gets ’s. More than one owner ending in s gets the apostrophe after the s. |
| `L.3.2-5` Use conventional spelling for high-frequency words and added suffixes (sitting, smiled) | 3 | 🏃 Adding Endings | Adding -ing or -ed can change the base word. Some double the last letter, some drop an e, some change y to i. |
| `L.3.2-6` Consult dictionaries to check spelling | 3 | 📖 Guide Word Check | A dictionary page has two guide words at its head. Every word on that page falls between them in ABC order. |
| `L.3.3-1` Choose words and phrases for effect | 3 | 🐕 Vivid Verb Swap | Went is a tired verb. Dashed, crept and wandered each show a different picture. |
| `L.3.3-2` Recognize spoken vs written standard English | 3 | 🦈 Talking or Writing? | We talk one way with friends and write another way for a school report. A report uses complete, clear sentences. |
| `L.3.4-1` Use sentence context as a clue | 3 | 🏺 Fragile Vase Clues | When you meet a new word, the sentence around it often explains it. Hunt for the clue. |
| `L.3.4-2` Use known affixes (agreeable/disagreeable) | 3 | 🐼 Word Lab: End Parts | Now there are parts for the end of the word too. Run the machine, and the new word does what it says! |
| `L.3.4-3` Use known root words (company/companion) | 3 | 🌳 Shared Roots | Words that share a root are like cousins. Knowing one helps you work out the other. |
| `L.3.4-4` Use glossaries and dictionaries | 3 | 🦉 Dictionary Entry | A dictionary entry tells what a word means. Some words have more than one meaning listed. |
| `L.3.5-1` Tell literal and nonliteral meanings (take steps) | 3 | 🪜 Literal or Not? | Literal words mean exactly what they say. Nonliteral words mean something else. Take steps can mean climb, or it can mean act. |
| `L.3.5-2` Connect words to real-life use (people who are friendly) | 3 | 🧑‍🚒 Helpful People | A describing word fits real people when their actions show it. Link the word to what people do. |
| `L.3.5-3` Tell shades of meaning among related words (knew, believed, suspected) | 3 | 🔮 How Sure Are You? | Suspected, believed and knew all describe a state of mind, but each one is more certain than the last. |
| `L.3.6-1` Use grade-appropriate academic words, including spatial and time relationships (after dinner that night) | 3 | 🌠 When and Where Phrases | Phrases like after dinner that night and across the field tell exactly when or where. They beat vague words like then. |
| `RF.3.3-1` Know meanings of common prefixes and derivational suffixes | 3 | 🤖 Robot Orders | Robo does exactly what the word says. Snap on a word part to make the right order. |
| `RF.3.3-2` Decode words with common Latin suffixes (-able, -ment) | 3 | 🚉 Suffix Station | Endings like -able, -ment, -tion and -ible come from Latin. Read the base word, then add the ending. |
| `RF.3.3-3` Decode multisyllable words | 3 | 🏗️ Long Word Builder | A long word is easy when you take it one syllable at a time. Do not skip the middle. |
| `RF.3.3-4` Read irregularly spelled grade-level words | 3 | 🏝️ Words That Do Not Play Fair | Though, through, enough and island do not sound the way they are spelled. Know them on sight. |
| `RF.3.4-1` Read grade-level text with purpose and understanding | 3 | 🦊 Read and Retell | Reading well means you can tell someone the key points afterward, in your own words. |
| `RF.3.4-2` Read prose and poetry aloud with accuracy, rate, and expression | 3 | 🎙️ Punctuation Voice | Punctuation is a set of signals for your voice. Commas mean a short pause. Dashes and marks change the feeling. |
| `RF.3.4-3` Self-correct using context and rereading | 3 | 🏜️ Desert or Dessert? | Some words look almost alike but mean very different things. If the sentence stops making sense, look again. |
| `RI.3.1-1` Ask and answer questions referring explicitly to the text | 3 | 🌍 Prove It From the Article | When you answer a question about an article, find the exact sentence that gives the answer. |
| `RI.3.10-1` Read informational texts at the high end of the grades 2-3 band independently | 3 | 🐙 Article on Your Own | Read a short article by yourself. Then say its main idea in one sentence. |
| `RI.3.2-1` Determine the main idea | 3 | ⛰️ Main Idea Mountain | The main idea sits on top like a mountain peak. All the details are the slopes that hold it up. |
| `RI.3.2-2` Recount key details and explain how they support the main idea | 3 | 🦉 Headline Desk: Back It Up | Read the headline. Lay the facts about it on the page. Toss the rest! |
| `RI.3.3-1` Describe relationships between events, ideas, or steps using time, sequence, cause and effect words | 3 | 🧪 Domino Lab | Line up the event cards so each one makes the next one happen. Then tip the first. |
| `RI.3.4-1` Determine meanings of general academic and domain-specific words | 3 | 🦎 Science Word Meanings | Science words can look like everyday words but mean something special. The text tells you which meaning. |
| `RI.3.5-1` Use text features and search tools (key words, sidebars, hyperlinks) to find information | 3 | 🛰️ Scan, Do Not Read It All | To find one fact quickly, use the tools on the page: headings, sidebars, key words and links. |
| `RI.3.6-1` Distinguish their own point of view from the author's | 3 | 🦓 Author View, My View | Authors have opinions about their topics. You can understand what the author thinks and still think something else. |
| `RI.3.7-1` Use maps, photos, and diagrams along with the words to show understanding | 3 | 🦋 Map and Words Together | An article gives some facts in words and others in a map, photo or diagram. You need both. |
| `RI.3.8-1` Describe connections between sentences and paragraphs (comparison, cause/effect, first/second/third) | 3 | 🔗 How the Sentences Connect | Sentences in a text are linked. Signal words tell you how: in order, by cause, or by comparing. |
| `RI.3.9-1` Compare and contrast the most important points and details of two texts on the same topic | 3 | 🗞️ Big Points in Two Articles | Two articles on one topic share big points. Compare the big points, not the tiny details. |
| `RL.3.1-1` Ask and answer questions, referring explicitly to the text | 3 | 🦉 Case Board: Pin the Proof | Knowing who it was is not enough. Pull a string from every note that proves it! |
| `RL.3.1-2` Tell the difference between what the text says and what they think | 3 | 🚪 Text Says or I Think | Some things are written right in the story. Other things are your own ideas about it. Keep the two apart. |
| `RL.3.10-1` Read literature at the high end of the grades 2-3 band independently | 3 | 🏔️ Chapter Summary | After reading a chapter on your own, sum it up in a sentence or two. A summary is short and covers the whole thing. |
| `RL.3.2-1` Recount fables, folktales, and myths | 3 | ☀️ Myth in Five Sentences | A myth is an old story that explains something. Recount one with just its key events, in order. |
| `RL.3.2-2` Determine the central message and explain how key details convey it | 3 | 🐢 Message and Proof | The central message is the big idea of a story. The key details in the story are what prove it. |
| `RL.3.3-1` Describe characters' traits, motivations, and feelings | 3 | 📖 Storybook: The Big Hill | Pick who is in your book. Then read how they feel, page by page. |
| `RL.3.3-2` Explain how characters' actions drive events | 3 | ⛓️ Choice and Chain | What a character chooses to do sets off what happens next, like the first link in a chain. |
| `RL.3.4-1` Determine meanings of words and phrases in a text | 3 | 🍰 Piece of Cake | Stories use phrases that do not mean what the words say. A piece of cake can mean something easy. |
| `RL.3.4-2` Tell literal from nonliteral language | 3 | 🧞 Genie Sayings | The genie takes every word for real. Keep the sayings out of the lamp! |
| `RL.3.5-1` Use terms like chapter, scene, stanza | 3 | 📚 Chapter, Scene, Stanza | Books, plays and poems each have their own name for a part. Use the right word for each. |
| `RL.3.5-2` Describe how each part builds on earlier parts | 3 | 🧗 Parts That Build | Each chapter stands on the one before it. What happened earlier explains what happens later. |
| `RL.3.6-1` Distinguish their own point of view from the narrator's or characters' | 3 | 👓 My View, Their View | The narrator has feelings about what happens. You are allowed to feel differently. Know which view is whose. |
| `RL.3.7-1` Explain how illustrations contribute to mood or emphasize aspects of a character or setting | 3 | 🕯️ Picture Sets the Mood | An illustration adds feeling to a story. Dark colors, bright sun or a tiny figure all change the mood. |
| `RL.3.9-1` Compare themes, settings, and plots of stories by the same author about the same characters | 3 | 🕵️ Same Author, Two Books | An author may write many books about the same characters. The stories share some things and change others. |
| `W.3.1-1` Introduce the topic, state an opinion, organize reasons | 3 | 📐 Opinion Blueprint | An opinion paragraph has a plan: say your opinion, give your reasons in order, then close. |
| `W.3.1-2` Provide reasons that support the opinion | 3 | 🍽 Paragraph Burger: Real Reasons | The top bun is an opinion! Add only the reasons that back it up. |
| `W.3.1-3` Use linking words (because, therefore, since) | 3 | 🌉 Bridge Words | Two ideas stand on two cliffs. Lay down the linking word that joins them. |
| `W.3.1-4` Provide a concluding statement | 3 | 🎁 Wrap Up the Opinion | A concluding statement ties the paragraph together. It reminds the reader of your opinion in fresh words. |
| `W.3.2-1` Introduce a topic and group related information | 3 | 🗂️ Group the Facts | Good informative writing keeps facts that go together in the same paragraph. |
| `W.3.2-2` Develop with facts, definitions, details | 3 | 🧱 Facts, Definitions, Details | Build your topic with facts, definitions and details. Leave your own opinions out of it. |
| `W.3.2-3` Use linking words (also, another, but) | 3 | 🌉 Linking Word Bridge | Linking words join your ideas. Also adds, another adds one more, but shows a difference. |
| `W.3.2-4` Provide a conclusion | 3 | 🏁 Informative Ending | An informative piece should not just stop. End with a sentence that sums up what the reader learned. |
| `W.3.3-1` Establish a situation and narrator or characters; order events naturally | 3 | 🎭 Set the Scene | A story should not start in the middle. First tell the reader who is there, where they are, and what is going on. |
| `W.3.3-2` Use dialogue and descriptions of actions, thoughts, feelings | 3 | 💬 Show It With Talk and Feeling | Stories come alive when characters talk, move, think and feel. |
| `W.3.3-3` Use time words to show order | 3 | ⏳ More Than Then | Then, then, then gets dull fast. Other time words show the order in a fresh way. |
| `W.3.3-4` Provide closure | 3 | 🌅 Better Than The End | Writing The End does not finish a story. A real ending shows how the problem turned out. |
| `W.3.4-1` Produce writing where development and organization fit the task and purpose | 3 | 🥪 Right Shape for the Job | Different jobs need different kinds of writing. Directions are steps. A story has events. An opinion has reasons. |
| `W.3.5-1` Develop and strengthen writing by planning, revising, and editing | 3 | 🧰 Plan, Revise, Edit | Writing happens in stages. Plan before you write. Revise to make the ideas better. Edit to fix the errors. |
| `W.3.6-1` Use technology to produce and publish writing; use keyboarding skills | 3 | ⌨️ Keyboard Skills | Typing your writing lets you fix and share it easily. Learn what the main keys and tools do. |
| `W.3.7-1` Conduct short research projects that build knowledge about a topic | 3 | 🍯 Two Source Research | Research means learning from more than one source and putting the facts together in your own report. |
| `W.3.8-1` Recall or gather information from print and digital sources; take brief notes and sort into categories | 3 | 🗒️ Short Notes, Sorted | Notes are short. Write just the key words, then sort your notes into groups. |
| `L.4.1-1` Use relative pronouns and adverbs (who, whose, where, why) | 4 | 🏅 Who, Whose, Where, Why | Little linking words add detail about a noun. Who is for people, which is for things, where for places, whose for owners. |
| `L.4.1-2` Form and use progressive verb tenses (I was walking) | 4 | 🌧️ Was Walking, Will Be Walking | Progressive verbs show an action that keeps going for a while: I was walking, I am walking, I will be walking. |
| `L.4.1-3` Use modal auxiliaries (can, may, must) | 4 | 🚦 Can, May, Must | Helper verbs change the meaning. Can is about ability. May is about permission. Must is about what is required. |
| `L.4.1-4` Order adjectives conventionally (a small red bag) | 4 | 🎈 Parade Banner | Every parade float needs a banner. Put its describing words in the order people say them. |
| `L.4.1-5` Write complete sentences; fix fragments and run-ons | 4 | 🧱 Fragment, Run-On, Complete | A complete sentence has a subject and a verb and one clear idea. A fragment is missing something. A run-on crams in too much. |
| `L.4.1-6` Use frequently confused words correctly (to, too, two; there, their) | 4 | 🏠 Sound-Alike Words | To, too and two sound the same. So do there, their and they’re. Each one has its own meaning. |
| `L.4.2-1` Use correct capitalization | 4 | 🗽 Capital or Not? | Proper nouns name one particular person, place or thing and get capitals. Common nouns like aunt, city and river do not, unless they are part of a name. |
| `L.4.2-2` Use commas and quotation marks for direct speech and quotations | 4 | 🗨️ Quote It Right | Quotation marks wrap the exact words a person said or a text states. A comma sets the quote apart. |
| `L.4.2-3` Use a comma before a coordinating conjunction in a compound sentence | 4 | 🪢 Comma Before the Joiner | When and, but, or or so joins two complete sentences, a comma goes right before it. |
| `L.4.2-4` Spell grade-appropriate words correctly | 4 | 🐝 Spell It Right | Some common words are easy to misspell if you go by sound. Train your eye to pick the correct one. |
| `L.4.3-1` Choose words and phrases to convey ideas precisely | 4 | 🐆 Say It Precisely | The animal moved quickly could be anything. The cheetah sprinted puts a clear picture in the mind. |
| `L.4.3-2` Choose punctuation for effect | 4 | ❗ Punctuation for Effect | Punctuation changes how a sentence feels. Used with care, each mark has its own effect. Used too often, it loses its power. |
| `L.4.3-3` Tell when formal vs informal English fits | 4 | 🎤 Formal or Informal Moment? | Some moments call for formal English, like a presentation. Others, like chatting in a small group, can be casual. |
| `L.4.4-1` Use context (definitions, examples, restatements) as a clue | 4 | 🦇 Three Kinds of Clues | Writers leave clues to hard words: a definition, an example, or a restatement in simpler words. |
| `L.4.4-2` Use Greek and Latin affixes and roots (telegraph, autograph) | 4 | 📡 Greek and Latin Parts | Many English words are built from Greek and Latin parts. Tele means far. Graph means write. Auto means self. |
| `L.4.4-3` Use print and digital references for meaning and pronunciation | 4 | ⏱️ Pick the Right Entry | A dictionary may list several meanings, and even two ways to say a word. Choose the one that fits your sentence. |
| `L.4.5-1` Explain simple similes and metaphors | 4 | ☀️ Simile and Metaphor | A simile compares with like or as. A metaphor says one thing IS another. Neither one is meant literally. |
| `L.4.5-2` Explain common idioms, adages, proverbs | 4 | 🪙 Wise Old Sayings | Idioms, adages and proverbs are well-known sayings. They pack a piece of advice into a few words. |
| `L.4.5-3` Use antonyms and synonyms to understand words | 4 | 🔁 Same and Opposite | A synonym means nearly the same. An antonym means the opposite. Both help you understand a word. |
| `L.4.6-1` Use grade-appropriate academic words, including precise actions, emotions, states (quizzed, whined) | 4 | 🗯️ Beyond Said and Went | Said and went are plain. Words like quizzed, whined and stammered show exactly how someone spoke or felt. |
| `RF.4.3-1` Use letter-sound patterns, syllables, and morphology to read unfamiliar multisyllable words | 4 | 🚀 Word Rocket | A long word is a three stage rocket. Load the chunks in order to match the mission. |
| `RF.4.4-1` Read grade-level text with purpose and understanding | 4 | 🐢 Summary in a Sentence | If you understood a passage, you can sum it up. A summary is short and covers the whole thing. |
| `RF.4.4-2` Read aloud with accuracy, rate, and expression | 4 | 🚦 Marks Are Voice Signals | Punctuation tells a reader when to pause, stop, rise or add feeling. Skilled readers follow the signals. |
| `RF.4.4-3` Self-correct using context and rereading | 4 | 🔧 Reread and Repair | Every reader slips on a word now and then. What matters is noticing, going back, and fixing it. |
| `RI.4.1-1` Refer to details and examples when explaining and inferring | 4 | 🏘️ Infer With Evidence | In nonfiction too, some conclusions are not stated. Draw them from details in the text. |
| `RI.4.10-1` Read informational texts in the grades 4-5 band with support | 4 | 🧠 Dense Article Main Idea | Some articles pack a lot into each sentence. Slow down, then say the main idea in your own words. |
| `RI.4.2-1` Determine the main idea and explain how key details support it | 4 | 🪑 Table Top | Build a table from fact cards. The main idea is the top and the details are its legs. |
| `RI.4.2-2` Summarize the text | 4 | 🗞️ Own Words Summary | A summary is short, covers the main points and is written in your own words. Copying a sentence is not summarizing. |
| `RI.4.3-1` Explain what happened and why, based on specific information in the text | 4 | 🌪️ What and Why | A good explanation tells what happened and also why. The why is found in the text. |
| `RI.4.4-1` Determine meanings of general academic and domain-specific words | 4 | 🏞️ Technical Words | Do not skip a technical word. The text usually defines it right there, set off by commas or the word or. |
| `RI.4.5-1` Describe the structure: chronology, comparison, cause/effect, problem/solution | 4 | 🏗️ How Is It Built? | Nonfiction is organized in patterns: in time order, by comparing, by cause and effect, or by a problem and its solution. |
| `RI.4.6-1` Compare firsthand and secondhand accounts of the same event | 4 | 📔 Were They There? | A firsthand account is by someone who was there. A secondhand account is by someone who learned about it later. |
| `RI.4.7-1` Interpret information from charts, graphs, diagrams, timelines and explain how it adds to the text | 4 | 📊 Read the Graphic | Charts, graphs and timelines carry facts the paragraphs leave out. Read them as carefully as the words. |
| `RI.4.8-1` Explain how an author uses reasons and evidence to support points | 4 | ♻️ Point and Evidence | Authors back up each point with reasons and evidence. Link each piece of evidence to the point it supports. |
| `RI.4.9-1` Integrate information from two texts on the same topic to write or speak knowledgeably | 4 | 🧩 Combine Two Sources | To know a topic well, put together what two texts say. The best statements use information from both. |
| `RL.4.1-1` Refer to details and examples when explaining what the text says | 4 | 🔍 Detail Detective | When you explain what a story says, back it up with a detail or example from the text. |
| `RL.4.1-2` Make inferences supported by the text | 4 | 📖 Storybook: The Night Visitor | Pick who is in your book. Then be the detective: what do the clues in the story prove? |
| `RL.4.10-1` Read literature in the grades 4-5 band with support at the high end | 4 | 📘 Novel Chapter | A chapter from a novel has more going on. Track who wants what and what changes by the end. |
| `RL.4.2-1` Determine a theme from details in the text | 4 | 🧵 Topic or Theme? | A topic is one word, like friendship. A theme is a full message about it, like true friends stay loyal in hard times. |
| `RL.4.2-2` Summarize the text | 4 | ✂️ Four Sentence Summary | A summary keeps the main events and leaves out the small stuff. Cut until only the important parts remain. |
| `RL.4.3-1` Describe a character, setting, or event in depth using specific details (thoughts, words, actions) | 4 | 🎨 Describe in Depth | A deep description uses what a character thinks, says and does. A shallow one just says nice or mean. |
| `RL.4.4-1` Determine meanings of words, including those that allude to mythology (Herculean) | 4 | 🏛️ Myth Words | Some words come from old myths. Hercules was famously strong, so a Herculean task is one that takes great strength. |
| `RL.4.5-1` Explain differences between poems, drama, and prose | 4 | 🎭 Poem, Play or Prose | Poems, plays and stories are built differently. Each has its own parts. |
| `RL.4.5-2` Refer to structural elements when writing or speaking about a text | 4 | 🏷️ Use the Right Term | When you talk about a text, use the right word for its parts: stanza, verse, stage directions, scene, chapter. |
| `RL.4.6-1` Compare first- and third-person narrations | 4 | 🎥 Story Camera | Move the story camera inside a character or outside. Tap the words that have to change. |
| `RL.4.7-1` Connect the text of a story to a visual or oral presentation of it | 4 | 🎬 Book and Movie | A movie or play of a story keeps some things from the book and changes others. Notice which is which. |
| `RL.4.9-1` Compare similar themes and patterns of events in stories, myths, and traditional literature from different cultures | 4 | 🌏 Same Theme, Far Apart | Stories from different lands often share the same theme or the same pattern, like a quest or a clever trick. |
| `W.4.1-1` Introduce the topic, state an opinion, and organize ideas | 4 | 👔 Opinion Opening | A strong introduction names the topic, states your opinion, and hints at the reasons to come. |
| `W.4.1-2` Provide reasons supported by facts and details | 4 | 🔍 Proof Please | The inspector stamps only reasons that come with proof. Put a fact under each reason. |
| `W.4.1-3` Link opinion and reasons with words (for instance, in addition) | 4 | 🔗 Link Opinion to Reasons | Linking phrases guide a reader from your opinion to each reason: for instance, in addition, in order to. |
| `W.4.1-4` Provide a related conclusion | 4 | 🎯 Conclusion That Fits | A conclusion ties back to your opinion. It is not the place for a brand new idea. |
| `W.4.2-1` Introduce a topic and group information in paragraphs and sections | 4 | 🗂️ Sections and Paragraphs | Long informative writing is split into paragraphs and sections. Each one holds information on one part of the topic. |
| `W.4.2-2` Develop with facts, definitions, details, quotations, examples | 4 | 🦈 Fill Out the Paragraph | A thin paragraph just names a topic. A full one has a fact, a definition, an example, maybe even a quotation. |
| `W.4.2-3` Link ideas with words (another, for example, because) | 4 | 🧲 Idea Connectors | Words like another, for example, also and because connect one idea to the next within a topic. |
| `W.4.2-4` Use precise language and domain-specific vocabulary | 4 | 🎯 Precise Word Swap | Stuff, things and a lot are vague. Informative writing uses exact words and the special vocabulary of the topic. |
| `W.4.2-5` Provide a conclusion | 4 | 🔚 Informative Conclusion | End an informative piece with a statement that follows from what you explained. |
| `W.4.3-1` Orient the reader with a situation, narrator, and characters | 4 | 🧭 Orient the Reader | The opening of a story orients the reader: who is telling it, who is in it, and what situation they are in. |
| `W.4.3-2` Use dialogue and description to develop events | 4 | 🎥 Show, Do Not Tell | Telling says she was scared. Showing lets the reader see it: her hands shook and she whispered, "Who is there?" |
| `W.4.3-3` Use transitional words to manage sequence | 4 | 🚌 Smooth Transitions | Transition words carry the reader from one moment to the next so the story does not feel choppy. |
| `W.4.3-4` Use concrete words and sensory details | 4 | 🍳 Five Senses Kitchen | Sensory details tell what something looked, sounded, smelled, tasted or felt like. They make writing real. |
| `W.4.3-5` Provide a conclusion that follows from events | 4 | 🏆 Earned Ending | An ending should grow out of what happened in the story. A rushed ending just stops or solves everything by magic. |
| `W.4.4-1` Produce clear and coherent writing appropriate to task, purpose, audience | 4 | 📨 Who Is the Reader? | How you write depends on who will read it. A note to a friend and a letter to the principal sound different. |
| `W.4.5-1` Develop and strengthen writing through planning, revising, and editing | 4 | ✂️ Real Revision | Revising is more than fixing spelling. Add what is missing, cut what does not fit, and move what is out of place. |
| `W.4.6-1` Use technology to produce and publish; type one page in one sitting | 4 | ⌨️ One Page, One Sitting | Good typing habits help you finish a whole page without getting tired: home row, eyes on the screen, steady pace. |
| `W.4.7-1` Conduct short research projects investigating different aspects of a topic | 4 | 🗺️ Many Sides of a Topic | A research project looks at a topic from several sides. One source rarely covers them all. |
| `W.4.8-1` Take notes, categorize information, and list sources | 4 | 📝 Notes and Sources | Researchers take notes, sort them into categories, and write down where each fact came from. |
| `W.4.9-1` Draw evidence from literary or informational texts to support analysis | 4 | ⚖️ Evidence for Your Claim | When you write about a text, back up what you say with evidence from the text itself. |
| `L.5.1-1` Explain conjunctions, prepositions, and interjections | 5 | 🌉 Joiners, Placers, Shouters | Conjunctions join. Prepositions show where or when. Interjections burst out with feeling. |
| `L.5.1-2` Form and use perfect tenses (I had walked) | 5 | 🥾 Had, Have, Will Have | Perfect tenses show an action finished before another time: I had walked, I have walked, I will have walked. |
| `L.5.1-3` Use verb tense to show times, sequences, states | 5 | ⏱️ First This, Then That | Verb tense tells the reader what happened first. Had finished comes before went. |
| `L.5.1-4` Recognize and fix inappropriate shifts in verb tense | 5 | 🔧 Tense Shift Fixer | A story should stay in one tense. A verb that jumps to another tense for no reason is a shift. |
| `L.5.1-5` Use correlative conjunctions (either/or, neither/nor) | 5 | ⚖️ Either Or, Neither Nor | Some joining words come in pairs. Either goes with or. Neither goes with nor. |
| `L.5.2-1` Use punctuation to separate items in a series | 5 | 🛒 Comma Cart | The shopping robot buys exactly what the list says. Tap a word to put a comma after it. |
| `L.5.2-2` Use a comma after an introductory element | 5 | 🍕 Comma After the Intro | When a sentence opens with a phrase that sets the scene, a comma separates it from the main part. |
| `L.5.2-3` Use commas for yes/no, tag questions, direct address | 5 | 🙋 Yes, Friend, Right? | Commas set off yes and no, a name you are speaking to, and a little question tagged on the end. |
| `L.5.2-4` Use underlining, quotation marks, or italics for titles | 5 | 📕 Title Formatting | Long works like books and movies are underlined or put in italics. Short works like poems and songs go in quotation marks. |
| `L.5.2-5` Spell grade-appropriate words correctly | 5 | 👹 Spelling Demons | Necessary, separate, definitely and receive trip up almost everyone. Learn to spot the correct form. |
| `L.5.3-1` Expand, combine, and reduce sentences for meaning, interest, style | 5 | 🐕 Combine and Trim | Three short choppy sentences can become one smooth one. Combine ideas, then cut the words you do not need. |
| `L.5.3-2` Compare varieties of English in stories and poems | 5 | 🗣️ How Characters Talk | Authors sometimes write the way a character really speaks. Dialect and register show where someone is from and who they are. |
| `L.5.4-1` Use context (cause/effect, comparisons) as a clue | 5 | 🧩 Contrast and Cause Clues | Words like unlike, but and because are clues. They show a new word is the opposite of, or the result of, something you know. |
| `L.5.4-2` Use Greek and Latin affixes and roots (photograph, photosynthesis) | 5 | 📸 Root Detectives | Words that share a Greek or Latin root share a piece of meaning. Photo means light, so a photograph is written with light. |
| `L.5.4-3` Use references for meaning and pronunciation | 5 | 🔊 Say It, Mean It | A dictionary shows how to say a word and lists its meanings. Check both, and pick the meaning that fits. |
| `L.5.5-1` Interpret figurative language, including similes and metaphors, in context | 5 | 🐝 Beehive Classroom | Figurative language says one thing and means another. A classroom called a beehive is busy, not full of bees. |
| `L.5.5-2` Explain idioms, adages, proverbs | 5 | 🐣 Chickens Before They Hatch | Proverbs and idioms carry advice passed down for generations. The words are a picture of the real meaning. |
| `L.5.5-3` Use synonyms, antonyms, homographs to understand words | 5 | 🎸 One Spelling, Two Words | Homographs are spelled the same but mean different things, like bass the fish and bass the low sound. |
| `L.5.6-1` Use grade-appropriate academic words, including words for contrast and addition (however, although, moreover) | 5 | 🔀 However, Although, Moreover | And and but are fine, but richer words say more. However and although show contrast. Moreover and in addition add. |
| `RF.5.3-1` Use letter-sound patterns, syllables, and morphology to read unfamiliar multisyllable words | 5 | 🥁 Word Drums | Every long word has a beat. Set the drum to the number of syllables and play it. |
| `RF.5.4-1` Read grade-level text with purpose and understanding | 5 | 🦅 Sum It Up | Understanding a passage means you can boil it down to its main points without losing the meaning. |
| `RF.5.4-2` Read aloud with accuracy, rate, and expression | 5 | 🐇 Right Speed Reader | Racing through the words is not good reading. Change your speed to fit the text so you can still understand it. |
| `RF.5.4-3` Self-correct using context and rereading | 5 | 🎣 Catch and Correct | If a sentence comes out strange, do not shrug and move on. Go back, look again, and make it make sense. |
| `RI.5.1-1` Quote accurately when explaining and inferring | 5 | 🏜️ Quote and Explain | A quote alone is not enough. After you quote the text, explain what it shows. |
| `RI.5.10-1` Read informational texts at the high end of grades 4-5 band independently | 5 | 🧬 Two Ideas From a Dense Text | Dense texts reward slow reading. Read on your own, then name the two big ideas. |
| `RI.5.2-1` Determine two or more main ideas and explain how details support them | 5 | ✌️ Two Main Ideas | A longer article can make more than one big point. Find both, and tell them from the details. |
| `RI.5.2-2` Summarize the text | 5 | ✂️ Trim to the Main Points | A summary keeps the main ideas and drops the minor details, the numbers and the side notes. |
| `RI.5.3-1` Explain relationships or interactions between two or more individuals, events, ideas, or concepts | 5 | 🤝 Linked Lives and Events | Nonfiction is full of relationships: one person builds on another’s work, one event leads to the next. |
| `RI.5.4-1` Determine meanings of general academic and domain-specific words | 5 | 🏛️ Social Studies Words | Subject words in history and science have exact meanings. The text usually gives the meaning right beside the word. |
| `RI.5.5-1` Compare the overall structure of events, ideas, or information in two or more texts | 5 | 🏗️ Compare the Structures | Two texts on the same topic can be organized in different ways. Name how each one is built. |
| `RI.5.6-1` Analyze multiple accounts of the same event, noting similarities and differences in point of view | 5 | 📰 Two Accounts, One Event | Two people can describe the same event very differently. Notice what they agree on and where their views split. |
| `RI.5.7-1` Draw on information from multiple print or digital sources to locate answers or solve problems | 5 | 🌉 Find It in Two Sources | One source may not hold the whole answer. Pull facts from two and put them together. |
| `RI.5.8-1` Explain how an author uses reasons and evidence, identifying which support which points | 5 | ⚖️ Debate Scales | An author made two points. Put each piece of evidence on the point it supports. |
| `RI.5.9-1` Integrate information from several texts on the same topic | 5 | 🌀 Blend Three Sources | A knowledgeable writer blends several sources into one explanation rather than reporting them one at a time. |
| `RL.5.1-1` Quote accurately from the text when explaining and inferring | 5 | ❝ Quote It Exactly | A quote uses the exact words from the text, inside quotation marks. Changing a word makes it a misquote. |
| `RL.5.10-1` Read literature at the high end of grades 4-5 band independently | 5 | 📗 Grade 5 Novel Page | Read a rich passage on your own. Notice what the character wants, what stands in the way, and what the mood is. |
| `RL.5.2-1` Determine a theme from how characters respond to challenges or how a speaker reflects | 5 | 🧗 Theme From the Struggle | How a character responds to a challenge reveals the theme. Watch what they learn or how they change. |
| `RL.5.2-2` Summarize the text | 5 | 📝 Summary, Not Review | A summary reports what happened. It leaves out what you thought of it. I loved it belongs in a review. |
| `RL.5.3-1` Compare and contrast two or more characters, settings, or events using specific details | 5 | ⚖️ Side by Side Characters | Comparing means looking at two characters together: where are they alike, and where do they differ? |
| `RL.5.4-1` Determine meanings of words and phrases, including metaphors and similes | 5 | 🤖 Plain Talk | Beep the robot takes every word for real. Hand Beep what each sentence really means. |
| `RL.5.5-1` Explain how chapters, scenes, or stanzas fit together to provide structure | 5 | 🧩 Why Is This Part Here? | Every chapter, scene or stanza has a job in the whole. Some set things up, some build tension, some resolve. |
| `RL.5.6-1` Describe how a narrator's or speaker's point of view influences how events are described | 5 | 🐺 Who Tells It Changes It | The same event sounds different depending on who tells it. A narrator’s point of view colors every detail. |
| `RL.5.7-1` Analyze how visual and multimedia elements add to meaning, tone, or beauty | 5 | 🖼️ What the Images Add | In a graphic novel or film, color, size and angle add meaning. They set a tone that words alone might not. |
| `RL.5.9-1` Compare how stories in the same genre approach similar themes and topics | 5 | 🔎 Same Genre, Same Theme | Two mysteries can explore the same theme in different ways. Compare how each one handles it. |
| `W.5.1-1` Introduce the topic, state an opinion, create a logical structure | 5 | ⏰ Logical Opening | An opinion essay opens by leading the reader in, stating a clear opinion, and laying out a logical plan. |
| `W.5.1-2` Provide logically ordered reasons supported by facts | 5 | 🧱 Reason Plus Fact | A reason is stronger when a fact backs it up. Match each reason to the fact that supports it. |
| `W.5.1-3` Link with words, phrases, clauses (consequently, specifically) | 5 | 🔗 Consequently, Specifically | Linking words show how ideas relate. Consequently shows a result. Specifically zooms in on an example. |
| `W.5.1-4` Provide a related conclusion | 5 | 🔒 Close the Argument | The conclusion of an opinion piece brings the reader back to your opinion and leaves them convinced. |
| `W.5.2-1` Introduce a topic with a clear focus and group information logically | 5 | 🔭 Clear Focus | Informative writing needs a clear focus. Everything in it should serve that focus and be grouped logically. |
| `W.5.2-2` Develop with facts, definitions, details, quotations, examples | 5 | 🦈 Develop With Evidence | Strong paragraphs are built from different kinds of support: facts, quotations and examples. |
| `W.5.2-3` Link ideas within and across categories (in contrast, especially) | 5 | 🚂 Idea Railway | Linking words are signals on the track. Couple the car that follows each signal. |
| `W.5.2-4` Use precise language and domain vocabulary | 5 | 🌿 Topic Vocabulary | Experts use exact words. Swap the roundabout phrase for the term a scientist or historian would use. |
| `W.5.2-5` Provide a conclusion | 5 | 🏁 Concluding Section | An informative essay ends with a section that follows from the explanation and leaves the reader with the key point. |
| `W.5.3-1` Orient the reader and organize events naturally | 5 | 🚪 Open and Unfold | A story opening orients the reader, then events unfold in an order that feels natural. |
| `W.5.3-2` Use dialogue, description, and pacing | 5 | 🎬 Slow the Big Moment | Pacing means how fast a story moves. Rush through the dull parts and slow down for the moment that matters. |
| `W.5.3-3` Use transitions to manage sequence | 5 | ⌛ Time Passing | Transitions tell the reader how much time has passed or where the scene has moved. |
| `W.5.3-4` Use concrete words and sensory details | 5 | 🕰️ Make the Old Room Real | The room was old tells almost nothing. Dust, creaks and a musty smell let the reader stand inside it. |
| `W.5.3-5` Provide a conclusion | 5 | 🌄 Ending That Follows | The ending should feel like the natural result of everything before it, not a sudden stop. |
| `W.5.4-1` Produce clear writing suited to task, purpose, and audience | 5 | 🎂 Lab Report or Birthday Card | A lab report and a birthday card should not sound alike. Task, purpose and audience shape how you write. |
| `W.5.5-1` Strengthen writing by planning, revising, editing, rewriting, or trying a new approach | 5 | 🔄 Try a New Approach | Sometimes the best fix is to start a part over in a completely different way, not just to polish it. |
| `W.5.6-1` Use technology to produce, publish, and collaborate; type two pages in one sitting | 5 | 💻 Type and Collaborate | Technology lets writers draft long pieces, get comments from others and publish their work. |
| `W.5.7-1` Conduct short research projects using several sources | 5 | 📚 Several Sources | Good research checks several sources. Each one adds something the others leave out. |
| `W.5.8-1` Summarize or paraphrase information in notes and finished work; list sources | 5 | 🔁 Paraphrase, Do Not Copy | Paraphrasing means saying the same idea in your own words and sentence shape. Changing one word is still copying. |
| `W.5.9-1` Draw evidence from texts to support analysis, reflection, research | 5 | 🧾 Evidence for Analysis | When you analyze a text, every claim needs proof from the text. Without evidence it is only an opinion. |
| `L.6.1-1` Use subjective, objective, possessive pronoun case | 6 | 🧍 He and I, Him and Me | Pronouns change form with their job. The doer uses I, he, she, we, they. The receiver uses me, him, her, us, them. |
| `L.6.1-2` Use intensive pronouns (myself, ourselves) | 6 | 🪞 Myself, Ourselves | Words like myself and ourselves add emphasis or point back to the doer. They cannot be the doer on their own. |
| `L.6.1-3` Fix shifts in pronoun number and person | 6 | 🔁 Keep the Same Person | If a sentence starts with you, it should stay with you. Jumping to they halfway through confuses the reader. |
| `L.6.1-4` Fix vague pronouns | 6 | ❓ Who Is He? | A pronoun must point clearly to one person or thing. If the reader has to guess, the sentence needs fixing. |
| `L.6.2-1` Use commas, parentheses, dashes for nonrestrictive elements | 6 | 🚧 Fence Off the Extra | Extra information that could be lifted out of a sentence gets a comma on each side, like a pair of fences. |
| `L.6.2-2` Spell correctly | 6 | 👹 Tricky Spelling Spots | Some words trip everyone up. A spell checker will not catch them all, so learn their tricky spots. |
| `L.6.3-1` Vary sentence patterns for meaning, interest, style | 6 | 🎼 Mix Up the Sentences | Writing where every sentence has the same shape sounds like a drum with one beat. Vary the length and the beginnings. |
| `L.6.3-2` Keep style and tone consistent | 6 | 🎙️ Keep One Voice | A formal report should sound formal all the way through. One slangy sentence breaks the spell. |
| `L.6.4-1` Use context as a clue | 6 | 🧭 Clues Around the Word | When a word is new, the sentence around it often explains it. Look at the words nearby. |
| `L.6.4-2` Use Greek or Latin affixes and roots (audience, auditory) | 6 | 🌿 Root Decoder | Many English words are built from Greek and Latin roots. Learn one root and you unlock a whole family of words. |
| `L.6.4-3` Use references for meaning and part of speech | 6 | 📚 Which Entry Fits? | A dictionary lists several meanings and parts of speech for one word. The sentence tells you which entry you need. |
| `L.6.5-1` Interpret figures of speech (personification) | 6 | 🌬️ When Things Act Human | Personification gives human actions to things that are not human. The wind cannot whisper, but saying so paints a picture. |
| `L.6.5-2` Use relationships between words (cause/effect, part/whole) | 6 | 🌉 Analogy Bridge | An analogy matches two pairs of words that are related in the same way: part to whole, cause to effect, or tool to user. |
| `L.6.5-3` Tell connotations of words with similar meanings (stingy, economical) | 6 | 🎭 Same Meaning, Different Feeling | Thrifty and stingy both mean careful with money. One is a compliment. The other is an insult. |
| `L.6.6-1` Acquire and use grade-appropriate academic and domain-specific words | 6 | 🎓 School Power Words | Some words show up in every subject: analyze, evidence, summarize. Knowing them unlocks directions and questions. |
| `RI.6.1-1` Cite evidence for explicit statements and inferences | 6 | 😴 Show Me the Evidence | In an article, the author makes claims. Good readers point to the exact sentences that back them up. |
| `RI.6.10-1` Read literary nonfiction in the grades 6-8 band with support | 6 | 🗞️ Article Check | A dense article rewards a careful read. Find the idea that every paragraph serves. |
| `RI.6.2-1` Determine a central idea and how details convey it | 6 | 🎯 Central Idea and Its Helpers | The central idea is the big point of an article. The details are the facts that hold it up. |
| `RI.6.2-2` Summarize without opinions | 6 | 📰 Summary, No Opinions | A summary of an article reports its ideas. What you think of them comes later, somewhere else. |
| `RI.6.3-1` Analyze how a key individual, event, or idea is introduced, illustrated, and elaborated | 6 | 🧰 How the Author Builds It | Authors introduce and develop a person or idea with tools: an anecdote, an example, a statistic, a comparison. |
| `RI.6.4-1` Determine figurative, connotative, and technical meanings of words | 6 | 🧫 Science Meanings | A familiar word can mean something new in a science or history article. Let the subject guide you. |
| `RI.6.5-1` Analyze how a sentence, paragraph, chapter, or section contributes to the ideas | 6 | 🗂️ Paragraph Jobs | Each paragraph in an article has a job: to introduce, give an example, show a cause, or wrap things up. |
| `RI.6.6-1` Determine the author's point of view or purpose and how it is conveyed | 6 | ✍️ Why Did They Write It? | The topic is what an article is about. The purpose is why the author wrote it: to inform, to persuade or to entertain. |
| `RI.6.7-1` Integrate information from different media or formats to build understanding | 6 | 📊 Chart Plus Article | Some answers are in the words. Some are in the chart. The full picture needs both. |
| `RI.6.8-1` Trace an argument and its specific claims | 6 | 🧵 Trace the Argument | An argument is built from claims: the statements the author wants you to accept. Find them first. |
| `RI.6.8-2` Tell supported claims from unsupported ones | 6 | 🧱 Backed Up or Bare? | Some claims come with reasons and evidence. Others are just said loudly. Readers should tell them apart. |
| `RI.6.9-1` Compare one author's presentation of events with another's | 6 | 🪞 Memoir or Biography | The same life can be told by the person who lived it or by someone looking in. Each stresses different things. |
| `RL.6.1-1` Cite evidence to support analysis of what the text says explicitly | 6 | 🔦 Cite the Line | A claim about a story needs proof from the story itself. Find the exact lines that show it. |
| `RL.6.1-2` Cite evidence for inferences | 6 | 🧩 Clue Collector | An inference is a smart guess the author never states. It only counts if clues in the text back it up. |
| `RL.6.10-1` Read literature in the grades 6-8 band with support at the high end | 6 | 📖 Chapter Check | Strong readers keep track of a longer passage as they go: who, what they want, what stands in the way. |
| `RL.6.2-1` Determine a theme and how it is conveyed through details | 6 | 💎 Theme in a Sentence | A topic is one word, like courage. A theme is what the story says about it, in a whole sentence. |
| `RL.6.2-2` Write a summary without personal opinions | 6 | ✂️ Just the Facts Summary | A summary retells what happened. It leaves your own opinions out. |
| `RL.6.3-1` Describe how a plot unfolds in episodes | 6 | 🎬 Episodes in Order | A plot unfolds in episodes. Each one pushes the story toward its resolution. |
| `RL.6.3-2` Describe how characters respond or change | 6 | 🦋 How They Change | Characters rarely end a story the way they began. Track who they were, and who they become. |
| `RL.6.4-1` Determine figurative and connotative meanings | 6 | 🏚️ What the Word Suggests | Authors choose words for the feelings they carry. A house that crouches is more than a small house. |
| `RL.6.4-2` Analyze how word choice affects meaning and tone | 6 | 🌫️ Words That Set the Tone | Tone is the feeling in the writing. You can point to the exact words that create it. |
| `RL.6.5-1` Analyze how a sentence, chapter, scene, or stanza fits the structure and develops theme, setting, or plot | 6 | 🧱 What Is This Part For? | Every sentence, scene and stanza has a job in the whole. Ask what the story would lose without it. |
| `RL.6.6-1` Explain how an author develops the narrator's or speaker's point of view | 6 | 👓 Through the Narrator | A narrator does not just report. Word choices reveal how the narrator feels about people and places. |
| `RL.6.7-1` Compare reading a text to listening to or viewing an audio, video, or live version | 6 | 🎞️ Page or Screen | Reading a scene and watching it are different experiences. Each one gives you something the other cannot. |
| `RL.6.9-1` Compare texts in different forms or genres on similar themes and topics | 6 | 🪁 Poem and Story | A poem and a story can share a theme and treat it in very different ways. |
| `W.6.1-1` Introduce claims and organize reasons and evidence clearly | 6 | 📣 Stake Your Claim | An argument starts with a claim: one clear sentence that takes a side. Reasons come next. |
| `W.6.1-2` Support claims with clear reasons and relevant evidence | 6 | 🧲 Evidence That Fits | Evidence has to prove the claim you made, not some other claim. Keep what fits. Cut what drifts. |
| `W.6.1-3` Use transitions to show relationships among claims and reasons | 6 | 🔗 Link the Reasons | Transitions show how ideas connect: this causes that, this is an example, this is the other side. |
| `W.6.1-4` Provide a concluding statement | 6 | 🏁 Land the Argument | A conclusion wraps up the argument. It restates the claim in fresh words and leaves the reader convinced. |
| `W.6.2-1` Introduce a topic and organize ideas (definition, comparison, cause/effect) | 6 | 🗂️ Pick the Structure | Informative writing needs a plan. The topic tells you which structure fits: definition, comparison or cause and effect. |
| `W.6.2-2` Develop with facts, definitions, details, quotations | 6 | 🧱 Fact, Definition, Quotation | Strong informative writing is built from different materials: facts, definitions and the words of experts. |
| `W.6.2-3` Use precise language and domain vocabulary | 6 | 🎯 The Exact Word | Experts use exact terms. Swap a vague phrase for the precise word and your writing sounds like you know the subject. |
| `W.6.2-4` Provide a conclusion | 6 | 🎀 Wrap Up the Report | An informative piece should end by pulling its ideas together, not by stopping or by starting something new. |
| `W.6.3-1` Engage the reader with context and point of view | 6 | 🪝 Hook the Reader | A story opening should drop the reader into a moment, with a voice and a hint of trouble. |
| `W.6.3-2` Use dialogue, pacing, description | 6 | 🎭 Show the Scene | Writers bring events to life with three tools: dialogue, description, and pacing that slows down or speeds up. |
| `W.6.3-3` Use precise words and sensory language | 6 | ⛈️ Sharpen the Storm | It was a bad storm tells the reader almost nothing. Precise words and sensory details let them feel it. |
| `W.6.3-4` Provide a conclusion that follows from events | 6 | 🌅 An Ending That Fits | A good ending grows out of what happened in the story. It should not pop up from nowhere. |
| `W.6.4-1` Produce writing with development, organization, and style suited to task, purpose, audience | 6 | 📱 Who Is Reading? | The same message sounds different in an email to a teacher and a text to a friend. Match the style to the reader. |
| `W.6.5-1` Strengthen writing by planning, revising, editing, rewriting | 6 | 🛠️ Revise or Edit? | Revising changes the ideas: what you say and in what order. Editing fixes the surface: spelling, commas, capitals. |
| `W.6.6-1` Use technology to produce, publish, and collaborate; type three pages in one sitting | 6 | ⌨️ Tools for Writers | Technology helps you draft, share and publish. Good typing habits let your fingers keep up with your ideas. |
| `W.6.7-1` Conduct short research to answer a question, drawing on several sources and refocusing as needed | 6 | 🔍 Narrow the Question | A research question should be small enough to answer and big enough to matter. Adjust it as you learn. |
| `W.6.8-1` Gather relevant information from multiple sources and assess credibility | 6 | 🕵️ Trust This Source? | Not every website deserves your trust. Ask who wrote it, how they know, and whether they are selling something. |
| `W.6.8-2` Quote or paraphrase and give basic bibliographic information | 6 | 🧾 Your Words, Their Credit | Using a source means putting its ideas in your own words, or quoting exactly, and always saying where it came from. |
| `W.6.9-1` Draw evidence from literary or informational texts to support analysis | 6 | 📌 Proof From the Page | When you write about a text, your points need proof from the text. Your own feelings are not evidence. |
| `L.7.1-1` Explain the function of phrases and clauses | 7 | 🧩 Clause or Phrase? | A clause has a subject and a verb. An independent clause can stand alone. A dependent clause leans on another. |
| `L.7.1-2` Choose simple, compound, complex, compound-complex sentences to show relationships | 7 | 🚂 Sentence Types Sorter | Simple, compound and complex sentences link ideas in different ways. Choosing the right one shows how the ideas relate. |
| `L.7.1-3` Place phrases and clauses to avoid misplaced and dangling modifiers | 7 | 🪝 Dangling Modifier Rescue | An opening phrase must describe the very next noun. If it does not, the sentence says something silly. |
| `L.7.2-1` Use a comma to separate coordinate adjectives (a fascinating, enjoyable movie) | 7 | ✒️ Comma Between Adjectives | When adjectives describe a noun equally, a comma separates them. Test it: could you say and between them? |
| `L.7.2-2` Spell correctly | 7 | 🔤 Spelling Under Pressure | Double letters and silent letters cause most spelling slips. Know which words have them. |
| `L.7.3-1` Choose language that expresses ideas precisely and concisely, removing redundancy | 7 | ✂️ Cut the Clutter | Extra words hide your point. Say it once, in the fewest words that keep the meaning. |
| `L.7.4-1` Use context as a clue | 7 | 🕵️ Context Detective | An unknown word is rarely alone. The sentence around it usually hints at its meaning. |
| `L.7.4-2` Use Greek or Latin affixes and roots (belligerent, bellicose) | 7 | 🌳 Roots That Reveal | A Latin or Greek root is a clue hiding inside a long word. Bell means war, so a belligerent person is ready to fight. |
| `L.7.4-3` Use references | 7 | 📖 Noun or Verb Entry? | Many words are both a noun and a verb, with different meanings and even different stress. The sentence tells you which. |
| `L.7.5-1` Interpret figures of speech (literary, biblical, mythological allusions) | 7 | 🏺 Allusion Decoder | An allusion is a quick reference to a famous story or event. Knowing the story unlocks the meaning. |
| `L.7.5-2` Use relationships between words (synonym/antonym, analogy) | 7 | ⚖️ Opposites and Twins | In an analogy, the second pair must match the first. If the first pair are opposites, so are the second. |
| `L.7.5-3` Distinguish connotations (refined, respectful, polite, diplomatic) | 7 | 🪜 Shades of Meaning Ladder | Words that mean almost the same thing differ in strength and feeling. Line them up from mildest to strongest. |
| `L.7.6-1` Acquire and use grade-appropriate academic and domain-specific words | 7 | 🧠 Words for Thinking | Infer, contrast, evaluate: these words name kinds of thinking. Use them and your writing sounds sure of itself. |
| `RI.7.1-1` Cite several pieces of evidence for explicit statements and inferences | 7 | 🧱 Stack the Evidence | An author’s conclusion stands on several pieces of evidence. Find all of them, not just the first. |
| `RI.7.10-1` Read literary nonfiction in the grades 6-8 band proficiently | 7 | 🗞️ Dense Article Check | A challenging article takes a slow, careful read. Look for the points the author keeps returning to. |
| `RI.7.2-1` Determine two or more central ideas and analyze their development | 7 | ✌️ Two Big Ideas | A longer article often makes two main points, not one. Find both, and do not mistake a detail for either. |
| `RI.7.2-2` Write an objective summary | 7 | 🧽 Article Summary, Opinion Free | Summarizing an article means reporting its points fairly, whether or not you agree with them. |
| `RI.7.3-1` Analyze interactions between individuals, events, and ideas | 7 | 🔗 How One Thing Shapes Another | In nonfiction, people, events and ideas push on each other. An invention changes lives. An event changes minds. |
| `RI.7.4-1` Analyze the impact of a specific word choice on meaning and tone | 7 | 🎚️ Loaded Words | Calling a plan bold or reckless describes the same plan with opposite attitudes. One word can set the tone. |
| `RI.7.5-1` Analyze the structure an author uses, including how sections contribute to the whole | 7 | 🗃️ Section Roles | An article is organized on purpose. Each section does a job for the whole: the problem, the causes, the solutions. |
| `RI.7.6-1` Determine the author's point of view and how they distinguish it from others | 7 | 🥊 Author Versus Others | Authors often bring up views they disagree with, then answer them. Watch for signals such as some say and critics argue. |
| `RI.7.7-1` Compare a text to an audio, video, or multimedia version, analyzing each medium's portrayal | 7 | 🎧 Heard or Read? | A speech on the page and the same speech aloud hit differently. Delivery adds things print cannot. |
| `RI.7.8-1` Trace and evaluate an argument and claims; assess whether reasoning is sound and evidence relevant and sufficient | 7 | 🧪 Is the Evidence Enough? | Good arguments use evidence that is on topic and strong enough. One story or a popularity claim does not prove much. |
| `RI.7.9-1` Analyze how two authors shape their presentations of key information differently | 7 | 🔭 Same Topic, Different Angle | Two authors can write about the same topic and stress different facts. What each chooses shapes what you believe. |
| `RL.7.1-1` Cite several pieces of evidence for explicit statements and inferences | 7 | 🧾 Three Pieces of Proof | One clue is a hint. Several clues together make a case. Collect every line that supports the claim. |
| `RL.7.10-1` Read literature in the grades 6-8 band proficiently | 7 | 📘 Novel Chapter Check | Reading a full chapter means holding on to who wants what, and how each scene changes things. |
| `RL.7.2-1` Determine a theme and analyze its development over the text | 7 | 🧵 Trace the Theme | A theme is not dropped in at the end. It grows across the story, from the first scene to the last. |
| `RL.7.2-2` Write an objective summary | 7 | ⚖️ Objective Summary Check | An objective summary tells what the story says, not what you think of it. |
| `RL.7.3-1` Analyze how setting shapes characters or plot | 7 | 🏔️ Setting at Work | A setting is more than a backdrop. It can trap characters, tempt them, or force their choices. |
| `RL.7.4-1` Analyze the effect of rhymes and repetitions of sounds on a section of a story, poem, or drama | 7 | 🥁 Sound Effects in Verse | Poets choose words for their sounds. Repeated sounds can hush a line, speed it up or make it pound. |
| `RL.7.5-1` Analyze how a drama's or poem's form or structure contributes to its meaning | 7 | 📜 Form Carries Meaning | The shape of a poem or play is part of its message. Short lines, a refrain or a sudden break all mean something. |
| `RL.7.6-1` Analyze how an author develops and contrasts points of view of different characters | 7 | 🪟 Two Views, One Event | Two characters can see the same event completely differently. Authors show each view through thoughts and words. |
| `RL.7.7-1` Compare a written story to its audio, filmed, staged, or multimedia version and analyze techniques | 7 | 🎥 Lights, Camera, Meaning | Film tells a story with tools a page does not have: lighting, sound, color and camera angles. |
| `RL.7.9-1` Compare a fictional portrayal of a time, place, or character with a historical account | 7 | 🏛️ History or Invention? | Historical fiction mixes real events with made-up characters and scenes. Readers need to tell which is which. |
| `W.7.1-1` Introduce claims, acknowledge alternate or opposing claims, and organize logically | 7 | 🤝 Claim Meets Counterclaim | A strong argument does not pretend the other side is silent. It names an opposing view, then answers it. |
| `W.7.1-2` Support claims with logical reasoning and credible evidence | 7 | 🏛️ Reasons You Can Trust | Support a claim with sound reasoning and sources a reader can trust. A rumor or a wild leap weakens the whole argument. |
| `W.7.1-3` Provide a conclusion that follows from the argument | 7 | 🔨 Close the Case | A conclusion should grow out of the argument. Copying the first paragraph word for word adds nothing. |
| `W.7.2-1` Introduce a topic clearly and preview what is to follow | 7 | 🗺️ Preview What Is Coming | A good introduction names the topic and gives the reader a map of what the piece will cover. |
| `W.7.2-2` Develop with relevant facts and quotations | 7 | 🧱 Build It With Facts | An explanation grows strong when every fact and quotation is about the topic. A fun fact from elsewhere is just clutter. |
| `W.7.2-3` Use transitions to create cohesion | 7 | 🪡 Smooth the Seams | Transitions stitch ideas together so the reader never trips. Choose the one that shows how the ideas relate. |
| `W.7.2-4` Provide a conclusion | 7 | 🎗️ Tie Up the Explanation | After explaining something, leave the reader with the big picture: what it all adds up to. |
| `W.7.3-1` Engage the reader and establish point of view | 7 | 👁️ Whose Eyes? | Every story is told through someone’s eyes. An opening sets up who is telling it and drops the reader into their world. |
| `W.7.3-2` Use dialogue, pacing, description to develop | 7 | 🧰 Scene Builder Tools | To develop a scene, writers let characters talk, paint what the senses notice, and slow down or skip time. |
| `W.7.3-3` Use transitions to show shifts in time or setting | 7 | ⏭️ Jump in Time and Place | When a story skips ahead or moves somewhere new, a transition tells the reader where and when they have landed. |
| `W.7.3-4` Provide a conclusion | 7 | 🪞 Look Back at the End | The best story endings do more than stop. The narrator looks back and shows what the events meant. |
| `W.7.4-1` Produce writing suited to task, purpose, audience | 7 | 🧪 Fit the Task | A lab report and a personal story need different kinds of writing. Let the task and the reader decide the style. |
| `W.7.5-1` Strengthen writing with planning, revising, editing, focusing on purpose and audience | 7 | 🎯 Revise for the Reader | Revising means asking who will read this and what they need. A good draft for one reader may miss for another. |
| `W.7.6-1` Use technology to produce, publish, link to and cite sources | 7 | 🔗 Link and Cite | When you publish online, readers should be able to follow your facts back to where you found them. |
| `W.7.7-1` Conduct short research drawing on several sources and generating more focused questions | 7 | 🔎 Sharper Questions | Good research breeds better questions. After a first look, ask follow-ups that are narrow enough to investigate. |
| `W.7.8-1` Use search terms effectively and assess credibility and accuracy | 7 | 🧭 Search Smart | The words you type decide what you find. Specific search terms bring back useful, trustworthy results. |
| `W.7.8-2` Quote or paraphrase while avoiding plagiarism and following a citation format | 7 | 🗒️ Quote It, Cite It | Borrowed words need quotation marks. Borrowed ideas need your own wording. Both need a citation. |
| `W.7.9-1` Draw evidence from texts to support analysis | 7 | 📎 Back It With the Text | An analysis paragraph makes a claim about a text and proves it with lines from that text. |
| `L.8.1-1` Explain gerunds, participles, infinitives | 8 | 🏊 Verbal Spotter | A verbal is a verb form doing another job. A gerund acts as a noun, a participle as an adjective, and an infinitive starts with to. |
| `L.8.1-2` Form and use active and passive voice | 8 | ⚾ Active or Passive? | In active voice the subject does the action. In passive voice the subject receives it. Active is usually clearer. |
| `L.8.1-3` Form and use indicative, imperative, interrogative, conditional, subjunctive mood | 8 | 🌠 If I Were | For wishes and things that are not real, English uses were, even with I, he and she. |
| `L.8.1-4` Fix inappropriate shifts in voice and mood | 8 | 🧭 Hold the Mood | A sentence that starts as a command should finish as one. Switching voice or mood halfway feels like a swerve. |
| `L.8.2-1` Use punctuation (comma, ellipsis, dash) to show a pause or break | 8 | ⏸️ Pause and Break Marks | A comma is a short pause. A dash is a sudden break. An ellipsis is a voice trailing off. |
| `L.8.2-2` Use an ellipsis to show an omission | 8 | ✂️ Three Dots, Same Meaning | An ellipsis shows where words were cut from a quotation. A fair cut shortens it without changing what it says. |
| `L.8.2-3` Spell correctly | 8 | 🏅 Spelling Final Round | These are the words that still catch careful writers. Know their hidden letters. |
| `L.8.3-1` Use active and passive voice and conditional and subjunctive mood for effect | 8 | 🎚️ Voice for Effect | Writers choose active or passive voice on purpose. Passive can hide who did something. Active puts the doer up front. |
| `L.8.4-1` Use context as a clue | 8 | 🧷 Built-In Definitions | Writers often define a hard word right in the sentence, after or, that is, or a comma. |
| `L.8.4-2` Use Greek or Latin affixes and roots (precede, recede, secede) | 8 | 🌲 Root Families | Precede, recede and secede all share cede, which means go. One root ties the family together. |
| `L.8.4-3` Use references | 8 | 📚 Two Words in One Spelling | Some spellings hide two different words. REFuse is trash. reFUSE is to say no. A dictionary lists both. |
| `L.8.5-1` Interpret figures of speech (verbal irony, puns) | 8 | ☔ Irony and Puns | Verbal irony says the opposite of what is meant. A pun plays on two meanings of a word. Both ask you to read twice. |
| `L.8.5-2` Use relationships between words | 8 | 🎼 Maker and Made | An analogy is solved by naming the link: maker and thing made, tool and job, part and whole. |
| `L.8.5-3` Distinguish connotations (bullheaded, willful, firm, persistent, resolute) | 8 | 📶 Negative to Positive Scale | Bullheaded, firm and resolute all describe someone who will not budge. They run from insult to praise. |
| `L.8.6-1` Acquire and use grade-appropriate academic and domain-specific words | 8 | 🏦 Academic Word Bank | Words like evaluate and perspective turn up in every subject. Using them precisely shows clear thinking. |
| `RI.8.1-1` Cite the evidence that most strongly supports analysis | 8 | 🥇 Best Evidence Award | Not all evidence is equal. Measured results beat a single story, and a direct fact beats a loose connection. |
| `RI.8.10-1` Read literary nonfiction at the high end of grades 6-8 band independently | 8 | 🧐 Essay Check | A demanding essay makes its point across several sentences. Follow the reasoning to the idea it is built to deliver. |
| `RI.8.2-1` Determine a central idea and analyze its development, including relationships to supporting ideas | 8 | 🕷️ Idea Web | A central idea is held up by supporting ideas, and those are held up by details. See how the levels connect. |
| `RI.8.2-2` Write an objective summary | 8 | 📋 Fair Summary | To summarize an argument fairly, report what the author says, even if you disagree. |
| `RI.8.3-1` Analyze how a text makes connections and distinctions among individuals, ideas, or events (comparisons, analogies, categories) | 8 | 🪢 How Ideas Get Linked | Authors connect ideas by comparing them, by drawing an analogy to something familiar, or by sorting them into categories. |
| `RI.8.4-1` Analyze the impact of word choices, including analogies or allusions, on meaning and tone | 8 | 🌡️ Tone Toward the Subject | An author’s feelings about a subject leak through word choice. The same inventor can be a pioneer or a tinkerer. |
| `RI.8.5-1` Analyze the structure of a specific paragraph, including the role of sentences in developing a key concept | 8 | 🧩 Sentence Roles in a Paragraph | Inside a strong paragraph, each sentence has a role: stating the point, giving evidence, explaining it, wrapping up. |
| `RI.8.6-1` Determine the author's point of view and how they acknowledge and respond to conflicting evidence | 8 | ↩️ Admit and Answer | Careful authors admit evidence against their view, then explain why their position still holds. |
| `RI.8.7-1` Evaluate the advantages and disadvantages of different mediums for presenting a topic | 8 | 📺 Pick the Medium | Print, video and audio each do some jobs well and others badly. Choose by what the topic needs. |
| `RI.8.8-1` Evaluate whether reasoning is sound and evidence relevant and sufficient; recognize irrelevant evidence | 8 | 🚫 Spot the Irrelevant | Some “evidence” has nothing to do with the claim. It may be true and still prove nothing. |
| `RI.8.9-1` Analyze two texts with conflicting information on the same topic and identify where they disagree | 8 | ⚡ Fact Clash or View Clash? | When two texts disagree, ask how. They may report different facts, or read the same facts differently. |
| `RL.8.1-1` Cite the evidence that most strongly supports analysis | 8 | 🏆 Strongest Line Wins | Several lines may relate to a claim. One of them proves it best. Choose the line that leaves the least doubt. |
| `RL.8.10-1` Read literature at the high end of grades 6-8 band independently | 8 | 📗 Read It Solo | Independent readers track a demanding passage on their own: the situation, the turn, the outcome. |
| `RL.8.2-1` Analyze theme development, including its relationship to characters, setting, plot | 8 | 🕸️ Theme Through Every Element | A theme is carried by everything in a story: who the characters are, where they are, and what happens to them. |
| `RL.8.2-2` Write an objective summary | 8 | 🧊 Neutral Retelling | An objective summary is cool and even. It reports the story without cheering or booing. |
| `RL.8.3-1` Analyze how lines of dialogue or incidents propel action, reveal character, or provoke a decision | 8 | 💬 What That Line Does | A single line of dialogue or one small incident can do real work: push the plot, reveal who someone is, or force a choice. |
| `RL.8.4-1` Analyze the impact of word choices on meaning and tone, including analogies and allusions | 8 | 🗝️ Analogy and Allusion Effects | Authors compare things or point to famous stories to add meaning quickly. Ask what the comparison brings with it. |
| `RL.8.5-1` Compare the structure of two or more texts and analyze how structure contributes to meaning and style | 8 | 🏗️ Structure Showdown | Two stories can cover similar ground with different structures. A diary feels close and immediate. A flashback creates mystery. |
| `RL.8.6-1` Analyze how differences in point of view of characters and audience create suspense or humor | 8 | 🙈 Reader Knows Best | Sometimes the reader knows something a character does not. That creates suspense or humor, and it is called dramatic irony. |
| `RL.8.7-1` Analyze how a filmed or live production stays faithful to or departs from the text | 8 | 🎬 Faithful or Changed? | A film version keeps some things and changes others. Each change is a choice the director made for a reason. |
| `RL.8.9-1` Analyze how a modern work draws on themes, events, or character types from myths and traditional stories | 8 | 🏺 Old Stories in New Clothes | Modern stories often rebuild very old ones: the hero’s quest, the trickster, the rise from rags, the one who flew too high. |
| `W.8.1-1` Introduce claims, acknowledge and distinguish them from alternate claims | 8 | 📐 Draw the Line Between Claims | A strong introduction states your claim and shows exactly how it differs from the claim on the other side. |
| `W.8.1-2` Support claims with logical reasoning and credible evidence | 8 | 🧱 Sound or Shaky Reasoning | Evidence only helps if the reasoning from it holds up. Watch for leaps, attacks on people and claims that everyone does it. |
| `W.8.1-3` Use transitions to clarify relationships among claims, counterclaims, reasons, evidence | 8 | 🔀 Argument Connectors | Transitions show the reader whether you are giving a reason, offering proof, or turning to answer the other side. |
| `W.8.1-4` Provide a conclusion | 8 | 🎤 Final Word on the Argument | The last paragraph is your final chance to convince. It should gather the argument, not wander off or fizzle. |
| `W.8.2-1` Introduce a topic and organize ideas into broader categories | 8 | 🗄️ File It Under | Before writing, sort your notes into bigger categories. Each category becomes a section of the piece. |
| `W.8.2-2` Develop with well-chosen facts, definitions, details, quotations | 8 | 💎 Choose the Best Support | Well-chosen support is specific and on topic. A vague or loosely related fact weakens the explanation. |
| `W.8.2-3` Establish and keep a formal style | 8 | 🎩 Make It Formal | Informative writing uses a formal style: precise words, no slang, no chatty asides. |
| `W.8.2-4` Provide a conclusion | 8 | 🔚 Closing the Explanation | An explanation should end by showing the reader what the information adds up to. |
| `W.8.3-1` Engage and orient the reader with context and point of view | 8 | 🎭 Set the Stage | The opening of a story should tell the reader where they are and through whose eyes they are looking, without a lecture. |
| `W.8.3-2` Use dialogue, pacing, description, reflection | 8 | 🧰 Four Narrative Tools | Dialogue, pacing and description build a scene. Reflection adds the narrator’s thoughts about what it meant. |
| `W.8.3-3` Use transitions to show shifts in time or setting and relationships among experiences | 8 | 🧷 Connect the Experiences | Stories jump between times and places. A transition shows the jump and how the two moments connect. |
| `W.8.3-4` Provide a conclusion that reflects on the experiences | 8 | 🌄 What It Meant | A reflective ending steps back from the events to say what they meant to the person who lived them. |
| `W.8.4-1` Produce writing suited to task, purpose, audience | 8 | ✉️ Formal or Casual Call | A cover letter and a group chat have different readers and different goals. Clear writing fits both. |
| `W.8.5-1` Strengthen writing with planning, revising, editing, rewriting | 8 | 🔨 Rewrite, Not Just Polish | Sometimes a draft needs a new approach, not a tidy-up. Rewriting changes the plan. Polishing fixes the surface. |
| `W.8.6-1` Use technology to produce, publish, and present relationships between information and ideas | 8 | 📊 Show the Relationship | Digital tools can show how ideas connect. Pick the visual that matches the relationship you want readers to see. |
| `W.8.7-1` Conduct short research projects using several sources and generating related focused questions | 8 | 🧭 Follow-Up Questions That Fit | Research raises new questions. The useful ones stay tied to the main question and can actually be looked up. |
| `W.8.8-1` Use advanced searches; assess credibility; quote or paraphrase avoiding plagiarism with citations | 8 | 🔬 Advanced Search Lab | Search tools have tricks: exact phrases, excluded words, trusted kinds of sites. Then you still have to judge and cite what you find. |
| `W.8.9-1` Draw evidence from texts to support analysis, reflection, research | 8 | 🧱 Claim, Evidence, Explain | An analysis paragraph has three parts: a claim, evidence from the text, and an explanation of how the evidence proves the claim. |
| `L.9-10.1-1` Use parallel structure | 9-10 | 🛤️ Keep It Parallel | Items in a list should wear the same grammatical uniform: all -ing words, all to-verbs, or all nouns. |
| `L.9-10.1-2` Use various phrases and clauses to add meaning and variety | 9-10 | 🧰 Phrases and Clauses Toolkit | Short, same-shaped sentences get dull. Phrases and clauses let you add detail and vary the rhythm. |
| `L.9-10.2-1` Use a semicolon to link closely related independent clauses | 9-10 | 🔧 Semicolon Fix | Two complete sentences cannot be held together by a comma alone. A semicolon is strong enough. |
| `L.9-10.2-2` Use a colon to introduce a list or quotation | 9-10 | 🚦 Colon Ahead | A colon says: here it comes. It follows a complete sentence and introduces a list, an explanation or a quotation. |
| `L.9-10.2-3` Spell correctly | 9-10 | 🐝 Tough Spellings | Some words trip nearly everyone: doubled letters, silent letters, sneaky vowels. Learn the hard spot in each. |
| `L.9-10.3-1` Write and edit to a style manual (MLA, APA) | 9-10 | 📘 Follow the Style Guide | Style manuals such as MLA and APA set shared rules for citing sources, so any reader can find what you used. |
| `L.9-10.4-1` Use context as a clue | 9-10 | 🔍 The Sentence Explains It | An unfamiliar word rarely travels alone. The sentence around it usually hands you its meaning. |
| `L.9-10.4-2` Use patterns of word changes (analyze, analysis, analytical) | 9-10 | 🧬 One Word, Many Forms | Words come in families. The ending changes with the job: analyze does, analysis names, analytical describes. |
| `L.9-10.4-3` Use references for meaning, part of speech, etymology | 9-10 | 📖 Read the Whole Entry | A dictionary entry holds more than a definition. It gives the part of speech and where the word came from. |
| `L.9-10.5-1` Interpret figures of speech (euphemism, oxymoron) | 9-10 | 🎭 Soft Words and Clashing Words | A euphemism swaps a harsh idea for a gentle phrase. An oxymoron joins two words that seem to contradict each other. |
| `L.9-10.5-2` Analyze nuances of words with similar denotations | 9-10 | 🌡️ Curious or Nosy | Curious and nosy describe the same habit. One is a compliment. The other is a complaint. |
| `L.9-10.6-1` Acquire and use general academic and domain-specific words | 9-10 | 🎓 Academic Words at Work | Certain words show up in every subject: synthesize, implication, evaluate. Knowing them unlocks textbooks and test questions. |
| `RI.9-10.1-1` Cite strong and thorough evidence | 9-10 | 🏋️ Evidence That Holds Weight | Not all support is equal. Specific facts, numbers and named sources carry an argument. Vague feelings do not. |
| `RI.9-10.10-1` Read literary nonfiction in the grades 9-10 band proficiently | 9-10 | 🔁 Read the Essay Twice | Literary nonfiction makes its point through images and reflection. Read once for what happens and once for what it means. |
| `RI.9-10.2-1` Determine a central idea and analyze its development and refinement by details | 9-10 | 🔪 How an Idea Gets Sharper | A central idea is introduced, then narrowed and strengthened by the details that follow. Watch it tighten. |
| `RI.9-10.2-2` Write an objective summary | 9-10 | 📰 Summary Without Spin | Summarizing an article means reporting its ideas fairly, even if you disagree. Your reaction comes later. |
| `RI.9-10.3-1` Analyze how an author unfolds a series of ideas or events, their order, and the connections drawn | 9-10 | 🧱 Why This Order? | Writers arrange their points on purpose: a story to hook you, data to convince you, a solution to send you off. |
| `RI.9-10.4-1` Analyze the cumulative impact of word choices on meaning and tone (language of a court opinion vs a newspaper) | 9-10 | ⚖️ Court Voice, News Voice | A court opinion and a news story can report the same ruling in very different language. The words fit the job. |
| `RI.9-10.5-1` Analyze how an author's ideas or claims are developed by particular sentences, paragraphs, or sections | 9-10 | 🧩 What Is This Paragraph For? | Each paragraph in an argument has a job: state the claim, give an example, answer an objection, or drive it home. |
| `RI.9-10.6-1` Determine an author's point of view or purpose and analyze how rhetoric advances it | 9-10 | 🎤 Purpose and Its Tools | Writers who want to move you reach for rhetoric: questions that need no answer, repeated phrases, appeals to what you value. |
| `RI.9-10.7-1` Analyze various accounts of a subject told in different mediums and what each emphasizes | 9-10 | 🎞️ Page, Screen, Speaker | A life told in a print biography and the same life in a documentary are not the same story. Each medium spotlights different details. |
| `RI.9-10.8-1` Evaluate argument and claims, reasoning validity, evidence relevance; identify false statements and fallacies | 9-10 | 🕳️ Name That Fallacy | A fallacy is reasoning that sounds persuasive but does not hold. Learn their names and they lose their power. |
| `RI.9-10.9-1` Analyze seminal US documents of historical and literary significance and their themes | 9-10 | 📜 Founding Words, Lasting Themes | A few documents shaped how the United States talks about itself. Each one argues for an idea that later writers return to. |
| `RL.9-10.1-1` Cite strong and thorough evidence for explicit and inferred meaning | 9-10 | 🧾 Two Quotes and a Because | A strong reading needs more than one quote dropped on the page. Choose the lines that prove the claim, then say how they prove it. |
| `RL.9-10.10-1` Read literature in the grades 9-10 band proficiently | 9-10 | 🧗 Stay With a Hard Passage | Complex writing rewards patience. Slow down, break long sentences into parts, and track who does what. |
| `RL.9-10.2-1` Analyze how a theme emerges and is shaped by specific details | 9-10 | 🌱 Watch the Theme Grow | A theme does not arrive all at once. It is planted early, tested in the middle, and sharpened by the ending. |
| `RL.9-10.2-2` Write an objective summary | 9-10 | 🧊 Just What Happened | An objective summary gives the main events and the central idea. It leaves out your verdicts and the tiny details. |
| `RL.9-10.3-1` Analyze how complex characters develop, interact, and advance plot or theme | 9-10 | 🪢 Pulled Two Ways | Complex characters want two things that cannot both happen. That inner tug is what moves the plot. |
| `RL.9-10.4-1` Analyze the cumulative impact of word choices on meaning and tone (formal vs informal, sense of time and place) | 9-10 | 🎚️ Words That Pile Up | Tone is built one word at a time. A single cold word is a detail. Five of them in a row are a mood. |
| `RL.9-10.5-1` Analyze how choices about structure, order, and time (pacing, flashbacks) create mystery, tension, surprise | 9-10 | ⏳ Why Tell It in That Order? | Authors choose where to start, when to look back, and how fast to move. Each choice does something to the reader. |
| `RL.9-10.6-1` Analyze a point of view or cultural experience reflected in literature from outside the US | 9-10 | 🌏 Read From the Inside | Literature from another part of the world carries its own customs and values. Read it on its own terms before measuring it against yours. |
| `RL.9-10.7-1` Analyze the representation of a subject in two different artistic mediums | 9-10 | 🖼️ Poem and Painting | A poem and a painting can share a subject and still tell you different things. Each medium has to leave something out. |
| `RL.9-10.9-1` Analyze how an author draws on and transforms source material (Shakespeare and Ovid) | 9-10 | 🪽 Old Story, New Clothes | Writers borrow old stories and remake them. The interesting part is what they keep and what they change. |
| `W.9-10.1-1` Introduce precise claims, distinguish from counterclaims, create organization | 9-10 | 🎯 Sharpen the Claim | A precise claim says exactly what should happen and why. It also stands apart from the view it argues against. |
| `W.9-10.1-2` Develop claims and counterclaims fairly with evidence, noting strengths and limits | 9-10 | ⚖️ Give the Other Side Its Due | A strong argument treats the opposing view fairly. It admits what is true in it, then answers with evidence. |
| `W.9-10.1-3` Use transitions to link sections and clarify relationships | 9-10 | 🔗 Link the Logic | Transitions are road signs. They tell the reader that you are adding, turning, or arriving at a result. |
| `W.9-10.1-4` Establish a formal style and objective tone | 9-10 | 🧊 Cool the Tone | An argument persuades with evidence, not with heat. Formal, objective wording keeps readers listening. |
| `W.9-10.1-5` Provide a conclusion that supports the argument | 9-10 | 🛬 An Ending That Earns It | A conclusion should follow from the evidence and leave the reader with the point. Copying the first paragraph is not landing. |
| `W.9-10.2-1` Introduce a topic and organize complex ideas | 9-10 | 🏗️ Build the Introduction | An introduction to an explanation leads the reader in: something to catch interest, the background, the main idea, then the plan. |
| `W.9-10.2-2` Develop with well-chosen, relevant facts and examples | 9-10 | 🧲 Choose Facts That Fit | An explanation is only as good as its details. Pick facts that are specific, on topic, and enough to make the idea clear. |
| `W.9-10.2-3` Use precise language and domain vocabulary | 9-10 | 🔬 Name It Exactly | Stuff, thing and got are placeholders. In an explanation, the exact term does the explaining for you. |
| `W.9-10.2-4` Provide a conclusion that articulates significance | 9-10 | 💡 So What? | The end of an explanation should answer one last question: why does this matter? |
| `W.9-10.3-1` Engage the reader with a problem, situation, or observation | 9-10 | 🪝 Open With a Hook | A story should start in the middle of something: a problem, a strange situation, a sharp observation. |
| `W.9-10.3-2` Use narrative techniques (dialogue, pacing, description, reflection, multiple plot lines) | 9-10 | 🎬 Show It Happening | Summary says a thing happened. Narrative technique lets the reader live through it: voices, speed, detail, thought. |
| `W.9-10.3-3` Sequence events to build a coherent whole | 9-10 | 🧵 One Thing Leads to Another | In a well-built story each event grows from the one before it, so the whole thing holds together. |
| `W.9-10.3-4` Provide a conclusion that reflects on the narrative | 9-10 | 🪞 End by Looking Back | A strong narrative ending does more than stop. It looks back and shows what the experience came to mean. |
| `W.9-10.4-1` Produce writing suited to task, purpose, audience | 9-10 | 🧥 Fit the Writing to the Job | A college essay and a lab report are both good writing, in completely different clothes. The task and reader decide the style. |
| `W.9-10.5-1` Develop writing through planning, revising, editing, rewriting, focused on purpose and audience | 9-10 | 🛠️ Revise Before You Polish | Fixing commas is the last step. Real revision asks bigger questions first: does this serve the purpose and the reader? |
| `W.9-10.6-1` Use technology to produce, publish, and update individual or shared writing | 9-10 | 💻 Draft, Share, Update | Shared documents let writing keep improving. Feedback comes in, the draft gets updated, and readers always see the latest version. |
| `W.9-10.7-1` Conduct research to answer a question or solve a problem, synthesizing multiple sources | 9-10 | 🧶 Weave the Sources | Research means more than quoting one website. Synthesis puts several sources together to say something none says alone. |
| `W.9-10.8-1` Use advanced searches; assess usefulness; integrate information to maintain flow and avoid plagiarism; cite properly | 9-10 | 🏷️ Credit Where It Is Due | Using someone’s words or ideas is fine when you show whose they are. Without credit, it is plagiarism. |
| `W.9-10.9-1` Draw evidence from texts to support analysis, reflection, research | 9-10 | 🧱 Claim, Evidence, Reasoning | An analysis paragraph stands on three legs: what you think, what in the text shows it, and why that proves it. |
| `L.11-12.1-1` Know usage is a matter of convention that changes over time | 11-12 | 🕰️ Usage Changes | English usage is a set of shared habits, not laws of nature. Habits shift, and what one century scolds the next accepts. |
| `L.11-12.1-2` Resolve contested usage with references (Merriam-Webster's, Garner's) | 11-12 | 📚 Look It Up, Settle It | When writers disagree about usage, they do not guess. They check a usage guide or dictionary and follow its reasoning. |
| `L.11-12.2-1` Observe hyphenation conventions | 11-12 | ➖ Hyphen or No Hyphen | Two words that act as one describer before a noun are joined by a hyphen. After the noun, they usually stand apart. |
| `L.11-12.2-2` Spell correctly | 11-12 | 🏅 Champion Spellings | The hardest spellings hide silent letters and unexpected doubles. Find the trap in each word. |
| `L.11-12.3-1` Vary syntax for effect, consulting references for guidance | 11-12 | 🥁 Sentence Rhythm | Sentences of one length drone. A short one after several long ones hits like a drum. Vary the pattern on purpose. |
| `L.11-12.4-1` Use context as a clue | 11-12 | 🔦 Meaning From the Sentence | Advanced texts are full of words you may not know. The sentence usually explains them, if you look at what surrounds them. |
| `L.11-12.4-2` Use patterns of word changes (conceive, conception, conceivable) | 11-12 | 🧬 Word Families at Work | Know one member of a word family and you can work out the rest. The suffix tells you its job in the sentence. |
| `L.11-12.4-3` Use references for meaning, part of speech, etymology, usage | 11-12 | 🗂️ Read the Usage Note | Good dictionaries add usage notes that explain how a word is properly used. They settle arguments a definition cannot. |
| `L.11-12.5-1` Interpret figures of speech (hyperbole, paradox) | 11-12 | 🎪 Exaggeration and Contradiction | Hyperbole stretches the truth for effect. A paradox seems to contradict itself yet points at something true. |
| `L.11-12.5-2` Analyze nuances of words with similar denotations | 11-12 | 🪙 Frugal or Miserly | Synonyms are never quite equal. Frugal earns a nod. Miserly earns a frown. The dictionary meaning is the same. |
| `L.11-12.6-1` Acquire and use general academic and domain-specific words | 11-12 | 🎓 College-Ready Vocabulary | A handful of academic words carry most scholarly writing. Use them precisely and your own writing gains authority. |
| `RI.11-12.1-1` Cite strong and thorough evidence, including where the text is uncertain | 11-12 | 📏 How Sure Is the Text? | Careful nonfiction signals its own limits with words like may, suggests and preliminary. Do not claim more than the text does. |
| `RI.11-12.10-1` Read literary nonfiction in the grades 11-CCR band proficiently | 11-12 | 🧗 Follow a Demanding Essay | Advanced essays rarely state one neat point. They qualify, concede and turn. Track the turns to find what the writer finally holds. |
| `RI.11-12.2-1` Determine two or more central ideas and analyze how they interact | 11-12 | 🧬 Two Ideas, One Argument | Complex texts develop more than one central idea. The second idea often complicates or limits the first. |
| `RI.11-12.2-2` Write an objective summary | 11-12 | 📋 Fair Summary of a Hard Text | Summarizing a complex argument means keeping every main idea in proportion and leaving your own position at the door. |
| `RI.11-12.3-1` Analyze a complex set of ideas or sequence of events and how they interact and develop | 11-12 | 🕸️ How One Thing Led to Another | In complex texts, events and ideas act on each other. Trace the chain and you understand the argument. |
| `RI.11-12.4-1` Analyze how an author uses and refines the meaning of a key term over a text (faction in Federalist No. 10) | 11-12 | 🧭 A Word That Shifts | Careful writers define a key term, then sharpen it as the argument moves. The word at the end is not quite the word at the start. |
| `RI.11-12.5-1` Evaluate the effectiveness of the structure an author uses in an argument or exposition | 11-12 | 🏛️ Does the Structure Work? | It is not enough to describe how an argument is built. Judge it: does the structure make the points clear and convincing? |
| `RI.11-12.6-1` Determine an author's point of view or purpose in a text where rhetoric is effective, analyzing style and content | 11-12 | 🎻 Style Plus Substance | The most persuasive texts work twice: through what they say, and through how they say it. Analyze both. |
| `RI.11-12.7-1` Integrate and evaluate multiple sources in different media to address a question | 11-12 | 🧩 Many Sources, One Answer | A hard question needs more than one kind of source. Numbers, voices and images each show part of the picture. |
| `RI.11-12.8-1` Evaluate reasoning in seminal US texts, including constitutional principles and legal reasoning | 11-12 | ⚖️ Weigh the Reasoning | Founding texts and court opinions argue from principles. Reading them well means testing whether the reasoning holds. |
| `RI.11-12.9-1` Analyze 17th-, 18th-, and 19th-century foundational US documents for themes, purposes, rhetorical features | 11-12 | 📜 How the Declaration Persuades | The founding documents were written to convince. Their structure and phrasing are as deliberate as their ideas. |
| `RL.11-12.1-1` Cite strong and thorough evidence, including where the text leaves matters uncertain | 11-12 | 🌫️ What the Text Leaves Open | Strong readers cite what a text proves and also admit what it never settles. Ambiguity is part of the meaning. |
| `RL.11-12.10-1` Read literature in the grades 11-CCR band proficiently | 11-12 | 🧶 Untangle the Long Sentence | Older and more complex prose packs a paragraph into one sentence. Find its spine, then hang the rest on it. |
| `RL.11-12.2-1` Determine two or more themes and analyze how they interact and build on one another | 11-12 | 🎭 Two Themes in Conversation | Rich works carry more than one theme. The themes push against each other, and that friction is where the meaning lives. |
| `RL.11-12.2-2` Write an objective summary | 11-12 | 🧾 Plot Without Verdicts | Even with a novel you love or hate, the summary stays neutral. Analysis and judgment come afterward. |
| `RL.11-12.3-1` Analyze the impact of an author's choices about developing and relating elements of a story or drama | 11-12 | ♟️ Choices Have Consequences | Where a story is set, the order events arrive in, how a character first appears: each is a decision with an effect. |
| `RL.11-12.4-1` Analyze the impact of specific word choices on meaning and tone, including words with multiple meanings | 11-12 | 🗝️ A Word Doing Double Duty | Writers choose words that mean two things at once. Catch both meanings and the line opens up. |
| `RL.11-12.5-1` Analyze how choices about structure (where to begin or end, comedic or tragic resolution) contribute to meaning and aesthetic impact | 11-12 | 🎬 Where to Begin, How to End | The first scene and the last scene frame everything between. A wedding ending and a funeral ending make different meanings. |
| `RL.11-12.6-1` Analyze a case where grasping point of view requires distinguishing what is stated from what is meant | 11-12 | 🙃 Said One Thing, Meant Another | Satire and irony say the opposite of what they mean. Read them literally and you miss the whole point. |
| `RL.11-12.7-1` Analyze multiple interpretations of a story, drama, or poem, evaluating how each interprets the source | 11-12 | 🎟️ Same Scene, Two Stagings | Every production of a play is an interpretation. The script is the same. The meaning the audience takes home is not. |
| `RL.11-12.9-1` Show knowledge of 18th-, 19th-, and early 20th-century foundational American works and how they treat similar themes | 11-12 | 🗽 American Voices, Shared Themes | Foundational American writers kept returning to the same questions: the self, freedom, nature. Each answered in a different key. |
| `W.11-12.1-1` Introduce precise, knowledgeable claims and establish their significance | 11-12 | 🎯 A Claim Worth Arguing | An advanced argument opens with a claim that is exact and informed, and shows at once why anyone should care. |
| `W.11-12.1-2` Develop claims and counterclaims thoroughly, anticipating audience knowledge and biases | 11-12 | 👥 Know Your Audience | A thorough argument anticipates its readers: what they already know, what worries them, what they value. |
| `W.11-12.1-3` Use words, phrases, clauses, and varied syntax to link sections | 11-12 | 🪢 Vary and Connect | Linking words are one tool. Sentence shape is another: a clause that leans on the next idea carries the reader forward. |
| `W.11-12.1-4` Provide a conclusion that supports the argument | 11-12 | 🏁 The Last Word of an Argument | The conclusion is the final chance to make the argument stick. It should grow out of the evidence, not circle back to the opening line. |
| `W.11-12.2-1` Introduce a topic and organize complex ideas so each builds on the last | 11-12 | 🧱 Each Idea Builds on the Last | In a strong explanation the order is not arbitrary. Each idea is a step the next one stands on. |
| `W.11-12.2-2` Develop with the most significant and relevant facts | 11-12 | ⚗️ Only the Facts That Matter Most | Research leaves you with more facts than you can use. Choosing the most significant ones is the real skill. |
| `W.11-12.2-3` Use precise language, domain vocabulary, metaphor, simile, analogy | 11-12 | 🌉 Explain It With an Analogy | When an idea is hard, compare it to something the reader already knows. A good analogy does the heavy lifting. |
| `W.11-12.2-4` Provide a conclusion that articulates implications | 11-12 | 🔭 What Follows From This | An advanced conclusion looks past the topic to its implications: what changes, now that the reader understands? |
| `W.11-12.3-1` Engage the reader with a problem and establish point of view | 11-12 | 👁️ Whose Eyes, What Problem | A narrative opening has two jobs: drop the reader into a problem, and settle whose eyes we are looking through. |
| `W.11-12.3-2` Use techniques like dialogue, pacing, reflection, multiple plot lines | 11-12 | 🧵 Braid the Story | Advanced narratives weave techniques together: talk, speed, thought, and more than one storyline running at once. |
| `W.11-12.3-3` Sequence events to build toward a particular tone and outcome | 11-12 | 📈 Build Toward a Feeling | Order creates mood. Arrange events so each one tightens the feeling you want: mystery, suspense, growth or relief. |
| `W.11-12.3-4` Provide a conclusion that reflects on the narrative | 11-12 | 🌅 Close With Meaning | The last lines of a narrative should look back over what was lived through and let its meaning settle. |
| `W.11-12.4-1` Produce writing suited to task, purpose, audience | 11-12 | 🎙️ Right Voice for the Reader | A scholarship committee and a lab instructor want different things from you. Skilled writers switch voice to fit. |
| `W.11-12.5-1` Strengthen writing through planning, revising, editing, rewriting | 11-12 | 🧰 Fix the Biggest Thing First | Strong writers revise in order of importance: purpose and argument first, structure next, sentences last. |
| `W.11-12.6-1` Use technology to produce, publish, and update writing in response to feedback | 11-12 | 🔄 Living Document | Published does not mean finished. Online writing can keep improving as feedback and new information arrive. |
| `W.11-12.7-1` Conduct sustained research to answer a question or solve a problem, synthesizing multiple sources | 11-12 | ⛏️ Narrow It, Then Dig | Sustained research starts with a question you can actually answer. Too broad and you drown. Too narrow and there is nothing to find. |
| `W.11-12.8-1` Assess strengths and limits of sources for the task; integrate information selectively; avoid plagiarism; cite properly | 11-12 | 🧪 Know Your Sources’ Limits | Every source is good for some things and weak for others. Use each for its strength, and never lean on only one. |
| `W.11-12.9-1` Draw evidence from literary or informational texts to support analysis | 11-12 | 🧾 Prove Your Reading | Analysis is a claim about a text that the text itself can back up. Without evidence and reasoning it is only an impression. |

## Skills still waiting

- **Math, grade K** (0): 
- **Math, grade 1** (0): 
- **Math, grade 2** (0): 
- **Math, grade 3** (0): 
- **Math, grade 4** (0): 
- **Math, grade 5** (0): 
- **Math, grade 6** (0): 
- **Math, grade 7** (0): 
- **Math, grade 8** (0): 
- **Math, grade Algebra 1** (0): 
- **Math, grade Geometry** (0): 
- **Math, grade Algebra 2** (0): 
- **Math, grade Precalculus / advanced (+)** (0): 
- **Reading/ELA, grade K** (0): 
- **Reading/ELA, grade 1** (0): 
- **Reading/ELA, grade 2** (0): 
- **Reading/ELA, grade 3** (0): 
- **Reading/ELA, grade 4** (0): 
- **Reading/ELA, grade 5** (0): 
- **Reading/ELA, grade 6** (0): 
- **Reading/ELA, grade 7** (0): 
- **Reading/ELA, grade 8** (0): 
- **Reading/ELA, grade 9-10** (0): 
- **Reading/ELA, grade 11-12** (0): 
