(function () {
  var $ = function (s) { return document.querySelector(s); };
  var CASES = [['max', '普通情况'], ['checking', '检查中'], ['trim', '超出 trim line'], ['dpi', '分辨率不够'], ['size', '尺寸对不上'], ['pages', '多页 PDF'], ['none', '没有 add-ons 和工艺'], ['notes', '有 Notes']];
  var BAD = ['trim', 'dpi', 'size'];
  var FIN = {
    'spot-uv': ['Spot UV', 'Check the Spot UV areas in your file. Fine lines may not print clearly.'],
    'hot-foil': ['Hot foil', 'Check the foil areas in your file. Thin lines may not stamp cleanly.']
  };
  var SHIP = [['Standard', '', 'Jan 27 – Feb 5', 0], ['Priority', '10 days sooner', 'Jan 20 – Jan 26', 26], ['Express', '3 weeks sooner', 'Jan 11 – Jan 15', 73]];
  var S;
  function start(kase) {
    if (!CASES.some(function (c) { return c[0] === kase; })) kase = 'max';
    S = { kase: kase, step: 0, view: 'flat', scroll: 0, kept: false, done: [], open: null, ship: 0 };
    S.open = (cards()[0] || {}).id || null;
    history.replaceState(null, '', '#' + kase);
    draw();
  }
  function steps() { return ['Artwork'].concat(cards().length ? ['Review'] : [], S.kase === 'notes' ? ['Confirmation'] : ['Shipping', 'Payment']); }
  function here() { return steps()[S.step]; }
  function go(n) { // jump from the bar: earlier steps count as finished
    if (n > 0) S.kept = true;
    if (steps()[n] !== 'Review' && n > 0) { S.done = cards().map(function (c) { return c.id; }); S.open = null; }
    S.step = n; S.view = 'flat'; draw();
  }
  function row(a, b) { return '<div class="row"><span>' + a + '</span><span>' + b + '</span></div>'; }
  function fins() { return S.kase === 'none' ? [] : Object.keys(FIN); }
  function cards() {
    if (S.kase === 'none') return [];
    return [{ id: 'dieline', title: 'Dieline', side: '2 add-ons', body: row('Standard zipper', 'Included') + row('Tear notch', 'Included') }]
      .concat(fins().map(function (f) { return { id: f, title: FIN[f][0], side: '', body: FIN[f][1] }; }));
  }
  function tick(k) { return '<span class="tick ' + k + '" aria-hidden="true">' + (k === 'done' ? '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7l2.7 2.7L10.5 4"/></svg>' : k === 'bad' ? '!' : '') + '</span>'; }
  var chev = '<svg class="chev" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#6b6b66" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  function check(key, title, good, badTitle, body, keep) {
    var k = S.kase;
    if (k === 'checking') return '<section class="card"><div class="top">' + tick('wait') + '<b>' + title + '</b><span class="mute">Checking…</span></div></section>';
    if (k !== key || (key === 'size' && S.kept)) return '<section class="card"><div class="top">' + tick('done') + '<b>' + title + '</b><span class="mute">' + good + '</span></div></section>';
    return '<section class="card issue"><div class="top">' + tick('bad') + '<b>' + badTitle + '</b>' + (S.kept ? '<span class="mute">Kept</span>' : '') + '</div><div class="body"><div>' + body + '</div>' +
      (S.kept ? '' : '<div class="acts"><button class="sec" data-do="fix">Replace file</button><button class="sec" data-do="keep">' + keep + '</button></div>') + '</div></section>';
  }
  function details() {
    return '<section class="details"><h3>Product details</h3>' + row('Product', 'Stand-Up Pouch') + row('Size', '6 × 9 × 3 in') + row('Quantity', '1,000 units') + row('Material', 'Classic · Matte') + row('Printing', 'Full color, 3-side') +
      (S.kase === 'none' ? '' : row('Add-ons', 'Standard zipper, Tear notch') + row('Finishes', fins().map(function (x) { return FIN[x][0]; }).join(', '))) +
      (S.kase === 'notes' ? row('Your notes', 'Match the green to Pantone 3308 C') : '') + '</section>';
  }
  function artwork() {
    var bad = BAD.indexOf(S.kase) > -1, later = ' If you keep it, we may contact you before printing.';
    var st = S.kase === 'checking' ? '' : bad && !S.kept ? '<span class="state warn">1 issue</span>' : bad && S.kase !== 'size' ? '<span class="state mute">Kept</span>' : '<span class="state ok">Passed</span>';
    return '<div class="head"><h2>Artwork</h2>' + st + '</div>' +
      check('trim', 'Trim line', 'Artwork inside', 'Artwork past the trim line', 'It may not fully show.' + later, 'Keep it') +
      check('dpi', 'Image resolution', '300 DPI or higher', 'Image resolution is low', 'It may look blurry.' + later, 'Keep it') +
      check('size', 'Size', '6 × 9 × 3 in', 'Size doesn’t match', row('Your file says', '6 × 8 × 3 in') + row('Your dieline measures', '6 × 9 × 3 in'), 'Use 6 × 9 × 3 in') + details();
  }
  function shipping() {
    return '<div class="head"><h2>Shipping</h2></div><div class="ships" role="radiogroup" aria-label="Shipping">' + SHIP.map(function (s, i) {
      return '<button class="card ship' + (S.ship === i ? ' open' : '') + '" role="radio" aria-checked="' + (S.ship === i) + '" data-ship="' + i + '"><span><b>' + s[0] + '</b>' + (s[1] ? '<em>' + s[1] + '</em>' : '') + '<small>Arrives ' + s[2] + '</small></span><strong class="' + (s[3] ? '' : 'ok') + '">' + (s[3] ? '$' + s[3] + '.00' : 'Free') + '</strong></button>';
    }).join('') + '</div>' + details();
  }
  function total() { return '$' + (612 + SHIP[S.ship][3]) + '.00'; }
  function result() {
    return S.kase === 'notes'
      ? '<section class="result"><h2>Order created. We’re confirming your price.</h2><p>Our team is reviewing your notes. We’ll email your final price within 24 hours. You won’t be charged until you see it and pay.</p><ol><li>We review your notes</li><li>You get your final price by email</li><li>Choose shipping and pay from Orders to start production</li></ol><div class="order"><span>Order #DB196ABF<br><b>Estimate $560–$680</b></span><button class="pri" data-do="view">View Details</button></div></section>'
      : '<section class="result"><h2>Finish paying in the new tab</h2><p>This page updates when your payment goes through.</p><div class="order"><span>Order #DB196ABF<br><b>' + total() + '</b></span><button class="pri" data-do="pay">Open payment page</button></div><p class="mute">You can also pay later from Orders.</p></section>';
  }
  function review() {
    var cs = cards();
    return '<div class="head"><h2>Review</h2><span class="mute" aria-live="polite">' + S.done.length + ' of ' + cs.length + '</span></div>' + cs.map(function (c) {
      var ok = S.done.indexOf(c.id) > -1, on = S.open === c.id, bad = false;
      return '<section class="card' + (bad ? ' issue' + (on ? ' is-open' : '') : on ? ' open' : '') + '"><button class="top" data-open="' + c.id + '" aria-expanded="' + on + '">' + tick(ok ? 'done' : bad ? 'bad' : '') + '<b>' + c.title + '</b><span class="' + (bad ? 'state warn' : 'mute') + '">' + c.side + '</span>' + chev + '</button>' +
        (on ? '<div class="body"><div>' + c.body + '</div>' + (ok ? '' : '<div class="acts">' + '<button class="sec" data-ok="' + c.id + '">' + 'Confirm' + '</button></div>') + '</div>' : '') + '</section>';
    }).join('');
  }
  function picture() {
    var bad = S.kase === 'trim';
    if (S.view !== 'flat') return '3d-' + (bad ? 'issue' : S.kase === 'none' ? 'plain' : 'upload') + '-' + S.view;
    return bad ? 'upload-issue' : 'upload-1';
  }
  function seg() {
    var b = function (attr, v, t, on) { return '<button ' + attr + '="' + v + '" aria-pressed="' + on + '">' + t + '</button>'; };
    return '<div class="seg"><div>' + [['inflated', 'Filled'], ['opened', 'Opened'], ['flat', 'Flat proof']].map(function (x) { return b('data-view', x[0], x[1], S.view === x[0]); }).join('') + '</div>' + '</div>';
  }
  function pages() {
    return '<div class="pages" tabindex="0" role="region" aria-label="Flat proof, 2 pages">' + [1, 2].map(function (n) { return '<div class="split"><span>Page ' + n + '</span></div><img src="img/upload-' + n + '.webp" width="1384" height="1220" alt="Flat proof, page ' + n + '">'; }).join('') + '</div>';
  }
  function draw(focus) {
    var old = $('.pages'); if (old) S.scroll = old.scrollTop;
    var st = steps(), h = here(), notes = S.kase === 'notes', last = h === 'Payment' || h === 'Confirmation', p = picture(), three = p.indexOf('3d-') === 0;
    var stuck = h === 'Artwork' ? S.kase === 'checking' || (BAD.indexOf(S.kase) > -1 && !S.kept) : h === 'Review' && S.done.length < cards().length;
    var next = st[S.step + 1], cta = next === 'Review' ? 'Continue to review' : next === 'Confirmation' ? 'Submit order' : next === 'Shipping' ? 'Select shipping' : 'Continue to payment';
    $('#steps').innerHTML = st.map(function (l, i) { return '<button data-go="' + i + '" aria-pressed="' + (S.step === i) + '">' + (l === 'Confirmation' ? 'Order created' : l) + '</button>'; }).join('');
    $('#cases').innerHTML = CASES.map(function (c) { return '<button data-case="' + c[0] + '" aria-pressed="' + (S.kase === c[0]) + '">' + c[1] + '</button>'; }).join('');
    $('#app').className = last ? 'last' : '';
    $('#app').innerHTML = '<button class="back" data-do="edit"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 10H3m5-5l-5 5 5 5"/></svg>' + (last ? 'Back to orders' : 'Back to editing') + '</button>' +
      '<ol class="steps">' + st.map(function (l, i) { return '<li class="' + (i <= S.step ? 'on' : '') + '"' + (i === S.step ? ' aria-current="step"' : '') + '><i>' + (i < S.step ? '✓' : i + 1) + '</i>' + l + '</li>'; }).join('') + '</ol>' +
      (last ? result() : '<main class="stage">' + (S.kase === 'pages' && !three ? pages() : '<div class="pic' + (three ? '' : ' flat') + '"><img src="img/' + p + '.webp" alt="' + (three ? '3D pouch preview' : 'Flat proof of the pouch') + '"></div>') + seg() + '</main>' +
      '<aside class="panel"><div class="scroll">' + (h === 'Artwork' ? artwork() : h === 'Review' ? review() : shipping()) + '</div><div class="foot"><div class="price"><span class="mute">' + (notes ? 'Estimate · final price to be confirmed' : h === 'Shipping' ? 'Total' : '1,000 units') + '</span><b>' + (notes ? '$560–$680' : h === 'Shipping' ? total() : '$612.00') + '</b>' + (cta === 'Submit order' ? '<span class="mute">You won’t be charged yet.</span>' : '') + '</div>' +
      (S.step ? '<button class="sec" data-do="prev">Back</button>' : '') + '<button class="pri" data-do="next"' + (stuck ? ' disabled' : '') + '>' + cta + '</button></div></aside>');
    if ($('.pages')) $('.pages').scrollTop = S.scroll;
    if (focus) { var el = $(focus); if (el) el.focus({ preventScroll: true }); }
  }
  var timer;
  function toast(t) { var e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(timer); timer = setTimeout(function () { e.className = ''; }, 2200); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
    if (d.case) return start(d.case);
    if (d.go) return go(+d.go);
    if (d.ship) { S.ship = +d.ship; return draw('[data-ship="' + d.ship + '"]'); }
    if (d.view) { S.view = d.view; return draw('[data-view="' + d.view + '"]'); }
    if (d.open) { S.open = S.open === d.open ? null : d.open; return draw('[data-open="' + d.open + '"]'); }
    if (d.ok) { S.done.push(d.ok); var n = cards().filter(function (c) { return S.done.indexOf(c.id) < 0; })[0]; S.open = n ? n.id : null; return draw(n ? '[data-ok="' + n.id + '"]' : '[data-do="next"]'); }
    if (d.do === 'keep') { S.kept = true; return draw('[data-do="next"]'); }
    if (d.do === 'next') { S.step++; S.view = 'flat'; return draw('[data-ok], [data-ship], .result .pri'); }
    if (d.do === 'prev') { S.step--; return draw('[data-do="next"]'); }
    if (d.do === 'fix') return toast('这里会打开文件选择');
    if (d.do === 'edit') return toast('这里会离开这几步');
    if (d.do === 'pay') return toast('这里会打开付款页');
    if (d.do === 'view') return toast('这里会打开 My Orders 里的订单');
  });
  start(location.hash.slice(1).split('-').pop());
})();
