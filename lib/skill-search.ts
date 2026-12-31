// Finding a skill in a parent's own words. The skill list is written the way schools write ("Subtract within 1,000 with
// regrouping"), and parents say "borrowing". EVERYDAY connects the two. Everything else is matched word by word against
// the skill's name, its area, what it means and its Common Core code.
import type { LearningSkill } from "./learning-types";

type Say = { say: string[]; find: RegExp; area?: string };
const OPS = "Operations and algebra";
const PLACE = "Place value";
const FRACTIONS = "Fractions";
const MEASURE = "Measurement and data";
const SHAPES = "Geometry";

// Longer phrases win over shorter ones, so "long division" is not read as "long" and "division".
const EVERYDAY: Say[] = [
  // ---- numbers and the four operations
  { say: ["times tables", "times table", "multiplication tables", "multiplication table", "multiplication facts", "times facts", "timestables"], find: /multipl[^.]*(fact|within 100\b|from memory|fluent|table)|(fact|fluent|memory)[^.]*multipl|times table/, area: OPS },
  { say: ["math facts", "addition facts", "subtraction facts", "facts"], find: /\bfacts?\b|fluently|from memory|within (5|10|20)\b/, area: OPS },
  { say: ["borrowing", "borrow", "regrouping", "regroup"], find: /regroup|borrow|decompos[^.]*(ten|hundred)|subtract[^.]*(within (100|1,?000)|standard algorithm|multi-digit)/, area: PLACE },
  { say: ["carrying", "carry the one", "carry", "carry over"], find: /regroup|carry|compos[^.]*(ten|hundred)|\badd[^.]*(within (100|1,?000)|standard algorithm|multi-digit)/, area: PLACE },
  { say: ["long division", "dividing big numbers", "remainders", "remainder"], find: /remainder|quotient|divi[^.]*(standard algorithm|multi-digit|(one|two|1|2)-digit|four-digit|4-digit)|long division/, area: PLACE },
  { say: ["long multiplication", "multiplying big numbers", "double digit multiplication", "two digit multiplication"], find: /multipl[^.]*(standard algorithm|multi-digit|(two|2|four|4)-digit)/, area: PLACE },
  { say: ["column addition", "stacking numbers", "adding big numbers"], find: /\badd[^.]*(within (100|1,?000)|standard algorithm|multi-digit)/, area: PLACE },
  { say: ["multiplication", "multiply", "multiplying", "times"], find: /multipl|\btimes\b(?! of)|equal groups/, area: OPS },
  { say: ["division", "divide", "dividing", "sharing"], find: /\bdivi[ds]|quotient|equal shares|share equally/, area: OPS },
  { say: ["addition", "add", "adding", "plus", "sums"], find: /\badd(s|ing|ition|end)?\b|\bsums?\b/, area: OPS },
  { say: ["subtraction", "subtract", "subtracting", "minus", "take away", "taking away"], find: /subtract|tak(e|ing) away|\bminus\b/, area: OPS },
  { say: ["skip counting", "count by twos", "counting by twos", "counting by fives", "counting by tens", "count by 2s", "count by 5s", "count by 10s"], find: /skip-?count|count[^.]*by (ones and tens|tens|twos|fives|2|5|10|100)/, area: "Counting" },
  { say: ["making ten", "make ten", "make 10", "number bonds"], find: /mak(e|ing|es) (a |up )?(10|ten)|decompos|number bond|pairs? that make/, area: OPS },
  { say: ["even and odd", "odd and even", "even odd", "evens and odds", "even numbers", "odd numbers"], find: /\bodd\b|\beven\b(?! (if|when|though))/, area: OPS },
  { say: ["place value", "ones and tens", "tens and ones", "hundreds tens and ones", "hundreds tens ones"], find: /place value|hundreds|tens and ones|value of (a|each|the) digit|\bdigit/, area: PLACE },
  { say: ["writing numbers", "write numbers", "numerals"], find: /numerals?\b|write numbers|read and write [^.]*(numbers|decimals)/, area: "Counting" },
  { say: ["expanded form", "number words"], find: /expanded form|number names?|write numbers|read and write/, area: PLACE },
  { say: ["rounding", "round", "estimating", "estimate", "estimation", "nearest ten"], find: /\bround|estimat|nearest/, area: PLACE },
  { say: ["bigger number", "biggest number", "greater than", "less than", "greater than less than", "more or less", "comparing numbers", "which is bigger"], find: /compar|greater|less than/, area: PLACE },
  { say: ["missing number", "missing numbers", "fill in the blank"], find: /unknown|missing/, area: OPS },
  { say: ["mental math", "in their head"], find: /mental/, area: PLACE },
  { say: ["equal sign"], find: /equal sign|equations? (is|are) true/, area: OPS },
  // ---- fractions, decimals, percents
  { say: ["bigger fraction", "biggest fraction", "bigger fractions", "larger fraction", "comparing fractions", "compare fractions", "which fraction is bigger", "ordering fractions"], find: /compar[^.]*fraction|fraction[^.]*(compar|greater|bigger|larger)/, area: FRACTIONS },
  { say: ["same fraction", "equal fractions", "equivalent fractions", "simplifying", "simplify", "simplifying fractions", "reducing fractions", "reduce fractions", "lowest terms"], find: /equivalen[^.]*fraction|fraction[^.]*equivalen|simplif|lowest terms/, area: FRACTIONS },
  { say: ["common denominator", "common denominators", "unlike denominators", "different denominators", "different bottoms", "bottom number"], find: /denominator/, area: FRACTIONS },
  { say: ["mixed numbers", "mixed number", "improper fractions", "improper fraction", "top heavy fractions"], find: /mixed number|improper|greater than 1/, area: FRACTIONS },
  { say: ["fractions", "fraction", "halves", "thirds", "quarters", "fourths", "half"], find: /fraction|\bhal(f|ves)\b|thirds|fourths/, area: FRACTIONS },
  { say: ["decimals", "decimal", "decimal point"], find: /decimal|tenths|hundredths/, area: PLACE },
  { say: ["percent", "percents", "percentage", "percentages", "discount", "discounts", "sale price", "tax", "tip", "tips"], find: /percent|discount|\btax\b|\btips?\b|markup|interest problem|simple interest/, area: "Ratios" },
  { say: ["ratios", "ratio", "proportions", "proportion", "rates", "unit price", "unit rate", "miles per hour", "speed"], find: /\bratios?\b|proportion|\brates?\b/, area: "Ratios" },
  // ---- measuring, time, money, data
  { say: ["telling time", "tell time", "time", "clock", "clocks", "reading a clock", "reading clocks", "elapsed time", "hours and minutes"], find: /\bclocks?\b|tell(ing)? (and writ\w+ )?time|elapsed|\bminutes?\b|half-?hour|time intervals?/, area: MEASURE },
  { say: ["money", "coins", "coin", "dollars", "cents", "counting money", "making change", "counting change", "quarters and dimes", "pennies"], find: /money|\bcoins?\b|dollars?|\bcents?\b|\bdimes?\b|nickel|penn(y|ies)/, area: MEASURE },
  { say: ["measuring", "measure", "ruler", "rulers", "inches", "centimeters", "length", "how long", "how tall"], find: /measur[^.]*(length|inch|ruler|object|long)|length|\binch|centimeter|ruler/, area: MEASURE },
  { say: ["converting units", "unit conversion", "converting", "conversions", "feet to inches", "metric"], find: /conver[^.]*(unit|measure)|(larger|smaller|different) units?|measurement units/, area: MEASURE },
  { say: ["weight", "weighing", "heavy", "pounds", "ounces", "grams", "liters", "cups"], find: /\bweigh|\bmass\b|grams?\b|liters?\b|liquid|pound|ounce/, area: MEASURE },
  { say: ["graphs", "graph", "graphing", "charts", "chart", "bar graph", "bar graphs", "picture graph", "line plot", "line plots", "tally marks", "data"], find: /graph|line plot|chart|\bdata\b|tally/, area: MEASURE },
  { say: ["average", "averages", "mean", "median", "mean median mode"], find: /\bmean\b|median|average|measures? of center/, area: "Statistics" },
  { say: ["statistics", "stats"], find: /statistic|\bdata\b|distribution|\bsamples?\b|survey/, area: "Statistics" },
  { say: ["probability", "chance", "odds", "dice"], find: /probab|\bchance\b|likel/, area: "Statistics" },
  // ---- shapes
  { say: ["shapes", "shape", "triangles", "squares", "rectangles", "3d shapes", "2d shapes"], find: /shape|triangle|rectangle|polygon|quadrilateral|\bcubes?\b/, area: SHAPES },
  { say: ["distance around", "around the outside", "perimeter"], find: /perimeter/, area: MEASURE },
  { say: ["area", "area of a rectangle", "square feet", "square units"], find: /\bareas?\b/, area: MEASURE },
  { say: ["volume", "how much it holds", "unit cubes"], find: /volume|cubic/, area: MEASURE },
  { say: ["angles", "angle", "protractor"], find: /\bangles?\b|protractor/, area: MEASURE },
  { say: ["symmetry", "mirror line", "line of symmetry"], find: /symmetr/, area: SHAPES },
  { say: ["coordinates", "coordinate plane", "plotting points", "plot points", "x and y", "coordinate grid"], find: /coordinate|ordered pair|quadrant/, area: SHAPES },
  { say: ["pythagorean theorem", "right triangle", "hypotenuse"], find: /pythagor|right triangle|hypotenuse/, area: SHAPES },
  { say: ["proofs", "proof", "proving"], find: /\bprov(e|es|en|ing)\b|\bproofs?\b/, area: SHAPES },
  { say: ["circles", "pi", "circumference"], find: /\bcircles?\b|circumference|\bradius|\bpi\b/, area: SHAPES },
  // ---- toward algebra
  { say: ["negative numbers", "negatives", "below zero", "integers"], find: /negative|integer|below zero/, area: "Number system" },
  { say: ["algebra", "solving for x", "solve for x", "finding x", "variables", "letters in math"], find: /equation|variable|\bexpressions? (with|in|that)|unknown/, area: "Expressions and equations" },
  { say: ["order of operations", "pemdas", "parentheses", "brackets"], find: /order of operations|parenthes|grouping symbol/, area: OPS },
  { say: ["exponents", "exponent", "powers", "powers of ten", "squared", "scientific notation"], find: /exponent|\bpowers?\b|scientific notation/, area: "Expressions and equations" },
  { say: ["square root", "square roots", "roots"], find: /\broots?\b|radical/, area: "Expressions and equations" },
  { say: ["factors", "multiples", "prime numbers", "primes", "gcf", "lcm", "factor trees", "greatest common factor", "least common multiple"], find: /\bfactors?\b|\bmultiples?\b|\bprimes?\b/, area: OPS },
  { say: ["patterns", "pattern", "number patterns"], find: /pattern|sequence/, area: OPS },
  { say: ["slope", "y mx b", "straight lines", "linear equations"], find: /slope|linear|intercept/, area: "Functions" },
  { say: ["word problems", "word problem", "story problems", "story problem", "real life problems", "real life math", "problem solving"], find: /(word|story|real-world|multi-?step|two-step) problems?|real-world|solve[^.]*problems?|from situations|in context/, area: OPS },
  // ---- learning to read
  { say: ["phonics", "sounding out", "sounding out words", "sound out", "sound out words", "decoding", "blending", "blending sounds"], find: /phonic|decod|\bsounds?\b|blend/, area: "Reading foundations" },
  { say: ["sight words", "high frequency words", "common words"], find: /high-frequency|sight word|common words|irregular/, area: "Reading foundations" },
  { say: ["rhyming", "rhymes", "rhyme"], find: /rhym/, area: "Reading foundations" },
  { say: ["letters", "alphabet", "abcs", "abc", "letter sounds"], find: /\bletters?\b|alphabet/, area: "Reading foundations" },
  { say: ["vowels", "long vowels", "short vowels", "silent e", "magic e"], find: /vowel|silent|final e\b|final -e/, area: "Reading foundations" },
  { say: ["syllables", "breaking up words", "big words", "long words"], find: /syllable|multisyllab|longer words/, area: "Reading foundations" },
  { say: ["fluency", "reading out loud", "reading aloud", "reading speed", "reading smoothly", "slow reader"], find: /fluen|\baloud\b|out loud|smooth/, area: "Reading foundations" },
  // ---- understanding what they read
  { say: ["reading comprehension", "comprehension", "understanding what they read", "understanding the story"], find: /comprehen|key details?|main idea|central (idea|message)|ask and answer|understand[^.]*(text|story|read)/, area: "Reading for information" },
  { say: ["main idea", "what its about", "what it is about", "the point"], find: /main (idea|topic)|central idea/, area: "Reading for information" },
  { say: ["summary", "summarize", "summarizing", "retelling", "retell"], find: /summar|retell/, area: "Reading stories" },
  { say: ["inference", "inferences", "inferring", "reading between the lines"], find: /infer|between the lines|not (directly )?(said|stated)/, area: "Reading stories" },
  { say: ["finding evidence", "text evidence", "evidence", "proving it", "quoting", "citations", "citation", "citing", "citing evidence", "citing sources"], find: /evidence|\bquot(e|es|ing)\b|\bcit(e|ing)\b/, area: "Reading for information" },
  { say: ["characters", "character", "setting", "plot", "story parts"], find: /character|\bsettings?\b|\bplot\b|major events/, area: "Reading stories" },
  { say: ["theme", "moral", "lesson of the story", "the lesson"], find: /\bthemes?\b|\bmoral\b|central message|lesson/, area: "Reading stories" },
  { say: ["point of view", "who is telling the story", "narrator"], find: /point of view|narrat|perspective|who is telling/, area: "Reading stories" },
  { say: ["poems", "poem", "poetry"], find: /poem|poet|stanza/, area: "Reading stories" },
  { say: ["figurative language", "similes", "metaphors", "idioms", "simile", "metaphor"], find: /figurative|simile|metaphor|idiom|nonliteral/, area: "Language" },
  // ---- words, grammar and writing
  { say: ["vocabulary", "word meanings", "word meaning", "definitions", "new words", "hard words", "context clues"], find: /vocabular|meanings? of|word meaning|unknown (word|or multiple)|context (clue|as a clue|and rereading)|dictionar|glossar/, area: "Language" },
  { say: ["prefixes", "suffixes", "prefix", "suffix", "root words", "word parts"], find: /prefix|suffix|affix|root word|word parts/, area: "Language" },
  { say: ["synonyms", "antonyms", "opposites"], find: /synonym|antonym|opposite/, area: "Language" },
  { say: ["homophones", "their there theyre", "to too two", "mixed up words"], find: /homophone|confused words|their|to, too/, area: "Language" },
  { say: ["spelling", "spell", "spelling words"], find: /spell/, area: "Language" },
  { say: ["grammar", "parts of speech", "sentence structure"], find: /grammar|\bnouns?\b|\bverbs?\b|pronoun|adjective|adverb|conjunction|preposition|complete sentence/, area: "Language" },
  { say: ["past tense", "verb tense", "tenses"], find: /tense|past|irregular verb/, area: "Language" },
  { say: ["punctuation", "commas", "periods", "question marks", "quotation marks", "apostrophes", "comma", "apostrophe"], find: /punctuat|comma\b|commas|quotation|apostrophe|end mark|contraction/, area: "Language" },
  { say: ["capital letters", "capitals", "capitalization", "uppercase", "capitalizing"], find: /capital|uppercase|upper-/, area: "Language" },
  { say: ["run on sentences", "fragments", "complete sentences", "sentences", "writing sentences"], find: /sentence|run-on|fragment/, area: "Language" },
  { say: ["handwriting", "printing", "penmanship"], find: /handwrit|print (many|all|upper|lower|letters)|form letters/, area: "Language" },
  { say: ["essays", "essay", "opinion writing", "persuasive writing", "argument writing", "opinion"], find: /opinion|argument|persua|\bclaims?\b/, area: "Writing" },
  { say: ["writing stories", "story writing", "creative writing", "narrative writing"], find: /narrative|writ[^.]*stor(y|ies)/, area: "Writing" },
  { say: ["writing reports", "book report", "book reports", "research", "report writing"], find: /research|report|informative|explanatory/, area: "Writing" },
  { say: ["paragraphs", "paragraph", "writing paragraphs"], find: /paragraph|topic sentence|introduc[^.]*topic|conclu(ding|sion)/, area: "Writing" },
  { say: ["editing", "revising", "fixing mistakes in writing"], find: /\bedit|revis/, area: "Writing" },
  { say: ["typing", "keyboarding"], find: /typing|keyboard/, area: "Writing" },
  { say: ["speaking", "presenting", "presentations", "talking in class", "public speaking", "listening"], find: /speak|present(ing|ation| )|discuss|listen/, area: "Speaking and listening" },
];

