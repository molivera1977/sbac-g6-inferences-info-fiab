/* 🖨️ Print the test (12/2/2026): a set's passages and questions on paper with nothing marked, for a teacher to hand out and
   go over afterward. One file, the same on every site that has it; the site hands it the words (TestPrint.show) and keeps
   the answers, the Whys, the reminders and the skills to itself.

   The pages are laid out here, not by the browser: each page is 7.5 × 9.9 inches. A question or a paragraph is never cut
   in two, a heading stays with what is under it, the test takes the fewest pages it can (letters 12, 11.5 or 11 point, the
   biggest that does not add a page), the pages are filled evenly, and what is left over is spread down the page, so no page
   ends half empty. Printing (the button, or Ctrl+P) prints those pages and nothing else. */
window.TestPrint = (function () {
  'use strict';
  const PAGE_H = 950, FOOT_H = 22, SIZES = [12, 11.5, 11];   // px: 9.9 in of the 10 in between half-inch margins
  const CSS = `
.tp-wrap { overflow-x: auto; }
.tp-sheet { width: 720px; margin: 0 auto; text-align: left; color: #111; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; line-height: 1.36; }
.tp-sheet div, .tp-sheet span { box-sizing: border-box; }
.tp-page { position: relative; width: 720px; height: ${PAGE_H}px; margin: 0 auto 26px; background: #fff; overflow: hidden; outline: 1px solid #bbb; outline-offset: 14px; }
.tp-sheet { padding: 16px 0; }
.tp-body { height: ${PAGE_H - FOOT_H}px; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
.tp-foot { height: ${FOOT_H}px; padding-top: 7px; font-size: 9pt; line-height: 15px; color: #444; text-align: center; }
.tp-block { flex: 0 0 auto; }
.tp-body > .tp-block > div { padding-top: 0.42em; }
.tp-body > .tp-block:first-child > div:first-child { padding-top: 0; }
.tp-title { font-size: 1.32em; font-weight: 700; line-height: 1.2; }
.tp-sub { color: #333; margin-top: 2px; }
.tp-name { display: flex; align-items: flex-end; gap: 8px; margin: 7px 0 2px; padding-bottom: 8px; border-bottom: 2px solid #333; }
.tp-name i { flex: 1; height: 1.2em; border-bottom: 1.4px solid #333; }
.tp-name i.tp-date { flex: 0 0 150px; }
.tp-sheet .tp-phead { padding-top: 0.75em; }
.tp-count { font-size: 0.86em; font-weight: 700; color: #444; }
.tp-ptitle { font-size: 1.2em; font-weight: 700; line-height: 1.25; }
.tp-by { color: #444; }
.tp-dek { font-weight: 700; }
.tp-sheet .tp-h { font-weight: 700; font-size: 1.05em; padding-left: 1.9em; }
.tp-para { display: flex; gap: 0.5em; }
.tp-n { flex: 0 0 1.4em; text-align: right; font-size: 0.86em; line-height: 1.58; font-weight: 700; color: #444; }
.tp-words { flex: 1; min-width: 0; }
.tp-epi { margin-left: 1.9em; padding-left: 10px; border-left: 3px solid #777; font-style: italic; }
.tp-epiby { text-align: end; font-style: normal; color: #444; }
.tp-cut { padding-left: 1.9em; }
.tp-notes { font-size: 0.88em; color: #222; border-top: 1px dashed #777; padding-top: 3px; margin-top: 2px; }
.tp-credit { font-size: 0.86em; font-style: italic; color: #555; }
.tp-sheet .tp-part { padding-top: 0.62em; }
.tp-asks { display: flex; gap: 0.45em; }
.tp-qn, .tp-qs { flex: 0 0 auto; min-width: 1.45em; font-weight: 700; }
.tp-atext { flex: 1; min-width: 0; }
.tp-label { font-weight: 700; }
.tp-indent { padding-left: 1.9em; }
.tp-box { border: 1.4px solid #666; padding: 5px 9px; margin: 4px 0; }
.tp-choices { padding: 3px 0 0 1.9em; }
.tp-choice { display: flex; align-items: flex-start; gap: 8px; padding: 2px 0; }
.tp-mark { flex: 0 0 auto; width: 1.5em; height: 1.5em; margin-top: 0.02em; border: 1.4px solid #333; border-radius: 50%; display: inline-flex;
  align-items: center; justify-content: center; font-size: 0.82em; line-height: 1; font-weight: 700; color: #111; background: #fff; }
.tp-ctext { flex: 1; min-width: 0; }
.tp-sheet strong, .tp-sheet b { font-weight: 700; color: inherit; background: none; }
.tp-sheet em, .tp-sheet .tp-words i { font-style: italic; }
.tp-epi em { font-style: normal; }
.tp-sheet .fn-at::after { color: #111; }
#tp-print { display: none; }
@media print {
  @page { size: letter; margin: 0.5in; }
  html { background: #fff; }
  body.tp-printing { display: block !important; margin: 0 !important; padding: 0 !important; background: #fff !important; min-height: 0 !important; }
  body.tp-printing > *:not(#tp-print) { display: none !important; }
  body.tp-printing #tp-print { display: block; }
  .tp-sheet { padding: 0; margin: 0; }
  .tp-page { margin: 0; outline: 0; break-after: page; }
  .tp-page:last-child { break-after: auto; }
}`;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  let box = null, title = '', was = '';
  const div = (cls, html) => `<div class="${cls}">${html}</div>`;

  /* ── the blocks: what may not be cut in two; keep = it stays with the block after it ── */
  function passageBlocks(ps, p, count) {
    const head = div('tp-count', `Passage ${p + 1} of ${count}`) + div('tp-ptitle', ps.title) + (ps.by ? div('tp-by', ps.by) : '') + (ps.dek ? div('tp-dek', ps.dek) : '');
    const out = [{ html: div('tp-phead', head), keep: true }];
    ps.lines.forEach(x => {
      if (x.k === 'p') out.push({ html: div('tp-para', `<span class="tp-n">${x.n}</span><span class="tp-words">${x.html}</span>`) });
      else if (x.k === 'head') out.push({ html: div('tp-h', x.html), keep: true });
      else if (x.k === 'epi') out.push({ html: div('tp-epi', x.html + (x.by ? div('tp-epiby', x.by) : '')), keep: true });
      else if (x.k === 'cut') out.push({ html: div('tp-cut', '.&nbsp;.&nbsp;.') });
      else if (x.k === 'by') out.push({ html: div('tp-by', x.html), keep: true });
    });
    const notes = (ps.notes || []).map(n => div('', n)).join('');
    if (notes || ps.credit) out.push({ html: div('', (notes ? div('tp-notes', notes) : '') + (ps.credit ? div('tp-credit', ps.credit) : '')) });
    return out;
  }
  function partHTML(n, part) {
    const lead = (part.lead || []).map(h => div('', h)).join('');
    const boxes = (part.boxes || []).map(h => div('tp-box', h)).join('');
    const after = (part.ask || []).map(h => div('', h)).join('');
    const marks = part.marks || 'ABCD';
    return div('tp-part', div('tp-asks', `<span class="${n == null ? 'tp-qs' : 'tp-qn'}">${n == null ? '' : n + '.'}</span>` +
      div('tp-atext', lead + boxes + (part.label ? div('tp-label', part.label) : '') + after)) +
      div('tp-choices', part.list.map((c, i) => div('tp-choice', `<span class="tp-mark">${marks === '1' ? i + 1 : marks[i]}</span><span class="tp-ctext">${c}</span>`)).join('')));
  }
  function blocksOf(t) {
    const out = [{ html: div('', div('tp-title', t.title) + div('tp-sub', t.sub) + div('tp-name', '<span>Name</span><i></i><span>Date</span><i class="tp-date"></i>')), keep: true }];
    t.passages.forEach((ps, p) => {
      out.push(...passageBlocks(ps, p, t.passages.length));
      ps.items.forEach(it => it.parts.forEach((part, i) => out.push({ html: partHTML(i ? null : it.n, part) })));
    });
    // a heading and what is under it are one block
    const joined = [];
    let held = '';
    out.forEach(b => { if (b.keep) held += b.html; else { joined.push(held + b.html); held = ''; } });
    if (held) joined.push(held);
    return joined;
  }

  /* ── the pages ── */
  function split(heights, cap) {   // in order, as many as fit on each page
    const pages = [[]];
    let h = 0;
    heights.forEach((x, i) => {
      if (pages[pages.length - 1].length && h + x > cap) { pages.push([]); h = 0; }
      pages[pages.length - 1].push(i);
      h += x;
    });
    return pages;
  }
  function pagesFor(heights, room) {   // the fewest pages, then filled evenly: the smallest room per page that still takes that many
    const least = split(heights, room).length;
    let lo = Math.max(...heights), hi = room;
    if (lo > room) return split(heights, room);
    while (hi - lo > 1) { const mid = (lo + hi) / 2; if (split(heights, mid).length <= least) hi = mid; else lo = mid; }
    return split(heights, hi);
  }
  function measure(blocks, size) {
    const m = document.createElement('div');
    m.className = 'tp-sheet';
    m.style.cssText = `position:absolute;left:-9999px;top:0;padding:0;visibility:hidden;font-size:${size}pt`;
    m.innerHTML = `<div class="tp-body" style="display:block;height:auto;overflow:visible">${blocks.map(b => `<div class="tp-block">${b}</div>`).join('')}</div>`;
    document.body.appendChild(m);
    const hs = [...m.firstChild.children].map(x => x.getBoundingClientRect().height);
    m.remove();
    return hs;
  }
  function layOut(t) {
    const blocks = blocksOf(t), room = PAGE_H - FOOT_H - 2;
    const tries = SIZES.map(size => ({ size, pages: pagesFor(measure(blocks, size), room) }));
    const least = Math.min(...tries.map(x => x.pages.length));
    const best = tries.find(x => x.pages.length === least);   // the biggest letters that take the fewest pages
    const foot = i => div('tp-foot', `${t.title} · page ${i + 1} of ${best.pages.length}`);
    return best.pages.map((ids, i) => `<div class="tp-page"><div class="tp-body" style="font-size:${best.size}pt">` +
      ids.map(k => `<div class="tp-block">${blocks[k]}</div>`).join('') + `</div>${foot(i)}</div>`).join('');
  }

  /* t = { title, sub, passages: [{ title, by, dek, lines: [{ k, n, html, by }], notes, credit, items: [{ n, parts: [{ label, lead,
     boxes, ask, list, marks }] }] }] } — every text already safe HTML. The box must be showing. */
  function show(el, t) {
    box = el;
    title = t.title;
    el.innerHTML = `<div class="tp-wrap"><div class="tp-sheet">${layOut(t)}</div></div>`;
  }
  const showing = () => !!(box && box.offsetParent !== null && box.querySelector('.tp-page'));
  function before() {
    if (!showing() || document.getElementById('tp-print')) return;
    const copy = document.createElement('div');
    copy.id = 'tp-print';
    copy.innerHTML = `<div class="tp-sheet">${box.querySelector('.tp-sheet').innerHTML}</div>`;
    document.body.appendChild(copy);
    document.body.classList.add('tp-printing');
    was = document.title;
    document.title = title;   // the name a saved PDF gets
  }
  function after() {
    const copy = document.getElementById('tp-print');
    if (!copy) return;
    copy.remove();
    document.body.classList.remove('tp-printing');
    document.title = was;
  }
  window.addEventListener('beforeprint', before);
  window.addEventListener('afterprint', after);
  return { show };
})();
