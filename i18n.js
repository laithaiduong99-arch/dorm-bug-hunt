/* 宿舍灭虫行动 / Dorm Bug Hunt: Chinese + English strings and language switching.
   Language order: ?lang=zh|en in the URL, then the player's saved choice, then the browser language. */
(function () {
  'use strict';
  const STR = {
    zh: {
      'title': '宿舍灭虫行动',
      'sub': '十月，臭大姐顺着纱窗进宿舍了',
      'ui.langBtn': 'EN',
      'ui.langAria': 'Switch to English',
      'ui.soundOn': '音效：开',
      'ui.soundOff': '音效：关',
      'ui.areas': '选择区域',
      'ui.canvas': '宿舍场景，点虫子使用当前工具',
      'ui.tools': '工具',
      'scene.indoor': '室内',
      'scene.balcony': '阳台',
      'hud.score': '得分',
      'hud.time': '剩余秒',
      'hud.stink': '臭味值',
      'start.title': '{scene} · 60 秒清虫',
      'start.best': '本区域最高分：{n}',
      'start.rules': '没处理的虫会溜走扣分，臭味值满 100 宿舍就被熏翻了。电脑上可按 1 / 2 / 3 换工具。',
      'start.btn': '开始灭虫',
      'bug.roach': '蟑螂',
      'bug.roachHow': '贴着地面乱窜，用拖鞋拍',
      'bug.mosquito': '蚊子',
      'bug.mosquitoHow': '满屋乱飞，用电蚊拍',
      'bug.moth': '飞蛾',
      'bug.mothHow': '绕着灯泡转，用电蚊拍',
      'bug.stink': '臭大姐',
      'bug.stinkHow': '用透明胶粘走。<span class="warnline">拍它、电它都会放臭气</span>',
      'note.indoor': '上床下桌：蟑螂贴着地面跑，臭大姐爱趴在被子、窗帘和衣柜上。',
      'note.balcony': '晾着的衣服最招臭大姐，飞蛾围着灯泡转，地漏里会钻出蟑螂。',
      'tip.indoor': '<b>现实小贴士</b>：蟑螂爱躲桌底和柜子缝，垃圾当天倒，零食封口放。臭大姐别拍，用纸巾或胶带包住丢进马桶冲走。',
      'tip.balcony': '<b>现实小贴士</b>：臭大姐秋天找地方过冬，晾的衣服收进来前抖一抖。纱窗关严、地漏加盖，能挡住大半虫子。',
      'tool.slipper': '拖鞋',
      'tool.swatter': '电蚊拍',
      'tool.tape': '透明胶',
      'hide.quilt': '被子',
      'hide.wardrobe': '衣柜缝',
      'hide.curtain': '窗帘',
      'hide.tshirt': 'T恤',
      'hide.shirt': '衬衫',
      'hide.towel': '毛巾',
      'float.roachEscaped': '蟑螂溜了 -3',
      'float.bitten': '被叮了个包 -3',
      'float.hid': '钻进{place}了 -4',
      'float.mothGone': '飞蛾飞走了',
      'float.combo': ' 连击×{n}',
      'float.stinky': '好臭！-5',
      'float.roachTape': '粘不住，换拖鞋',
      'float.roachZap': '蟑螂不怕电，换拖鞋',
      'float.flySlipper': '太慢了，换电蚊拍',
      'float.flyTape': '粘不到，换电蚊拍',
      'end.title': '宿舍卫生检查单',
      'end.area': '检查区域',
      'end.roach': '拖鞋拍死蟑螂',
      'end.mosquito': '电死蚊子',
      'end.moth': '电倒飞蛾',
      'end.stink': '胶带粘走臭大姐',
      'end.squash': '拍爆臭大姐',
      'end.escaped': '放跑的虫',
      'end.total': '总分',
      'end.count': '{n} 只',
      'end.times': '{n} 次',
      'end.sentence': '{s}。',
      'end.newBest': '刷新了本区域最高分！',
      'end.best': '本区域最高 {n} 分。',
      'end.again': '再来一局',
      'end.toBalcony': '去阳台',
      'end.toIndoor': '回室内',
      'grade.excellent': '优秀',
      'grade.good': '良好',
      'grade.pass': '合格',
      'grade.fail': '不合格',
      'grade.stunkNote': '宿舍被熏翻了，赶紧开窗通风',
      'grade.excellentNote': '楼管阿姨点名表扬',
      'grade.goodNote': '干净得能直接躺',
      'grade.passNote': '还有几只漏网之虫',
      'grade.failNote': '虫子比你还活跃'
    },
    en: {
      'title': 'Dorm Bug Hunt',
      'sub': 'October: stink bugs are slipping in through the screens',
      'ui.langBtn': '中文',
      'ui.langAria': '切换到中文',
      'ui.soundOn': 'Sound: on',
      'ui.soundOff': 'Sound: off',
      'ui.areas': 'Choose an area',
      'ui.canvas': 'Dorm scene. Tap a bug to use the current tool',
      'ui.tools': 'Tools',
      'scene.indoor': 'Room',
      'scene.balcony': 'Balcony',
      'hud.score': 'Score',
      'hud.time': 'Time',
      'hud.stink': 'Stink',
      'start.title': '{scene} · 60-second sweep',
      'start.best': 'Best in this area: {n}',
      'start.rules': 'Bugs you don’t deal with get away and cost you points. If the stink meter hits 100, the whole dorm is knocked out. On a computer, press 1 / 2 / 3 to switch tools.',
      'start.btn': 'Start hunting',
      'bug.roach': 'Cockroach',
      'bug.roachHow': 'Scurries along the floor. Use the slipper',
      'bug.mosquito': 'Mosquito',
      'bug.mosquitoHow': 'Flies all over the room. Use the zapper',
      'bug.moth': 'Moth',
      'bug.mothHow': 'Circles the light bulb. Use the zapper',
      'bug.stink': 'Stink bug',
      'bug.stinkHow': 'Lift it off with tape. <span class="warnline">Swat or zap it and it lets off a stink</span>',
      'note.indoor': 'Loft bed over a desk: roaches run along the floor, and stink bugs like to sit on the quilt, the curtains and the wardrobe.',
      'note.balcony': 'Stink bugs love the drying laundry, moths circle the light bulb, and roaches crawl up out of the floor drain.',
      'tip.indoor': '<b>Real-life tip</b>: Roaches hide under desks and in cabinet cracks, so take the trash out daily and keep snacks sealed. Don’t swat stink bugs: wrap them in a tissue or tape and flush them.',
      'tip.balcony': '<b>Real-life tip</b>: In autumn, stink bugs look for somewhere to spend the winter, so shake out laundry before you bring it in. Closed screens and a covered floor drain keep most bugs out.',
      'tool.slipper': 'Slipper',
      'tool.swatter': 'Zapper',
      'tool.tape': 'Tape',
      'hide.quilt': 'quilt',
      'hide.wardrobe': 'wardrobe',
      'hide.curtain': 'curtains',
      'hide.tshirt': 'T-shirt',
      'hide.shirt': 'shirt',
      'hide.towel': 'towel',
      'float.roachEscaped': 'Roach escaped -3',
      'float.bitten': 'Bitten! -3',
      'float.hid': 'Hid in the {place} -4',
      'float.mothGone': 'Moth flew off',
      'float.combo': ' Combo ×{n}',
      'float.stinky': 'Stinky! -5',
      'float.roachTape': 'Won’t stick. Use the slipper',
      'float.roachZap': 'Zaps don’t work. Use the slipper',
      'float.flySlipper': 'Too slow. Use the zapper',
      'float.flyTape': 'Missed. Use the zapper',
      'end.title': 'Dorm Inspection Sheet',
      'end.area': 'Area inspected',
      'end.roach': 'Roaches slippered',
      'end.mosquito': 'Mosquitoes zapped',
      'end.moth': 'Moths zapped',
      'end.stink': 'Stink bugs taped',
      'end.squash': 'Stink bugs squashed',
      'end.escaped': 'Bugs that got away',
      'end.total': 'Total',
      'end.count': '{n}',
      'end.times': '{n}',
      'end.sentence': '{s}.',
      'end.newBest': ' New best for this area!',
      'end.best': ' Best here: {n}.',
      'end.again': 'Play again',
      'end.toBalcony': 'To balcony',
      'end.toIndoor': 'Back inside',
      'grade.excellent': 'Excellent',
      'grade.good': 'Good',
      'grade.pass': 'Pass',
      'grade.fail': 'Fail',
      'grade.stunkNote': 'The dorm got gassed out. Open the windows, quick',
      'grade.excellentNote': 'The dorm supervisor is praising you by name',
      'grade.goodNote': 'Clean enough to lie on the floor',
      'grade.passNote': 'A few bugs slipped through',
      'grade.failNote': 'The bugs were livelier than you'
    }
  };

  const KEY = 'dorm-bug-lang';
  const ok = l => l === 'zh' || l === 'en';
  function pick() {
    try { const q = new URLSearchParams(location.search).get('lang'); if (ok(q)) return q; } catch (e) { /* no URL API */ }
    try { const s = localStorage.getItem(KEY); if (ok(s)) return s; } catch (e) { /* storage blocked */ }
    const first = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    return /^zh/i.test(first) ? 'zh' : 'en';
  }
  let lang = pick();

  function t(key, vars) {
    let s = STR[lang][key];
    if (s == null) s = STR.zh[key];
    if (s == null) return key;
    return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
  }
  function apply() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  }
  function set(l) {
    if (!ok(l) || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* storage blocked */ }
    try { // keep a ?lang= link in step with the choice, so a reload doesn't switch back
      const u = new URL(location.href);
      if (u.searchParams.has('lang')) { u.searchParams.set('lang', l); history.replaceState(null, '', u); }
    } catch (e) { /* no URL API */ }
    apply();
    window.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }

  window.I18N = { t, set, get lang() { return lang; } };
  apply();
  const btn = document.getElementById('langBtn');
  if (btn) btn.addEventListener('click', () => set(lang === 'zh' ? 'en' : 'zh'));
})();
