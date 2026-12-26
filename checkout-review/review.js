(function () {
  var $ = function (s) { return document.querySelector(s); };
  var CASES = {
    b: [['max', '最多的情况'], ['checking', '检查中'], ['trim', '超出 trim line'], ['dpi', '分辨率不够'], ['none', '什么都没加'], ['notes', '有 Notes']],
    a: [['max', '普通情况'], ['checking', '检查中'], ['unknown', '查不出结果'], ['trim', '超出 trim line'], ['dpi', '分辨率不够'], ['size', '尺寸对不上'], ['pages', '多页 PDF'], ['notes', '有 Notes']]
  };
  var FIN = {
    'spot-uv': ['Spot UV', 'Pink areas get a glossy finish. Fine lines may not print clearly.', 'Check the Spot UV areas in your file. Fine lines may not print clearly.'],
    'hot-foil': ['Hot foil', 'Gold areas get metallic foil. Thin lines may not stamp cleanly.', 'Check the foil areas in your file. Thin lines may not stamp cleanly.'],
    'clear-window': ['Clear window', 'The blank area will be clear, with no print.'],
    'glossy-window': ['Glossy window', 'The blank area will be clear and glossy.']
  };
  var S;
  function start(flow, kase) {
    if (!CASES[flow].some(function (c) { return c[0] === kase; })) kase = 'max';
    S = { flow: flow, kase: kase, step: 0, view: 'flat', page: 1, kept: false, done: [], open: null };
    S.open = (cards()[0] || {}).id || null;
    history.replaceState(null, '', '#' + flow + '-' + kase);
    draw();
  }
  function row(a, b) { return '<div class="row"><span>' + a + '</span><span>' + b + '</span></div>'; }
  function fins() { return S.kase === 'none' ? [] : S.flow === 'a' ? ['spot-uv', 'hot-foil'] : S.kase === 'trim' ? ['spot-uv', 'hot-foil', 'glossy-window'] : Object.keys(FIN); }
  function cards() {
    if (S.kase === 'none') return [];
    var a = S.flow === 'a', out = [{ id: 'dieline', title: 'Dieline', side: '2 add-ons', body: row('Standard zipper', a ? 'Included' : '1.18 in from top') + row('Tear notch', a ? 'Included' : '0.59 in from top') }];
    if (a) out.push(S.kase === 'size'
      ? { id: 'size', title: 'Size', side: 'Doesn’t match', bad: true, body: row('Your file says', '6 × 8 × 3 in') + row('Your dieline measures', '6 × 9 × 3 in'), ok: 'Use 6 × 9 × 3 in', alt: 'Replace file' }
      : { id: 'size', title: 'Size', side: '6 × 9 × 3 in', body: 'Measured from your dieline.' });
    fins().forEach(function (f) { out.push({ id: f, title: FIN[f][0], side: '', body: a ? FIN[f][2] : FIN[f][1] }); });
    return out;
  }
  function tick(k) { return '<span class="tick ' + k + '" aria-hidden="true">' + (k === 'done' ? '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7l2.7 2.7L10.5 4"/></svg>' : k === 'bad' ? '!' : k === 'ask' ? '<span class="mute">?</span>' : '') + '</span>'; }
  var chev = '<svg class="chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#6b6b66" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  function check(key, title, good, badTitle, badText) {
    var k = S.kase;
    if (k === 'checking') return '<section class="card"><div class="top">' + tick('wait') + '<b>' + title + '</b><span class="mute">Checking…</span></div></section>';
    if (k === 'unknown') return '<section class="card"><div class="top">' + tick('ask') + '<b>' + title + '</b><span class="mute">Couldn’t check</span></div></section>';
    if (k !== key) return '<section class="card"><div class="top">' + tick('done') + '<b>' + title + '</b><span class="mute">' + good + '</span></div></section>';
    return '<section class="card issue"><div class="top">' + tick('bad') + '<b>' + badTitle + '</b>' + (S.kept ? '<span class="mute">Kept</span>' : '') + '</div><div class="body"><div>' + badText + ' If you keep it, we may contact you before printing.</div>' +
      (S.kept ? '' : '<div class="acts"><button class="sec" data-do="fix">' + (S.flow === 'a' ? 'Replace file' : 'Fix in editor') + '</button><button class="sec" data-do="keep">Keep it</button></div>') + '</div></section>';
  }
  function artwork() {
    var bad = (S.kase === 'trim' || S.kase === 'dpi'), st = S.kase === 'checking' ? '' : S.kase === 'unknown' ? '' : bad ? (S.kept ? '<span class="state mute">Kept</span>' : '<span class="state warn">1 issue</span>') : '<span class="state ok">Passed</span>';
    var f = fins();
    return '<div class="head"><h2>Artwork</h2>' + st + '</div>' +
      check('trim', 'Trim line', 'Artwork inside', 'Artwork past the trim line', 'It may not fully show.') +
      check('dpi', 'Image resolution', '300 DPI or higher', 'Image resolution is low', 'It may look blurry.') +
      '<section class="details"><h3>Product details</h3>' + row('Product', 'Stand-Up Pouch') + row('Size', '6 × 9 × 3 in') + row('Quantity', '1,000 units') + row('Material', 'Classic · Matte') + row('Printing', 'Full color, 3-side') +
      (S.kase === 'none' ? '' : row('Add-ons', 'Standard zipper, Tear notch') + row('Finishes', f.map(function (x) { return FIN[x][0]; }).join(', '))) +
      (S.kase === 'notes' ? row('Notes', 'Match the green to Pantone 3308 C') : '') + '</section>';
  }
  function review() {
    var cs = cards();
    return '<div class="head"><h2>Review</h2><span class="mute" aria-live="polite">' + S.done.length + ' of ' + cs.length + '</span></div>' + cs.map(function (c) {
      var ok = S.done.indexOf(c.id) > -1, on = S.open === c.id, bad = c.bad && !ok;
      return '<section class="card' + (bad ? ' issue' + (on ? ' is-open' : '') : on ? ' open' : '') + '"><button class="top" data-open="' + c.id + '" aria-expanded="' + on + '">' + tick(ok ? 'done' : bad ? 'bad' : '') + '<b>' + c.title + '</b><span class="' + (bad ? 'state warn' : 'mute') + '">' + (ok && c.bad ? '6 × 9 × 3 in' : c.side) + '</span>' + chev + '</button>' +
        (on ? '<div class="body"><div>' + c.body + '</div>' + (ok ? '' : '<div class="acts">' + (c.alt ? '<button class="sec" data-do="fix">' + c.alt + '</button>' : '') + '<button class="sec" data-ok="' + c.id + '">' + (c.ok || 'Confirm') + '</button></div>') + '</div>' : '') + '</section>';
    }).join('');
  }
  function picture() {
    var a = S.flow === 'a', bad = S.kase === 'trim', threeD = S.view !== 'flat' && (a || S.step === 0);
    if (threeD) return '3d-' + (bad ? 'issue' : S.kase === 'none' ? 'plain' : a ? 'upload' : 'max') + '-' + S.view;
    if (a) return S.page === 2 ? 'upload-2' : bad ? 'upload-issue' : 'upload-1';
    if (S.step === 1 && S.open && !(bad && S.open !== 'spot-uv' && S.open !== 'hot-foil' && S.open !== 'glossy-window')) return S.open;
    return S.kase === 'none' ? 'plain' : bad ? 'artwork-issue' : 'artwork';
  }
  function seg() {
    if (S.flow === 'b' && S.step === 1) return '';
    var b = function (attr, v, t, on) { return '<button ' + attr + '="' + v + '" aria-pressed="' + on + '">' + t + '</button>'; };
    return '<div class="seg"><div>' + [['inflated', 'Filled'], ['opened', 'Opened'], ['flat', 'Flat proof']].map(function (x) { return b('data-view', x[0], x[1], S.view === x[0]); }).join('') + '</div>' +
      (S.kase === 'pages' && S.view === 'flat' ? '<div>' + [1, 2].map(function (n) { return b('data-page', n, 'Page ' + n, S.page === n); }).join('') + '</div>' : '') + '</div>';
  }
  function draw(focus) {
    var cs = cards(), notes = S.kase === 'notes', end = notes ? 'Submit order' : 'Select shipping';
    var steps = ['Artwork'].concat(cs.length ? ['Review'] : [], notes ? ['Confirmation'] : ['Shipping', 'Payment']);
    var bad = (S.kase === 'trim' || S.kase === 'dpi') && !S.kept, p = picture();
    $('#flows').innerHTML = [['b', 'Flow B 在线设计'], ['a', 'Flow A 上传文件']].map(function (f) { return '<button data-flow="' + f[0] + '" aria-pressed="' + (S.flow === f[0]) + '">' + f[1] + '</button>'; }).join('');
    $('#cases').innerHTML = CASES[S.flow].map(function (c) { return '<button data-case="' + c[0] + '" aria-pressed="' + (S.kase === c[0]) + '">' + c[1] + '</button>'; }).join('');
    $('#app').innerHTML = '<button class="back" data-do="edit"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 10H3m5-5l-5 5 5 5"/></svg>Back to editing</button>' +
      '<ol class="steps">' + steps.map(function (l, i) { return '<li class="' + (i <= S.step ? 'on' : '') + '"' + (i === S.step ? ' aria-current="step"' : '') + '><i>' + (i < S.step ? '✓' : i + 1) + '</i>' + l + '</li>'; }).join('') + '</ol>' +
      '<main class="stage"><div class="pic' + (p.indexOf('3d-') === 0 ? '' : ' flat') + '"><img src="img/' + p + '.webp" alt="' + (p.indexOf('3d-') === 0 ? '3D pouch preview' : 'Flat proof of the pouch') + '"></div>' + seg() + '</main>' +
      '<aside class="panel"><div class="scroll">' + (S.step ? review() : artwork()) + '</div><div class="foot"><div class="price"><span class="mute">' + (notes ? 'Estimate · 1,000 units' : '1,000 units') + '</span><b>' + (notes ? '$560–$680' : '$612.00') + '</b></div>' +
      (S.step ? '<button class="sec" data-do="prev">Back</button><button class="pri" data-do="end"' + (S.done.length < cs.length ? ' disabled' : '') + '>' + end + '</button>'
        : '<button class="pri" data-do="' + (cs.length ? 'next' : 'end') + '"' + (bad || S.kase === 'checking' ? ' disabled' : '') + '>' + (cs.length ? 'Continue to review' : end) + '</button>') + '</div></aside>';
    if (focus) { var el = $(focus); if (el) el.focus({ preventScroll: true }); }
  }
  var timer;
  function toast(t) { var e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(timer); timer = setTimeout(function () { e.className = ''; }, 2200); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
    if (d.flow) return start(d.flow, S.kase);
    if (d.case) return start(S.flow, d.case);
    if (d.view) { S.view = d.view; return draw('[data-view="' + d.view + '"]'); }
    if (d.page) { S.page = +d.page; return draw('[data-page="' + d.page + '"]'); }
    if (d.open) { S.open = S.open === d.open ? null : d.open; return draw('[data-open="' + d.open + '"]'); }
    if (d.ok) { S.done.push(d.ok); var n = cards().filter(function (c) { return S.done.indexOf(c.id) < 0; })[0]; S.open = n ? n.id : null; return draw(n ? '[data-ok="' + n.id + '"]' : '[data-do="end"]'); }
    if (d.do === 'keep') { S.kept = true; return draw('[data-do="next"]'); }
    if (d.do === 'next') { S.step = 1; S.view = 'flat'; return draw('[data-ok]'); }
    if (d.do === 'prev') { S.step = 0; return draw('[data-do="next"]'); }
    if (d.do === 'end') return toast(S.kase === 'notes' ? '后面是 Order created 页，这个 demo 到这里为止' : '后面是 Shipping 页，这个 demo 到这里为止');
    if (d.do === 'fix') return toast(S.flow === 'a' ? '这里会打开文件选择' : '这里会回到编辑器');
    if (d.do === 'edit') return toast('这里会回到上一页');
  });
  var h = location.hash.slice(1).split('-');
  start(CASES[h[0]] ? h[0] : 'b', h[1] || 'max');
})();
