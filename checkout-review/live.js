(function () {
  // [picture, title, when it shows, note]
  var DATA = [
    ['Artwork', '每个人都有', [
      ['loading-1', '正在生成', '刚打开 Review，图还没好'],
      ['plain-1', '检查通过', '没有问题。什么都没加时，只有这一步'],
      ['trim-1', '超出 trim line', '有元素超出 trim line。可以 Fix in Editor，也可以继续'],
      ['dpi-1', '分辨率不够', '有图片低于 300 DPI。可以 Fix in Editor，也可以继续'],
      ['both-1', '两个问题都有', '两条警告一起显示，图上标出位置'],
      ['double-1', 'Outside Artwork', '盒子双面印刷时，第 1 步看外面'],
      ['double-2', 'Inside Artwork', '盒子双面印刷时，第 2 步看里面']]],
    ['Dieline', '加了 add-ons 才有，加几个都只有这一步', [
      ['addons1-2', 'Zipper、Tear notch、Round hang hole、Valve', '每个 add-on 一张卡片，写位置和尺寸'],
      ['addons2-2', 'Pocket zipper、Tear notch、Euro hang hole', '换了 add-ons，卡片跟着变'],
      ['stick-2', 'Stick Pack 的 Tear notch', '位置的写法和其他袋子不一样']]],
    ['工艺 · 袋子和卷膜', '用了哪种就多哪一步', [
      ['pouch-2', 'Spot UV', '粉色标出位置'],
      ['pouch-3', 'Hot foil', '金色标出位置'],
      ['pouch-4', 'Clear window', '蓝色里留白的地方是开窗'],
      ['kraft-2', 'Clear window · Compostable 材料', '标题一样，说明文字换成 kraft paper window'],
      ['glossy-2', 'Glossy window', '蓝色里留白的地方是开窗'],
      ['metallic-2', 'Metallic effect', '蓝色里留白的地方是金属效果。What to review 第三条是 Color']]],
    ['工艺 · 盒子', '用了哪种就多哪一步。Spot UV、Hot foil 和袋子一样', [
      ['box-2', 'Emboss', '紫色标出位置'],
      ['box-3', 'PVC window', '蓝色里留白的地方是开窗', '线上写的是袋子的说明（pouch film、No cut is made），待确认'],
      ['cutout-2', 'Cut-out window', '蓝色里留白的地方是开窗', '线上写的是 covered with clear PVC film，像是 PVC window 的说明，待确认'],
      ['double-3', 'Outside - Spot UV', '盒子双面印刷时，内外的工艺分开；外面的标题前加 Outside']]],
    ['有警告时的弹窗', '全部步骤确认以后，有警告才弹', [
      ['both-2', '还没勾选', '有几类问题就有几项，按钮不能点'],
      ['both-3', '全部勾选', '按钮可以点，点了去选 Shipping']]],
    ['上传文件（线上旧版）', 'PDF 有几页就有几步，选了工艺也不会多出步骤', [
      ['old-1', 'Page 1', '四条提醒固定不变，按钮是 Confirm page'],
      ['old-2', 'Page 2', '左图和进度变，右边一样']]]
  ];
  var all = [], body = '';
  DATA.forEach(function (g) {
    body += '<section><h2>' + g[0] + '</h2><p class="when">' + g[1] + '</p><div class="shots">' + g[2].map(function (x) {
      all.push([x[0], g[0] + ' · ' + x[1]]);
      return '<figure><button data-shot="' + (all.length - 1) + '" aria-label="放大：' + x[1] + '"><img loading="lazy" src="img/live/' + x[0] + '.webp" width="2000" height="1250" alt="' + x[1] + '"></button><figcaption><b>' + x[1] + '</b><span>' + x[2] + '</span>' + (x[3] ? '<em>' + x[3] + '</em>' : '') + '</figcaption></figure>';
    }).join('') + '</div></section>';
  });
  var live = document.getElementById('live'), dlg = document.getElementById('big'), at = 0;
  live.innerHTML = '<div class="live-in"><p class="live-top">线上现在的 Review 一共 ' + all.length + ' 种画面，点图放大。在线设计的顺序是 Artwork → Dieline → 工艺，按钮都是 Confirm &amp; next。画面用网站源码（2026-12-25）和示例稿渲染。</p>' + body + '</div>';
  function show(i) {
    at = (i + all.length) % all.length;
    var img = dlg.querySelector('img');
    img.src = 'img/live/' + all[at][0] + '.webp';
    img.alt = all[at][1];
    dlg.querySelector('span').textContent = (at + 1) + ' / ' + all.length + '　' + all[at][1];
  }
  function tab(on) {
    document.body.classList.toggle('is-live', on);
    document.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.tab === 'live') === on)); });
  }
  var last = 'max';
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab],[data-shot],[data-big]');
    if (!b) { if (e.target === dlg) dlg.close(); return; }
    if (b.dataset.tab) {
      var on = b.dataset.tab === 'live';
      if (on && location.hash !== '#live') last = location.hash.slice(1) || 'max';
      history.replaceState(null, '', '#' + (on ? 'live' : last));
      tab(on);
    }
    if (b.dataset.shot) { show(+b.dataset.shot); dlg.showModal(); }
    if (b.dataset.big === 'x') dlg.close(); else if (b.dataset.big) show(at + +b.dataset.big);
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  window.addEventListener('hashchange', function () { tab(location.hash === '#live'); });
  if (window.openLive) history.replaceState(null, '', '#live');
  tab(window.openLive === true);
})();
