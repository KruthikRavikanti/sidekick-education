// Split a piece file into its code and its words, for the gate's safety scan.
//   code:  the file with comments and the words inside its strings taken out. Code inside a template string's ${...} stays.
//   words: everything that was inside a string, one string per line. This is where a piece's HTML, SVG and styles live.
// So a sample sentence that says "window" is not read as code, and markup is still read as markup.
//   node kit/codeonly.js kit/proposals/name.js   ->   {"ok": true, "code": "...", "words": "..."}  or  {"ok": false, "why": "..."}
const fs = require('fs');
let acorn;
try { acorn = require('acorn'); } catch (e) { console.log(JSON.stringify({ ok: false, missing: true, why: 'the acorn parser is not installed (run "npm ci")' })); process.exit(0); }
const src = fs.readFileSync(process.argv[2], 'utf8'), cuts = [], words = [];
const say = (a, b, cooked) => { words.push(src.slice(a, b)); if (typeof cooked === 'string' && cooked !== src.slice(a, b)) words.push(cooked); };   // as written, and as it reads once escapes are worked out
try {
  acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script',
    onComment(block, text, start, end) { cuts.push([start, end, ' ']); },
    onToken(t) {
      if (t.type.label === 'string') { cuts.push([t.start + 1, t.end - 1, '']); say(t.start + 1, t.end - 1, t.value); }   // keep the quotes, lift out the words
      else if (t.type.label === 'template') { cuts.push([t.start, t.end, '']); say(t.start, t.end, t.value); }           // the text between ` and ${ and }
      else if (t.type.label === 'regexp') cuts.push([t.start, t.end, '/x/']); } });
} catch (e) { console.log(JSON.stringify({ ok: false, why: 'the file is not valid JavaScript: ' + e.message })); process.exit(0); }
cuts.sort((a, b) => a[0] - b[0]);
let out = '', at = 0;
cuts.forEach(([a, b, put]) => { if (a < at) return; out += src.slice(at, a) + put; at = b; });
console.log(JSON.stringify({ ok: true, code: out + src.slice(at), words: words.join('\n') }));