// Words that say nothing about which skill is meant.
const SMALL = new Set("a an the of and or to in on with for by at is are be do does how what when my our his her their they he she it kid kids child help helping need needs learn learning skill skills problem problems question questions number numbers work homework doing does can cant cannot not".split(" "));

const plain = (text: string) => text.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9.]+/g, " ").trim();
const words = (text: string) => plain(text).split(" ").map((word) => word.replace(/^\.+|\.+$/g, "")).filter(Boolean);
/** "fractions", "adding" and "divided" also find "fraction", "add" and "divide". */
const stem = (word: string) => (word.length > 5 ? word.replace(/(ings?|ed|ies|es|s)$/, "") : word.length > 3 ? word.replace(/s$/, "") : word);
const COUNTS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
/** What may follow a short word: "add" finds "adding" and "addition", and "ratio" does not find "rational". */
const ENDINGS = "(s|es|e|ed|d|ing|ings|er|ers|y|ies|ition|itions|ly|al)?(?![a-z])";
/** The word in a skill's text, with its endings. "2" and "two" are the same word. */
function starts(word: string) {
  const count = COUNTS.indexOf(word) >= 0 ? COUNTS.indexOf(word) : /^\d+$/.test(word) && Number(word) <= 20 ? Number(word) : -1;
  if (count >= 0) return new RegExp(`(^|[^a-z0-9.,])(${count}|${COUNTS[count]})(?![a-z0-9]|[.,]\\d)`);
  const root = stem(word);
  return new RegExp(`(^|[^a-z0-9])${root.replace(/\./g, "\\.")}${root.length < 6 ? ENDINGS : ""}`);
}
const PHRASES = EVERYDAY.flatMap((entry) => entry.say.map((say) => ({ entry, say: words(say) }))).sort((a, b) => b.say.length - a.say.length);

