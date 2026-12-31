(() => { const F = [{ k: 'title', label: 'Title' }, { k: 'author', label: 'Author' }, { k: 'stars', label: 'Stars out of 5' }, { k: 'about', label: 'What it is about' }, { k: 'best', label: 'The best part' }, { k: 'for', label: 'Who would like it' }];
  const has = (v, k) => v[k] !== '?' && v[k] !== '';
  /* the review, built from whichever boxes are filled: up to three sentences */
  const review = (v) => { const out = [];
    if (has(v, 'title')) out.push(v.title.trim() + (has(v, 'author') ? ' by ' + v.author.trim() : '') + (has(v, 'about') ? ' is about ' + LOW1(v.about).replace(/[.!?]+$/, '') : ' is a book I read') + '.');
    if (has(v, 'best')) out.push('The best part is ' + ENDED(LOW1(v.best)));
    const st = has(v, 'stars') ? Math.round(+v.stars) : 0, who = has(v, 'for') ? LOW1(v.for).replace(/[.!?]+$/, '') : '';
    if (st >= 1 && st <= 5 && who) out.push('I give it ' + st + ' out of 5 stars, and ' + who + ' would like it.');
    else if (st >= 1 && st <= 5) out.push('I give it ' + st + ' out of 5 stars.');
    else if (who) out.push(CAP(who) + ' would like it.');
    return out.join(' '); };
  KIT.piece('bookreview', Object.assign({
    spec: { what: 'Six boxes for a book review: title, author, stars out of 5, what it is about, the best part, and who would like it. When boxes are filled the piece can join them into a short review of up to three sentences.', use: 'Writing a book review or recommendation, opinion writing about a text, planning what to say about a book before writing, book talks.',
      params: { big: 'true for big print (young readers, small screens): 600 wide, bigger words in the boxes', title: '"?" for a blank', author: '', stars: 'a number from 1 to 5', about: 'what the book is about, as a phrase: "a girl who trains a dragon"', best: 'the best part, as a phrase: "when the dragon learns to fly"', for: 'who would like it: "anyone who likes adventures"' },
      ops: { fill: 'slot (title | author | stars | about | best | for), value', empty: 'slot: make it a blank again', color: 'slot, style: sun | none', join: 'show: write the review from the boxes that are filled' },
      slots: 'title, author, stars, about, best, for (whichever are blank)', taps: 'boxes', parts: 'title, author, stars, about, best, for, sentence',
      sample: { params: { title: 'Dragon Summer', author: 'Mei Tanaka', stars: 4 }, ops: [{ op: 'fill', slot: 'about', value: 'a girl who trains a dragon' }, { op: 'fill', slot: 'best', value: 'when the dragon learns to fly' }, { op: 'fill', slot: 'for', value: 'anyone who likes adventures' }, { op: 'join' }] }, group: 'Reading and writing organizers' }
  }, FORM(F, 3, review))); })();
