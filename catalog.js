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
    },

/* ---- طوابِع من مكتبة الستايلات ---- */
    brushland: { name: 'مرج الفرشاة', short: 'مرج', sky: ['#CCDCB8', '#a2c8ba'], ground: '#578a8e', groundDark: '#3d6163', ink: '#0d0c0b', accent: '#193539', danger: '#c2452a', hero: '#0d0c0b', pattern: 'palms' },
    soundoffury: { name: 'صمت الغضب', short: 'صمت', sky: ['#14100F', '#624d3e'], ground: '#5c483a', groundDark: '#403229', ink: '#f4eadd', accent: '#E8A33C', danger: '#c2452a', hero: '#f4eadd', pattern: 'dunes' },
    ink: { name: 'ميدان الحبر', short: 'حبر', sky: ['#EDE7DA', '#dbdbcf'], ground: '#818583', groundDark: '#5a5d5c', ink: '#0d0c0b', accent: '#3a311e', danger: '#c2452a', hero: '#0d0c0b', pattern: 'dunes' },
    noir: { name: 'نوار', short: 'نوار', sky: ['#08080C', '#13131c'], ground: '#12121a', groundDark: '#0d0d12', ink: '#D7FF3B', accent: '#D7FF3B', danger: '#c2452a', hero: '#D7FF3B', pattern: 'stars' },
    fishing: { name: 'ميناء الصيد', short: 'مرفأ', sky: ['#EAF6EF', '#9be2d0'], ground: '#5b977b', groundDark: '#406a56', ink: '#110f0c', accent: '#1b3a32', danger: '#c2452a', hero: '#110f0c', pattern: 'waves' },
    animecel: { name: 'أنمي', short: 'أنمي', sky: ['#FFE9B0', '#ffd094'], ground: '#a67c65', groundDark: '#745747', ink: '#0d0c0b', accent: '#3d2d20', danger: '#c2452a', hero: '#0d0c0b', pattern: 'dunes' },
    pixel: { name: 'بكسل', short: 'بكسل', sky: ['#C84C0C', '#508305'], ground: '#5a7f05', groundDark: '#3f5904', ink: '#fdf8f0', accent: '#FCD800', danger: '#c2452a', hero: '#fdf8f0', pattern: 'dunes' },
    flat: { name: 'فيكتور مسطّح', short: 'مسطّح', sky: ['#F5F0E6', '#86d7d0'], ground: '#2192a5', groundDark: '#176674', ink: '#0d0c0b', accent: '#3d310b', danger: '#c2452a', hero: '#0d0c0b', pattern: 'dunes' },
    neon: { name: 'سايبربنك نيون', short: 'نيون', sky: ['#0A0616', '#9d1e5a'], ground: '#911c55', groundDark: '#66143c', ink: '#ffef77', accent: '#FFE93B', danger: '#c2452a', hero: '#ffef77', pattern: 'stars' },
    gouache: { name: 'جوانش', short: 'جوانش', sky: ['#F2E8D5', '#c0ccc2'], ground: '#809f94', groundDark: '#5a6f68', ink: '#11110f', accent: '#52432d', danger: '#c2452a', hero: '#11110f', pattern: 'dunes' },
    steampunk: { name: 'ستيم بنك', short: 'بخار', sky: ['#3A2A1E', '#46655c'], ground: '#456057', groundDark: '#30433d', ink: '#fdf7eb', accent: '#d0af79', danger: '#c2452a', hero: '#fdf7eb', pattern: 'dunes' },
    crayon: { name: 'كرايون أطفال', short: 'كرايون', sky: ['#FFFDF5', '#bfdeb0'], ground: '#67834f', groundDark: '#485c37', ink: '#0d0c0b', accent: '#322610', danger: '#c2452a', hero: '#0d0c0b', pattern: 'dunes' },
    witchbrook: { name: 'شتا القرية', short: 'شتا', sky: ['#342B31', '#7a7a86'], ground: '#74747f', groundDark: '#515159', ink: '#fdf8f0', accent: '#f4d8a6', danger: '#c2452a', hero: '#fdf8f0', pattern: 'palms' },
    flatnight: { name: 'ليل مسطّح', short: 'ليل مسطّح', sky: ['#071229', '#5f3e31'], ground: '#583a31', groundDark: '#3e2922', ink: '#F1F4F4', accent: '#cc9062', danger: '#c2452a', hero: '#F1F4F4', pattern: 'stars' },
    clay: { name: 'طين', short: 'طين', sky: ['#3A2E2A', '#63705b'], ground: '#5f6a57', groundDark: '#424a3d', ink: '#fff8f0', accent: '#FFE9C9', danger: '#c2452a', hero: '#fff8f0', pattern: 'dunes' },
    festival: { name: 'مهرجان', short: 'مهرجان', sky: ['#1A1030', '#822640'], ground: '#7a243e', groundDark: '#55192b', ink: '#F2E6C8', accent: '#D9B24C', danger: '#c2452a', hero: '#F2E6C8', pattern: 'dunes' },
    gameboy: { name: 'جيم بوي', short: 'جيم بوي', sky: ['#0F380F', '#597e0f'], ground: '#53780f', groundDark: '#3a540a', ink: '#fdf8f0', accent: '#c8d875', danger: '#c2452a', hero: '#fdf8f0', pattern: 'dunes' },
    cine50: { name: 'سينما خمسينات', short: 'سينما', sky: ['#2A2018', '#893626'], ground: '#813425', groundDark: '#5a241a', ink: '#f4ead8', accent: '#E8B23C', danger: '#c2452a', hero: '#f4ead8', pattern: 'stars' },
    egypt: { name: 'مصري قديم', short: 'مصر', sky: ['#241C14', '#875e2d'], ground: '#7f582b', groundDark: '#593e1e', ink: '#fdf7ec', accent: '#e0b361', danger: '#c2452a', hero: '#fdf7ec', pattern: 'dunes' },
    callig: { name: 'بوستر خط', short: 'خط', sky: ['#15120E', '#5b5040'], ground: '#554b3c', groundDark: '#3c342a', ink: '#F3EDE1', accent: '#d68d84', danger: '#c2452a', hero: '#F3EDE1', pattern: 'grid' },
    album: { name: 'غلاف ألبوم', short: 'ألبوم', sky: ['#F5EFE2', '#eed08f'], ground: '#8d8448', groundDark: '#635c32', ink: '#0d0c0b', accent: '#372c14', danger: '#c2452a', hero: '#0d0c0b', pattern: 'dunes' },
    ramadan: { name: 'بوستر رمضان', short: 'رمضان', sky: ['#061A14', '#7b6c1f'], ground: '#71651e', groundDark: '#4f4715', ink: '#fdf8f0', accent: '#dbbf6a', danger: '#c2452a', hero: '#fdf8f0', pattern: 'dunes' },

    /* ---- طوابِع جديدة من المكتبة ---- */
    meadow: { name: 'مرج نهار', short: 'مروج', sky: ['#D5DBD7', '#b8bf9b'], ground: '#9b6e4a', groundDark: '#6c4d34', ink: '#0d0c0b', accent: '#47191a', danger: '#c2452a', hero: '#0d0c0b', pattern: 'palms' },
    neonracer: { name: 'سباق نيون ليلي', short: 'سباق', sky: ['#040A14', '#9b3a34'], ground: '#8e3632', groundDark: '#632623', ink: '#fdf5d5', accent: '#FDE047', danger: '#c2452a', hero: '#fdf5d5', pattern: 'stars' },
    cineposter: { name: 'ملصق سينما', short: 'ملصق', sky: ['#0E0C0B', '#453e39'], ground: '#413a35', groundDark: '#2e2925', ink: '#EDE3CE', accent: '#C9A227', danger: '#c2452a', hero: '#EDE3CE', pattern: 'grid' },
    brandguide: { name: 'دليل هوية', short: 'هوية', sky: ['#101010', '#7f681e'], ground: '#76601d', groundDark: '#534314', ink: '#fcf7ef', accent: '#d9bc62', danger: '#c2452a', hero: '#fcf7ef', pattern: 'grid' },
    restprofile: { name: 'بروفايل مطعم', short: 'مطعم', sky: ['#0F2A22', '#5c756b'], ground: '#556f65', groundDark: '#3c4e47', ink: '#fdf8f0', accent: '#dfc679', danger: '#c2452a', hero: '#fdf8f0', pattern: 'grid' },
    tilemap: { name: 'خريطة 16-bit', short: 'خريطة', sky: ['#040807', '#263627'], ground: '#233224', groundDark: '#182319', ink: '#b5cba2', accent: '#82AA6C', danger: '#c2452a', hero: '#b5cba2', pattern: 'dunes' },
    pastelpalace: { name: 'قصر باستيل', short: 'باستيل', sky: ['#ECEDEE', '#dcdee4'], ground: '#bebfc1', groundDark: '#858687', ink: '#2d2c29', accent: '#785866', danger: '#c2452a', hero: '#2d2c29', pattern: 'palms' },
    animehud: { name: 'HUD أنمي', short: 'هود', sky: ['#4E2F1B', '#445f7d'], ground: '#455b75', groundDark: '#304052', ink: '#fcf7ef', accent: '#E8A33D', danger: '#c2452a', hero: '#fcf7ef', pattern: 'grid' },
    elattar: { name: 'العطار', short: 'عطار', sky: ['#251114', '#7f4f3a'], ground: '#784a37', groundDark: '#543426', ink: '#faf7ef', accent: '#c3aca5', danger: '#c2452a', hero: '#faf7ef', pattern: 'palms' },

    /* ---- طوابِع من دفعة المكتبة الجديدة ---- */
    persia: { name: 'بلاد فارس', short: 'فارس', sky: ['#4D483B', '#727567'], ground: '#57584e', groundDark: '#3d3e37', ink: '#fdf8f0', accent: '#EEF1E6', danger: '#c2452a', hero: '#fdf8f0', pattern: 'dunes' },
    beadline: { name: 'خرز نيون', short: 'خرز', sky: ['#10121E', '#686b77'], ground: '#616370', groundDark: '#44454e', ink: '#fdfbf4', accent: '#00DEB7', danger: '#c2452a', hero: '#fdfbf4', pattern: 'stars' },
    bauhaus: { name: 'باوهاوس', short: 'باوهاوس', sky: ['#161514', '#807d78'], ground: '#5d5b57', groundDark: '#41403d', ink: '#fdf8f0', accent: '#EFC12F', danger: '#c2452a', hero: '#fdf8f0', pattern: 'grid' },
    matisse: { name: 'ماتيس', short: 'قصاصات', sky: ['#1D4FB8', '#3b79ce'], ground: '#2c5c9f', groundDark: '#1f406f', ink: '#fdf8f0', accent: '#EFC12F', danger: '#c2452a', hero: '#fdf8f0', pattern: 'grid' },
    neonnr: { name: 'سباق ليلي', short: 'مطر', sky: ['#0B151F', '#1b2232'], ground: '#192130', groundDark: '#121722', ink: '#F2A93B', accent: '#F2A93B', danger: '#c2452a', hero: '#F2A93B', pattern: 'stars' },
    avatar: { name: 'كحلي كهربي', short: 'كحلي', sky: ['#0C111B', '#1f2c3e'], ground: '#1d2a3b', groundDark: '#141d29', ink: '#bfbbb4', accent: '#7a8187', danger: '#c2452a', hero: '#bfbbb4', pattern: 'grid' },
    house: { name: 'بيت', short: 'بيت', sky: ['#F3E3C8', '#E3C7A0'], ground: '#B98A5E', groundDark: '#8A6242', ink: '#3A2A1C', accent: '#D9773F', danger: '#B4482F', hero: '#3A2A1C', pattern: 'grid' },
    lineart: { name: 'خط نهار', short: 'خط2', sky: ['#0D1017', '#887c72'], ground: '#625a53', groundDark: '#453f3a', ink: '#fdf8f0', accent: '#E8DBCB', danger: '#c2452a', hero: '#fdf8f0', pattern: 'dunes' }
  };

  /* ---------- أنواع اللعب ---------- */
  var TYPES = {
    run: {
      name: 'جري وقفز', icon: '🏃',
      line: 'بتجري وتنقّز فوق العوائق',
      how: 'دوس في أي مكان على الشاشة تنقّز. دوّس مطوّل تنطّ أعلى.'
    },
    collect: {
      name: 'جمع عملات', icon: '🪙',
      line: 'لمّ اللي بينزل وابعد عن الشرار',
      how: 'حرّك إيدك يمين وشمال، والشخصية بتتحرك معاك. خد بالك من الشرار.'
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
      how: 'دوس على كرتين. لو زي بعض بيفضلوا مقلوبين، ولو مختلفين بيرجعوا.'
    },
    tower: {
      name: 'تسلّق برج', icon: '🏯',
      line: 'اطلع فوق برج واقفز على المنصات',
      how: 'حرّك إيدك يمين وشمال. النطة بتحصل لوحدها لما تنزل على منصة.'
    },
    flip: {
      name: 'اقلب الجاذبية', icon: '🙃',
      line: 'بلمسة واحدة تمشي على السقف',
      how: 'دوس تنقّل بين الأرض والسقف. فوّت العوائق من الناحية الصح.'
    },
    beat: {
      name: 'إيقاع', icon: '🥁',
      line: 'دوس في اللحظة اللي الشرطة فيها على المنطقة',
      how: 'الشرطة بتلف على الشريط. دوس وهي جوه المنطقة الفاتحة. تلات دوسات غلط بتخلّص الجولة.'
    },
    light: {
      name: 'نور', icon: '💡',
      line: 'شوف اللمبات بتولّع بأي ترتيب وكرّره',
      how: 'أربع لمبات بتولّع واحدة ورا التانية. دوس عليهم بنفس الترتيب. كل جولة بتزيد لمبة، وغلطة واحدة بتخلّص الجولة.'
    },
    path: {
      name: 'طريق', icon: '🧩',
      line: 'لف القطع ووصّل الخط من الأول لآخره',
      how: 'دوس على أي قطعة تلفها ربع لفة. وصّل الخط لحد ما يوصل من البداية للنهاية. مفيش وقت، خد راحتك.'
    },
    tap: {
      name: 'برق', icon: '⚡',
      line: 'دوس على النور قبل ما يختفي',
      how: 'النور بيظهر في حتة عشوائية وبيختفي بسرعة. دوس عليه بسرعة. الدوسة على الفاضي أو النور اللي بيختفي بياخد قلب.'
    },
    factory: {
      name: 'مصنع', icon: '⚙️',
      line: 'صنّع وطوّر لحد ما المصنع يمشي لوحده',
      how: 'دوس «صنّع» تجمع قطع. لما تجمع كفاية دوس «طوّر» فيزيد الإنتاج لوحده. اختار امتى تجمع وامتى تطوّر.'
    },
    word: {
      name: 'كلمة', icon: '🔤',
      line: 'رتّب الحروف وكوّن الكلمة من التلميح',
      how: 'التلميح فوق والحروف متفرقة تحت. دوس على الحروف بالترتيب الصح. لو غلطت الشاشة بترجّع، وتقدر تمسح وتبدأ من جديد.'
    },
    road: {
      name: 'مغامرة طريق', icon: '🗺️',
      line: 'ممر طويل، حاجات بتلمّها بإيدك، وحراس في سكتك',
      how: 'امشي بالأسهم على الشمال، واضرب ✊ أي حد يوقف في سكتك، والرول ↻ بيفوتك من الخبطة.'
    },
    sum: {
      name: 'حسبة', icon: '🔢',
      line: 'وصّل لمجموع الهدف بالقطع اللي معاك',
      how: 'الهدف مكتوب فوق. دوس على الأرقام لحد ما مجموعهم يساوي الهدف بالظبط. لو زوّدت، المجموع بيرجع من الأول.'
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
    path: '<path d="M4 8.5h5.2a2.6 2.6 0 0 1 2.6 2.6v1.8a2.6 2.6 0 0 0 2.6 2.6H20"/><circle cx="4" cy="8.5" r="1.9"/><circle cx="20" cy="15.5" r="1.9"/>',
    tap: '<path d="M13.4 2.6L5 13.4h5.4L9.8 21.4l8.6-11h-5.4z"/>',
    word: '<path d="M4 6.6h6.4M7.2 6.6v11.2M4 17.8h6.4"/><path d="M14.2 11.4h5.6M17 11.4v6.4M14.6 17.8h4.8"/>',
    sum: '<path d="M4.5 9.4h6M4.5 14.2h6"/><path d="M17.4 5.6v7.2M13.8 9.2h7.2"/>',
    factory: '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.9v2.6M12 18.5v2.6M2.9 12h2.6M18.5 12h2.6M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M18.4 5.6l-1.9 1.9M7.5 16.5l-1.9 1.9"/>',
    light: '<path d="M9.4 17.6h5.2"/><path d="M10.2 20.6h3.6"/><path d="M12 3.2a6.1 6.1 0 0 0-3.6 11c.6.4.9 1 .9 1.7v.1h5.4v-.1c0-.7.3-1.3.9-1.7A6.1 6.1 0 0 0 12 3.2z"/>',
    beat: '<circle cx="8.6" cy="16.4" r="3.5"/><circle cx="17.4" cy="14" r="2.9"/><path d="M12.1 16.4V5.2l8.2-1.9v10.7"/>',
    flip: '<path d="M12 2.6v18.8"/><path d="M7.4 7.6L3.8 12l3.6 4.4M16.6 7.6L20.2 12l-3.6 4.4"/><circle cx="12" cy="12" r="2.2"/>'
  };
  function icon(k) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[k] || '') + '</svg>';
  }

  var TYPE_ORDER = ['run', 'collect', 'dodge', 'chase', 'memory', 'tower', 'flip', 'beat', 'light', 'path', 'tap', 'factory', 'word', 'sum', 'road'];
  var THEME_ORDER = ['desert', 'night', 'oasis', 'paper', 'sea', 'sakura',
    'brushland', 'soundoffury', 'ink', 'noir', 'fishing', 'animecel', 'pixel', 'flat', 'neon', 'gouache', 'steampunk', 'crayon', 'witchbrook', 'flatnight', 'clay', 'festival', 'gameboy', 'cine50', 'egypt', 'callig', 'album', 'ramadan',
    'meadow', 'neonracer', 'cineposter', 'brandguide', 'restprofile', 'tilemap', 'pastelpalace', 'animehud', 'elattar',
    'persia', 'beadline', 'bauhaus', 'matisse', 'neonnr', 'avatar', 'lineart', 'house'];
  var DIFFS = [
    { key: 0, name: 'هادية', mul: 0.82 },
    { key: 1, name: 'عادية', mul: 1 },
    { key: 2, name: 'سريعة', mul: 1.22 }
  ];


  /* ---------- أهداف الجولات (التدرّج) ---------- */
  var GOALS = {
    run:     { unit: 'م',     base: 80,  step: 60, verb: 'أوصل لـ' },
    flip:    { unit: 'م',     base: 70,  step: 55, verb: 'أوصل لـ' },
    collect: { unit: 'عملة',  base: 10,  step: 6,  verb: 'اجمع' },
    chase:   { unit: 'هدف',   base: 4,   step: 2,  verb: 'الحق' },
    dodge:   { unit: 'ثانية', base: 15,  step: 8,  verb: 'اعِش' },
    tower:   { unit: 'م',     base: 120, step: 90, verb: 'اطلع لـ' },
    memory:  { unit: 'حركة',  base: 20,  step: -2, verb: 'خلّص في' },
    beat:    { unit: 'ضربة صح', base: 8, step: 5,  verb: 'خد' },
    light:   { unit: 'نغمات', base: 5, step: 3,  verb: 'كرّر' },
    path:    { unit: 'طريق', base: 2, step: 1,  verb: 'وصّل' },
    tap:     { unit: 'هدف', base: 8, step: 5,  verb: 'دوس' },
    factory: { unit: 'قطعة', base: 40, step: 25, verb: 'صنّع' },
    word:    { unit: 'كلمات', base: 4, step: 2,  verb: 'حلّ' },
    sum:     { unit: 'حسبة', base: 4, step: 2,  verb: 'اعمل' },
    road:    { unit: 'قطع', base: 9, step: 5,  verb: 'لمّ' }
  };
  /* الطابع بيغيّر اللي بيتجمع والكلمة */
  var THEME_GOALS = {
    sea: { collect: { unit: 'سمكة', verb: 'اشبك' } }
  };
  function goalMeta(t, th) {
    var G = GOALS[t] || GOALS.run;
    var o = (THEME_GOALS[th] || {})[t];
    return { unit: (o && o.unit) || G.unit, verb: (o && o.verb) || G.verb, base: G.base, step: G.step };
  }
  function goalOf(t, lv, th) {
    var G = goalMeta(t, th);
    return G.base + G.step * Math.max(0, (lv || 1) - 1);
  }
  function goalText(t, lv, th) {
    var G = goalMeta(t, th);
    return G.verb + ' ' + goalOf(t, lv, th) + ' ' + G.unit;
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
    { line: 'شمعة في ليل طويل، خليها شغّالة لأطول وقت', t: 'dodge', th: 'night', n: 'شمعة الليل', d: 2 },
    { line: 'طبل في فرح شعبي، دوس على الإيقاع', t: 'beat', th: 'festival', n: 'طبل الفرح', d: 1 },
    { line: 'لمبات بتولّع في ليل البلد، كرّر الترتيب', t: 'light', th: 'night', n: 'نور الليل', d: 1 },
    { line: 'خط مياه قديم في المدينة، لف القطع ووصّله', t: 'path', th: 'egypt', n: 'خط المياه', d: 1 },
    { line: 'لمعة برق في سما مغربية، دوس عليها بسرعة', t: 'tap', th: 'neonracer', n: 'لمعة برق', d: 1 },
    { line: 'ورشة صغيرة بتكبر شوية بشوية', t: 'factory', th: 'brandguide', n: 'ورشة صغيرة', d: 1 },
    { line: 'حروف مبعترة على الورق، رتّبها كلمة', t: 'word', th: 'paper', n: 'حروف مبعترة', d: 1 },
    { line: 'أرقام على الطاولة، وصّل للمجموع الصح', t: 'sum', th: 'bauhaus', n: 'مجموع بالظبط', d: 1 }
  ];

  /* ---------- ألعاب الأركيد الجاهزة ---------- */
  var ARCADE = [
    { n: 'مغامرة طريق', t: 'road', th: 'desert', d: 1,
      g: 'ممر طويل، لمّ القطع واضرب اللي يقف في سكتك' },
    { n: 'فوانيس الحوش', t: 'collect', th: 'night', d: 1,
      g: 'حوش بالليل: لمّ الفوانيس وابعد عن الشرار' },
    { n: 'طريق الملح', t: 'run', th: 'desert', d: 1,
      g: 'جري على الملح وقت الغروب، نطّ فوق الحجر' },
    { n: 'هرب الغزالة', t: 'chase', th: 'oasis', d: 1,
      g: 'غزالة في الواحة، كل ما تقرب تجري أسرع' },
    { n: 'برج الطوب', t: 'tower', th: 'desert', d: 1,
      g: 'اطلع فوق برج الطوب لحد السما' },
    { n: 'صفحة وذاكرة', t: 'memory', th: 'paper', d: 0,
      g: 'ستة أزواج على صفحة ورق، افتكر مكانها' },
    { n: 'مطر الحجر', t: 'dodge', th: 'oasis', d: 1,
      g: 'حجر بينزل من النخل، اتحرك وعِيش أطول' },
    { n: 'العالم المقلوب', t: 'flip', th: 'night', d: 1,
      g: 'الجاذبية بتتقلب: امشي على السقف' },
    { n: 'طبل الفرح', t: 'beat', th: 'festival', d: 1,
      g: 'الشرطة بتلف على الشريط: دوس في اللحظة الصح' },
    { n: 'نور الليل', t: 'light', th: 'night', d: 1,
      g: 'أربع لمبات بتولّع بالترتيب: كرّره زي ما شفته' },
    { n: 'خط المياه', t: 'path', th: 'egypt', d: 1,
      g: 'لف القطع ووصّل الخط من أوله لآخره' },
    { n: 'لمعة برق', t: 'tap', th: 'neonracer', d: 1,
      g: 'النور بيظهر ويختفي: دوس عليه قبل ما يروح' },
    { n: 'ورشة صغيرة', t: 'factory', th: 'brandguide', d: 1,
      g: 'صنّع وطوّر لحد ما الورشة تمشي لوحدها' },
    { n: 'حروف مبعترة', t: 'word', th: 'paper', d: 1,
      g: 'تلميح صغير وحروف متفرقة: كوّن الكلمة' },
    { n: 'مجموع بالظبط', t: 'sum', th: 'bauhaus', d: 1,
      g: 'دوس على الأرقام لحد ما المجموع يساوي الهدف' }
  ];

  g.CATALOG = {
    THEMES: THEMES, TYPES: TYPES, TYPE_ORDER: TYPE_ORDER, THEME_ORDER: THEME_ORDER,
    DIFFS: DIFFS, IDEAS: IDEAS, ARCADE: ARCADE, ICONS: ICONS, icon: icon, GOALS: GOALS, goalOf: goalOf, goalText: goalText, goalMeta: goalMeta
  };
})(typeof window !== 'undefined' ? window : this);
