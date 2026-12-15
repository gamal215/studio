/* استوديو جمال — الكتالوج: أنواع اللعب، الطوابِع، الأفكار، ألعاب الأركيد */
(function (g) {
  'use strict';

  /* ---------- الطوابِع (أشكال وألوان) ---------- */
  var THEMES = {
    desert: {
      name: 'غروب الصحراء', short: 'صحراء',
      sky: ['#fbe3b8', '#eda36a'], ground: '#c98a3e', groundDark: '#a26a2b',
      ink: '#3b2b1c', accent: '#ffd94a', danger: '#c2452a', hero: '#3b2b1c',
      pattern: 'dunes'
    },
    night: {
      name: 'ليل المدينة', short: 'ليل',
      sky: ['#171424', '#2b2f4a'], ground: '#3a3550', groundDark: '#262236',
      ink: '#f2eee6', accent: '#ffe93b', danger: '#e4572e', hero: '#f2eee6',
      pattern: 'stars'
    },
    oasis: {
      name: 'واحة النخل', short: 'واحة',
      sky: ['#e2f1e5', '#a9d8b5'], ground: '#2f6b3a', groundDark: '#1f4a28',
      ink: '#0f380f', accent: '#c9a227', danger: '#b9452c', hero: '#0f380f',
      pattern: 'palms'
    },
    paper: {
      name: 'ورق وحبر', short: 'ورق',
      sky: ['#f8f0dd', '#efe2c6'], ground: '#1a1a1a', groundDark: '#1a1a1a',
      ink: '#1a1a1a', accent: '#e4572e', danger: '#2e5c8a', hero: '#1a1a1a',
      pattern: 'grid'
    },
    sea: {
      name: 'بحر الغرقى', short: 'بحر',
      sky: ['#e6f4f7', '#9fd0e0'], ground: '#2e5c8a', groundDark: '#1d3f60',
      ink: '#12303f', accent: '#f2c14e', danger: '#d1495b', hero: '#12303f',
      pattern: 'waves'
    },
    sakura: {
      name: 'سماء الساكورا', short: 'ساكورا',
      sky: ['#fde8ee', '#f3c3d3'], ground: '#8a5a6a', groundDark: '#6b4352',
      ink: '#4a2b3a', accent: '#ffffff', danger: '#c2185b', hero: '#4a2b3a',
      pattern: 'petals'
    }
  };

  /* ---------- أنواع اللعب ---------- */
  var TYPES = {
    run: {
      name: 'جري وقفز', icon: '🏃',
      line: 'بتجري وتنقّز فوق العوائق',
      how: 'دوس في أي مكان على الشاشة تنقّز. دوّس مطوّل تنط أعلى.'
    },
    collect: {
      name: 'جمع عملات', icon: '🪙',
      line: 'لمّ اللي بينزل وابعد عن الشرار',
      how: 'حرّك إيدك يمين وشمال واللمّة بتتحرك معاك. خد بالك من الشرار.'
    },
    dodge: {
      name: 'تفادي', icon: '🌀',
      line: 'اتحرك وابعد عن اللي بينزل',
      how: 'حرّك إيدك يمين وشمال. أول خبطة بتخلص الجولة.'
    },
    chase: {
      name: 'مطاردة', icon: '🐦',
      line: 'الحق الهدف اللي بيهرب منك',
      how: 'حرّك إيدك ناحية الهدف لحد ما تلمسه. كل مرة بيهرب أسرع.'
    },
    memory: {
      name: 'ذاكرة', icon: '🃏',
      line: 'افتكر مكان كل كارت ووصّل الأزواج',
      how: 'دوس على كرتين. لو زيهم بيفضلوا مقلوبين، لو مختلفين بيرجعوا.'
    },
    tower: {
      name: 'تسلّق برج', icon: '🏯',
      line: 'اطلع فوق برج واقفز على المنصات',
      how: 'حرّك إيدك يمين وشمال. النطة بتحصل لوحدها لما تنزل على منصة.'
    },
    flip: {
      name: 'اقلب الجاذبية', icon: '🙃',
      line: 'بلمسة واحدة تمشي على السقف',
      how: 'دوس تنقّل بين الأرض والسقف. عدّي العوائق من الناحية الصح.'
    }
  };


  /* ---------- أيقونات مرسومة (SVG) ---------- */
  var ICONS = {
    run: '<circle cx="14.5" cy="4.8" r="2.3"/><path d="M12.6 8.4l3.2 1.9.9 4.3-3.1 1.5-2.3 4.1M12.6 8.4L8.4 10.6M13.6 16.1l3.5 3.2"/>',
    collect: '<ellipse cx="12" cy="6.6" rx="6.2" ry="2.7"/><path d="M5.8 6.6v4.2c0 1.5 2.8 2.7 6.2 2.7s6.2-1.2 6.2-2.7V6.6"/><path d="M5.8 10.8v4.2c0 1.5 2.8 2.7 6.2 2.7s6.2-1.2 6.2-2.7v-4.2"/>',
    dodge: '<path d="M12 3l7.2 3v6.1c0 4.1-3.1 7.2-7.2 9-4.1-1.8-7.2-4.9-7.2-9V6z"/><path d="M9.2 12.2l2.1 2.1 3.6-4"/>',
    chase: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3"/>',
    memory: '<rect x="3" y="5" width="7.6" height="10.4" rx="2"/><rect x="13.4" y="8.6" width="7.6" height="10.4" rx="2"/>',
    tower: '<path d="M6 21V6.4L12 3l6 3.4V21"/><path d="M6 11.6h12M6 16.6h12"/><path d="M9.6 21v-4.4h4.8V21"/>',
    flip: '<path d="M12 2.6v18.8"/><path d="M7.4 7.6L3.8 12l3.6 4.4M16.6 7.6L20.2 12l-3.6 4.4"/><circle cx="12" cy="12" r="2.2"/>'
  };
  function icon(k) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[k] || '') + '</svg>';
  }

  var TYPE_ORDER = ['run', 'collect', 'dodge', 'chase', 'memory', 'tower', 'flip'];
  var THEME_ORDER = ['desert', 'night', 'oasis', 'paper', 'sea', 'sakura'];
  var DIFFS = [
    { key: 0, name: 'هادية', mul: 0.82 },
    { key: 1, name: 'عادية', mul: 1 },
    { key: 2, name: 'سريعة', mul: 1.22 }
  ];


  /* ---------- أهداف الجولات (التدرّج) ---------- */
  var GOALS = {
    run:     { unit: 'م',     base: 80,  step: 60, verb: 'اوصل' },
    flip:    { unit: 'م',     base: 70,  step: 55, verb: 'اوصل' },
    collect: { unit: 'عملة',  base: 10,  step: 6,  verb: 'اجمع' },
    chase:   { unit: 'صيد',   base: 4,   step: 2,  verb: 'الحق' },
    dodge:   { unit: 'ثانية', base: 15,  step: 8,  verb: 'اعِش' },
    tower:   { unit: 'م',     base: 120, step: 90, verb: 'اطلع' },
    memory:  { unit: 'حركة',  base: 20,  step: -2, verb: 'خلّص في' }
  };
  function goalOf(t, lv) {
    var G = GOALS[t] || GOALS.run;
    return G.base + G.step * Math.max(0, (lv || 1) - 1);
  }
  function goalText(t, lv) {
    var G = GOALS[t] || GOALS.run;
    return G.verb + ' ' + goalOf(t, lv) + ' ' + G.unit;
  }

  /* ---------- أفكار جاهزة (دوسة واحدة تفتح الاستوديو) ---------- */
  var IDEAS = [
    { line: 'فانوس بيطير في ليل المدينة ويلم نجوم', t: 'collect', th: 'night', n: 'فانوس الليل', d: 1 },
    { line: 'غزالة بتجري في واحة والغبار وراها', t: 'chase', th: 'oasis', n: 'هرب الغزالة', d: 1 },
    { line: 'ولد بينطّ فوق حجارة طريق الملح', t: 'run', th: 'desert', n: 'طريق الملح', d: 1 },
    { line: 'سمكة صغيرة بتفادي شباك الصيادين', t: 'dodge', th: 'sea', n: 'سمكة وشبكة', d: 1 },
    { line: 'صفحة كلمات بتتقلب وتلاقي أزواجها', t: 'memory', th: 'paper', n: 'صفحة الكلمات', d: 0 },
    { line: 'قطة بتطلع برج قديم والطوب بيتناثر', t: 'tower', th: 'desert', n: 'قطة البرج', d: 1 },
    { line: 'عالم مقلوب: تمشي على السقف وتنطّ للحوش', t: 'flip', th: 'night', n: 'العالم المقلوب', d: 1 },
    { line: 'حصّالة فوانيس في بازار قديم', t: 'collect', th: 'desert', n: 'حصّالة البازار', d: 0 },
    { line: 'طالب بيهرب من الجرس قبل ما يرن', t: 'chase', th: 'paper', n: 'قبل الجرس', d: 2 },
    { line: 'شمعة في ليل طويل، خليها شغّالة لأطول وقت', t: 'dodge', th: 'night', n: 'شمعة الليل', d: 2 }
  ];

  /* ---------- ألعاب الأركيد الجاهزة ---------- */
  var ARCADE = [
    { n: 'طريق الملح', t: 'run', th: 'desert', d: 1,
      g: 'عدّاء على سبخات الملح وقت الغروب، بينطّ فوق الحجر وبيوصل لآخر الطريق' },
    { n: 'فوانيس الحوش', t: 'collect', th: 'night', d: 1,
      g: 'حوش قديم بالليل: لمّ الفوانيس اللي بتنزل وابعد عن الشرار' },
    { n: 'مطر الحجر', t: 'dodge', th: 'oasis', d: 1,
      g: 'حجر بينزل من فوق النخل، اتحرك واعيش أطول وقت' },
    { n: 'هرب الغزالة', t: 'chase', th: 'oasis', d: 1,
      g: 'غزالة بتجري في الواحة، كل ما تقرب منها بتجري أسرع' },
    { n: 'صفحة وذاكرة', t: 'memory', th: 'paper', d: 0,
      g: 'ستة أزواج من الرسومات على صفحة ورق، افتكر مكانها كلها' },
    { n: 'برج الطوب', t: 'tower', th: 'desert', d: 1,
      g: 'اطلع فوق برج طوب لحد ما تشوف السما من فوق' },
    { n: 'العالم المقلوب', t: 'flip', th: 'night', d: 1,
      g: 'جاذبية بتتقلب بلمسة: امشي على السقف وارجع للأرض قبل العائق' }
  ];

  g.CATALOG = {
    THEMES: THEMES, TYPES: TYPES, TYPE_ORDER: TYPE_ORDER, THEME_ORDER: THEME_ORDER,
    DIFFS: DIFFS, IDEAS: IDEAS, ARCADE: ARCADE, ICONS: ICONS, icon: icon, GOALS: GOALS, goalOf: goalOf, goalText: goalText
  };
})(typeof window !== 'undefined' ? window : this);
