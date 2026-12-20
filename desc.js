/* استوديو جمال — راوتر الوصف: جملة عربية → نوع لعب + طابع + هدف */
(function (g) {
  'use strict';

  function norm(s) {
    s = String(s || '');
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, ''); /* تشكيل وتطويل */
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
         .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/گ/g, 'ك').replace(/پ/g, 'ب');
    s = s.replace(/[^\u0621-\u064A0-9a-zA-Z\s]/g, ' ');
    return s.replace(/\s+/g, ' ').trim().toLowerCase();
  }

  /* كل نوع: كلمات بالعامية والفصحى */
  var TYPE_WORDS = {
    collect: ['جمع', 'بيلم', 'لم', 'يلم', 'التقط', 'يلتقط', 'سمك', 'اسماك', 'فواكه', 'تفاح', 'نجوم', 'كنز', 'فلوس', 'عملات', 'جنيه', 'فوانيس', 'بالونات', 'حلويات', 'ورود', 'خضار', 'لقط'],
    run: ['جري', 'بيجري', 'اجري', 'سباق', 'عدو', 'يعدو', 'استعجل', 'سرعه', 'مسافه', 'ماراثون', 'عربيه', 'عربيات', 'موتوسيكل', 'قطر', 'بيقطع', 'طريق طويل', 'بتجري', 'تجري', 'بينط', 'بتنط', 'ينط', 'بيعدي', 'بتعدي', 'يجري'],
    dodge: ['تفادي', 'يتفادي', 'بيتفادي', 'اتجنب', 'يتجنب', 'يبعد', 'شرار', 'نار', 'صواريخ', 'عوائق', 'حجر', 'صخور', 'شبك', 'يمين وشمال'],
    chase: ['مطارده', 'يطارد', 'بتطارد', 'الحق', 'يلحق', 'اهرب من', 'بيهرب', 'فراشه', 'غزال', 'بيهرب مني', 'لحق', 'بتلحق', 'تلحق', 'بيلحق', 'بتجري ورا', 'ورا الفار'],
    memory: ['ذاكره', 'افتكر', 'يتذكر', 'كروت', 'ازواج', 'كارتين', 'افتكر مكان', 'مطابقه'],
    tower: ['برج', 'يتسلق', 'تسلق', 'بيتسلق', 'طلع فوق', 'منصات', 'سلالم', 'طلع فوق', 'برج عالي', 'بيتسلق برج'],
    flip: ['اقلب', 'يقلب', 'جاذبيه', 'سقف', 'معلق', 'مقلوب', 'يتعلق'],
    beat: ['ايقاع', 'مزيكا', 'طبله', 'نغم', 'لحن', 'شرطه', 'دوس في الوقت'],
    light: ['لمبات', 'لمبه', 'نور', 'كرر', 'يتكرر', 'ترتيب', 'سيمون', 'بتولع'],
    path: ['وصل', 'يوصل', 'مسار', 'انابيب', 'متاهه', 'لف', 'طريق مسدود', 'اربط'],
    tap: ['دوس بسرعه', 'فقاعات', 'بالون', 'اضرب بسرعه', 'بسرعه قبل', 'اوسم', 'هدف بيتحرك'],
    factory: ['مصنع', 'تصنيع', 'يصنع', 'صنع', 'انتاج', 'خط انتاج', 'روبوت', 'ماكينه', 'قطع غيار'],
    word: ['كلمات', 'كلمه', 'حروف', 'لغز كلمات', 'كروانورد', 'بحث عن كلمه'],
    sum: ['حساب', 'ارقام', 'رياضه', 'حسبه', 'اجمع الارقام', 'ضرب وقسمه', 'معادله'],
    road: ['مغامره', 'ممر', 'بطل', 'حراس', 'ضرب', 'معركه', 'قتال', 'حرب', 'جيش', 'اكشن', 'سيف', 'عدو امامك', 'وحوش', 'بيضرب']
  };

  var THEME_WORDS = {
    sea: ['نهر', 'نيل', 'بحر', 'سمك', 'صياد', 'صيد', 'مركب', 'فلوكه', 'موج', 'شاطي', 'بحيره', 'مياه', 'ميه', 'غرق', 'مرسي'],
    desert: ['صحرا', 'رمل', 'جمل', 'بدو', 'خيمه', 'سراب', 'ملح', 'رملاء'],
    oasis: ['واحه', 'نخل', 'تمر', 'غزال'],
    night: ['ليل', 'بالليل', 'نجوم', 'قمر', 'شارع', 'مدينه', 'فانوس', 'نيون'],
    egypt: ['فرعون', 'هرم', 'اثري', 'مصري', 'مصر القديمه', 'معبد'],
    ramadan: ['رمضان', 'سحور', 'فطور', 'عيد', 'زينه رمضان'],
    meadow: ['مزرعه', 'مزارع', 'زرع', 'حقل', 'فلاح', 'مرج', 'غنم', 'بقره', 'جنينه', 'بستان', 'ورد', 'فاكهه', 'فواكه', 'تفاح'],
    sakura: ['يابان', 'كرز', 'ساكورا', 'انمي'],
    pixel: ['اتاري', '8 بت', 'ريترو', 'قديمه'],
    neon: ['نيون', 'سايبر', 'مستقبل'],
    paper: ['ورقه', 'كتاب', 'مدرسه', 'كشكول', 'قلم'],
    tilemap: ['خريطه', 'بلاط'],
    crayon: ['اطفال', 'طفل', 'رسم', 'الوان'],
    clay: ['طين', 'صلصال'],
    festival: ['مهرجان', 'حفله', 'احتفال'],
    gameboy: ['جيم بوي', 'جيمبوي'],
    cine50: ['سينما', 'فيلم', 'نوار'],
    house: ['بيت', 'اوضه', 'مطبخ', 'غرفه', 'حجره', 'شقه', 'بيتنا', 'صالون', 'سرير', 'بلكونه', 'سلم البيت', 'اوضتي']
  };

  /* كلمات المكان بتغلب أي كلمة تانية في الطابع */
  var PLACE = ['house', 'sea', 'desert', 'oasis', 'meadow', 'egypt'];

  var KIND_WORDS = {
    cat: ['قطه', 'قط', 'بسه', 'قطة', 'قطة'],
    bird: ['طائر', 'عصفور', 'طير', 'فراشه', 'بومه'],
    fisherman: ['صياد', 'فلاح', 'راجل', 'ست'],
    robot: ['روبوت', 'الي', 'ماكينه'],
    cow: ['بقره', 'جاموسه', 'خروف', 'غنمه'],
    girl: ['بنت', 'طفله', 'ست الحبايب'],
    boy: ['ولد', 'صبي', 'طفل']
  };

  var ORDER = ['collect', 'run', 'road', 'dodge', 'chase', 'tower', 'flip', 'beat', 'light', 'path', 'tap', 'factory', 'word', 'sum', 'memory'];
  var DEFAULT_TYPE = 'run', DEFAULT_THEME = 'desert';

  function hasWord(text, w) {
    var n = norm(w);
    if (!n) return false;
    if (n.length <= 4) {
      var re = new RegExp('(^|\\s)(ال|وال|بال|فال|كال|لل|و|ب|ف|ل|ك)?' + n + '(\\s|$)');
      return re.test(text);
    }
    return text.indexOf(n) >= 0;
  }

  function score(text, words) {
    var sc = 0, hits = [];
    for (var i = 0; i < words.length; i++) {
      if (hasWord(text, words[i])) { sc += norm(words[i]).length; hits.push(words[i]); }
    }
    return { sc: sc, hits: hits };
  }

  function parse(raw) {
    var text = norm(raw);
    if (!text) return { ok: false, t: DEFAULT_TYPE, th: DEFAULT_THEME, k: '', say: 'اكتب جملة قصيرة وأنا أفهمها.', title: '', hits: [] };

    var best = null;
    ORDER.forEach(function (t) {
      var r = score(text, TYPE_WORDS[t] || []);
      if (r.sc > 0 && (!best || r.sc > best.sc)) best = { t: t, sc: r.sc, hits: r.hits };
    });

    var bestTh = null;
    Object.keys(THEME_WORDS).forEach(function (th) {
      var r = score(text, THEME_WORDS[th]);
      if (r.sc <= 0) return;
      var bonus = PLACE.indexOf(th) >= 0 ? 8 : 0;   /* المكان بيغلب */
      var total = r.sc + bonus;
      if (!bestTh || total > bestTh.sc) bestTh = { th: th, sc: total };
    });

    var bestKind = '';
    Object.keys(KIND_WORDS).forEach(function (k) {
      var r = score(text, KIND_WORDS[k]);
      if (r.sc > 0 && (!bestKind || r.sc > bestKind.sc)) bestKind = { k: k, sc: r.sc };
    });

    var ty = best ? best.t : DEFAULT_TYPE;
    var th = bestTh ? bestTh.th : DEFAULT_THEME;
    var TY = (g.CATALOG && g.CATALOG.TYPES[ty]) || { name: ty, line: '' };
    var TH = (g.CATALOG && g.CATALOG.THEMES[th]) || { name: th };

    var title = String(raw || '').replace(/^\s*(لعبه|لعبة|العب)\s+(عن|في)?\s*/i, '').trim();
    title = title.split(/\s+/).slice(0, 4).join(' ').slice(0, 26);

    var say;
    if (!best) {
      say = 'مفهمتش الوصف. اخترت لك «' + TY.name + '» — غيّرها من تحت لو مش دي.';
    } else {
      say = 'فهمت: لعبة ' + TY.name + ' في طابع ' + TH.name + ' — ' + TY.line + '.';
    }
    return { ok: !!best, t: ty, th: th, k: bestKind ? bestKind.k : '', say: say, title: title, hits: best ? best.hits : [], themeHits: bestTh ? bestTh.th : '' };
  }

  g.DESC = { parse: parse, norm: norm };
})(typeof window !== 'undefined' ? window : this);
