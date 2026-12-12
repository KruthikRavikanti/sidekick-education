KIT.piece('grid', {
  spec: {"what": "A rectangle of unit squares (or dots) in rows and columns.", "use": "Arrays and multiplication, area as counting squares, breaking a product apart, decimals and percents on a 10 by 10 grid.", "params": {"rows": "1 to 12", "cols": "1 to 12", "rows_label": "", "cols_label": "", "style": "squares | dots"}, "ops": {"shade": {"rows": "shade the first rows", "cols": "or the first columns", "n": "or the first n squares", "all": "or all"}, "clear": {}, "split": {"col": "open a gap before this column"}, "label": {"rows": "", "cols": ""}, "ring": {}}, "taps": "cells (a tap shades or unshades one square)", "parts": "", "sample": {"params": {"rows": 3, "cols": 6, "rows_label": "3", "cols_label": "6"}, "ops": [{"op": "shade", "rows": 1}, {"op": "shade", "all": true}, {"op": "split", "col": 5}, {"op": "ring"}]}, "group": "Operations", "version": 1},
  init(p) { need(p.rows >= 1 && p.cols >= 1 && p.rows <= 12 && p.cols <= 12, 'grid: rows and cols must be 1 to 12'); return { rows: p.rows, cols: p.cols, on: {}, split: 0, lab: { rows: p.rows_label || '', cols: p.cols_label || '' }, style: p.style || 'squares', ring: false }; },
  cell(s) { return Math.max(22, Math.min(46, Math.floor(260 / s.rows), Math.floor(430 / s.cols))); },
  width(s) { return s.cols * (this.cell(s) + 4) + (s.split ? 22 : 0) + 90; },
  draw(s) {
    const c = this.cell(s);
    let h = `<div class="grid"><b class="glab top">${esc(s.lab.cols)}</b><div class="gmid"><b class="glab">${esc(s.lab.rows)}</b><div class="gcells${s.ring ? ' ring' : ''}" style="grid-template-columns:repeat(${s.cols},${c}px)">`;
    rng(s.rows * s.cols).forEach((i) => { const col = i % s.cols; h += `<button class="gc ${s.style}${s.on[i] ? ' on' : ''}" data-k="g${i}" data-tap="cells:${i}" style="width:${c}px;height:${c}px${s.split && col === s.split ? ';margin-left:18px' : ''}" aria-label="Square ${i + 1}"></button>`; });
    return h + '</div></div></div>';
  },
  ops: {
    shade(s, a) { s.on = {}; rng(s.rows * s.cols).forEach((i) => { const r = Math.floor(i / s.cols), c = i % s.cols; if ((a.rows !== undefined && r < a.rows) || (a.cols !== undefined && c < a.cols) || (a.n !== undefined && i < a.n) || a.all) s.on[i] = true; }); },
    clear(s) { s.on = {}; s.ring = false; },
    split(s, a) { need(a.col > 0 && a.col < s.cols, 'grid.split: col is outside the grid'); s.split = a.col; },
    label(s, a) { if (a.rows !== undefined) s.lab.rows = a.rows; if (a.cols !== undefined) s.lab.cols = a.cols; },
    ring(s) { s.ring = true; }
  },
  tap(s, g, i) { if (s.on[i]) delete s.on[i]; else s.on[i] = true; },
  picked(s) { return Object.keys(s.on).map(Number).sort((a, b) => a - b); }
});