function oneOff(a: string, b: string, most: number) {
  if (Math.abs(a.length - b.length) > most) return false;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length] <= most;
}

export type SkillSearch = {
  matches: LearningSkill[];
  // False when no skill fits every word, so `matches` are the ones that fit most of them.
  exact: boolean;
  // Areas to open when little or nothing matched, the likeliest first. Names, as on the map.
  areas: string[];
};

/** Everything that fits what a parent typed, best first. There is always somewhere to go next. */
export function searchSkills(skills: LearningSkill[], query: string): SkillSearch {
  const code = query.trim().toLowerCase();
  // Every kind of code the map prints: 3.NF.A.1, K.CC.B.4a, W.7.1a, RL.11-12.1, A-REI.B.3, GA-1-PAR.3.1.
  if (/^([k\d]+\.[a-z]|[a-z]+[.-][a-z\d])/.test(code)) {
    const has = (fits: (printed: string) => boolean) => skills.filter((skill) => fits(skill.commonCoreCode.toLowerCase()));
    // L.3.1 is also the end of RL.3.1 and SL.3.1, so codes that start with it win.
    const starting = has((printed) => printed.startsWith(code));
    const matches = starting.length ? starting : has((printed) => printed.includes(code));
    if (matches.length) return { matches, exact: true, areas: [] };
  }
  const text = skills.map((skill) => ({
    skill,
    name: skill.name.toLowerCase(),
    about: `${skill.name}. ${skill.parentExplanation ?? ""}. ${skill.area ?? ""}. ${skill.subject === "math" ? "math" : "reading writing english"}`.toLowerCase(),
  }));
  let left = words(query);
  const wanted: RegExp[] = [];
  // The parent's own single words. A skill with one of them in its name comes before one that only means the same.
  const own: RegExp[] = [];
  const hints: string[] = [];
  const take = (entry: Say) => {
    if (!wanted.includes(entry.find)) wanted.push(entry.find);
    if (entry.area && !hints.includes(entry.area)) hints.push(entry.area);
  };
  for (const { entry, say } of PHRASES)
    for (let at = 0; at + say.length <= left.length; at++)
      if (say.every((word, i) => left[at + i] === word)) {
        take(entry);
        if (say.length === 1) own.push(starts(say[0]));
        left = [...left.slice(0, at), ...left.slice(at + say.length)];
        at -= 1;
      }
  const known = () => new Set([...text.flatMap((item) => words(item.about)), ...PHRASES.filter((phrase) => phrase.say.length === 1).map((phrase) => phrase.say[0])]);
  for (const word of left) {
    if (SMALL.has(word)) continue;
    let find = starts(word);
    if (word.length >= 5 && !text.some((item) => find.test(item.about))) {
      // A small typing slip, such as "fracton" or "multiplacation".
      const meant = [...known()].find((other) => other[0] === word[0] && oneOff(word, other, word.length > 8 ? 2 : 1));
      const entry = meant && PHRASES.find((phrase) => phrase.say.length === 1 && phrase.say[0] === meant)?.entry;
      if (entry) {
        take(entry);
        continue;
      }
      if (meant) find = starts(meant);
    }
    wanted.push(find);
    own.push(find);
  }
  // When no skill fits every word, a word that few skills have says more than one that many have.
  // "Reading" and "writing" on their own are the subject, not reading and writing numbers.
  const typed = words(query);
  const ela = typed.some((word) => /^(read|reading|write|writing|books?|stor(y|ies)|english)$/.test(word)) && !typed.some((word) => /^(number|digit|equation|expression|graph|numeral)/.test(word));
  const rare = wanted.map((find) => 1 / Math.max(1, text.filter((item) => find.test(item.about)).length));
  const scored = text
    .map((item, order) => ({
      skill: item.skill,
      order,
      fits: wanted.filter((find) => find.test(item.about)).length,
      weight: wanted.reduce((sum, find, i) => sum + (find.test(item.about) ? rare[i] : 0), 0),
      own: own.filter((find) => find.test(item.name)).length,
      named: wanted.filter((find) => find.test(item.name)).length,
    }))
    .filter((item) => item.fits > 0)
    .sort((a, b) => b.fits - a.fits || b.weight - a.weight || (ela ? Number(b.skill.subject === "ela") - Number(a.skill.subject === "ela") : 0) || b.own - a.own || b.named - a.named || a.order - b.order);
  const all = scored.filter((item) => item.fits === wanted.length);
  const matches = (all.length ? all : scored).map((item) => item.skill);
  if (!matches.length) {
    // "Bigger fraction" in a grade that does not compare fractions yet: what it has about fractions is the closest.
    const single = words(query).filter((word) => PHRASES.some((phrase) => phrase.say.length === 1 && phrase.say[0] === word));
    for (const word of single.length < words(query).length ? single : []) {
      const close = searchSkills(skills, word);
      if (close.matches.length && close.exact) return { ...close, exact: false };
    }
  }
  const here = [...new Set(skills.map((skill) => skill.area).filter((area): area is string => !!area))];
  const likely = hints.filter((area) => here.includes(area));
  if (ela) likely.push(...new Set(skills.filter((skill) => skill.subject === "ela" && skill.area && !likely.includes(skill.area)).map((skill) => skill.area!)));
  return { matches, exact: all.length > 0, areas: [...likely, ...here.filter((area) => !likely.includes(area))].slice(0, 6) };
}

/** For skills that need support: the most wrong answers first, then the largest share wrong. */
export function byNeed(a: LearningSkill, b: LearningSkill) {
  const count = (skill: LearningSkill) => {
    let wrong = 0;
    let asked = 0;
    for (const event of (skill.evidence ?? []) as { correctness?: string; eligible?: boolean }[]) {
      if (event?.eligible === false || !["correct", "incorrect"].includes(event?.correctness ?? "")) continue;
      asked += 1;
      if (event.correctness === "incorrect") wrong += 1;
    }
    for (const test of skill.practiceTests ?? []) {
      asked += test.asked;
      wrong += test.asked - test.right;
    }
    return { wrong, share: asked ? wrong / asked : 0 };
  };
  const [first, second] = [count(a), count(b)];
  return second.wrong - first.wrong || second.share - first.share;
}
