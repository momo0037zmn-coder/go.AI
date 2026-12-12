/* ============================================================
   يام — بنوك الأسئلة ومولّد الرياضيات
   ============================================================ */
(function (global) {
  "use strict";

  /* ---------- توليد مسائل حسابية ---------- */
  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[rand(0, arr.length - 1)]; }

  function makeMathQuestion(level, type) {
    let q, a;
    if (level === "easy") {
      const op = pick(["+", "-", "×"]);
      const x = rand(2, 20), y = op === "×" ? rand(2, 9) : rand(1, 19);
      q = `${x} ${op} ${y}`;
      a = op === "+" ? x + y : op === "-" ? x - y : x * y;
    } else if (level === "medium") {
      const kind = pick(["mix", "two-op", "word"]);
      if (kind === "mix") {
        const x = rand(4, 15), y = rand(4, 15), z = rand(2, 9);
        q = `${x} × ${y} + ${z}`;
        a = x * y + z;
      } else if (kind === "two-op") {
        const x = rand(12, 60), y = rand(4, 9), z = rand(2, 8);
        q = `${x} + ${y} × ${z}`;
        a = x + y * z;
      } else {
        const price = rand(5, 40), qty = rand(3, 12), paid = rand(50, 400);
        q = `اشترى متجر ${qty} قطعة، سعر القطعة ${price} ر.س، ودفع المبلغ ${paid} ر.س. كم الباقي؟`;
        const total = price * qty;
        a = paid - total;
      }
    } else {
      const kind = pick(["paren", "div", "geo", "pct"]);
      if (kind === "paren") {
        const x = rand(6, 30), y = rand(2, 9), z = rand(3, 12), sub = rand(2, 10);
        q = `(${x} + ${y}) × ${z} − ${sub}`;
        a = (x + y) * z - sub;
      } else if (kind === "div") {
        const div = rand(3, 12), ans = rand(4, 25);
        q = `س ÷ ${div} = ${ans}، فما قيمة س؟`;
        a = div * ans;
      } else if (kind === "geo") {
        const l = rand(5, 20), w = rand(3, 15);
        q = `مساحة مستطيل طوله ${l} سم وعرضه ${w} سم هي:`;
        a = l * w;
      } else {
        const base = pick([50, 80, 100, 120, 200, 240]);
        const pct = pick([10, 15, 20, 25, 30, 50]);
        q = `أوجد ${pct}٪ من ${base}`;
        a = (base * pct) / 100;
      }
    }
    return { q, a, unit: unitFor(q) };
  }

  function unitFor(q) {
    if (/ر\.س|اشترى|المبلغ|الباقي/.test(q)) return " ر.س";
    if (/مساحة/.test(q)) return " سم²";
    return "";
  }

  /* ---------- بنوك الأسئلة (اختيار من متعدد + صح/خطأ) ---------- */
  const BANK = {
    science: [
      { q: "ما العضو المسؤول عن ضخّ الدم في الجسم؟", o: ["الكبد", "القلب", "الرئة", "المعدة"], a: 1, t: "tf", tf: false, exp: "القلب هو العضلة المسؤولة عن ضخّ الدم عبر الجسم." },
      { q: "أي الغازات يحتاجه النبات في عملية البناء الضوئي؟", o: ["الأكسجين", "النيتروجين", "ثاني أكسيد الكربون", "الهيدروجين"], a: 2, t: "tf", tf: false, exp: "النبات يمتص ثاني أكسيد الكربون لإنتاج الغذاء والغذاء." },
      { q: "ما أصغر وحدة بنائية في الجسم؟", o: ["العضو", "النسيج", "الخلية", "النوع"], a: 2, t: "tf", tf: false, exp: "الخلية هي الوحدة البناء الأساسية لجميع الكائنات الحية." },
      { q: "كوكبنا هو الكوكب الثالث من الشمس.", tf: true, exp: "الترتيب: عطارد، الزهرة، الأرض، المريخ…" },
      { q: "الماء يغلي عند 100 درجة مئوية في مستوى سطح البحر.", tf: true, exp: "صحيح، نقطة الغليان 100°م عند مستوى سطح البحر." },
      { q: "الصوت أسرع من الضوء في الهواء.", tf: false, exp: "خاطئ؛ الضوء أسرع بكثير من الصوت." },
      { q: "أي مما يلي مادة صلبة؟", o: ["الهواء", "الماء", "الحديد", "البخار"], a: 2, t: "tf", tf: false, exp: "الحديد مادة صلبة، والباقي غازات أو سوائل." },
      { q: "ماذا نسمي عملية تحوّل الماء إلى بخار؟", o: ["التكاثف", "التبخّر", "التكثّف", "التجمّد"], a: 1, t: "tf", tf: false, exp: "التبخّر هو تحول السائل إلى غاز." },
      { q: "الدماغ جزء من الجهاز العصبي.", tf: true, exp: "نعم، الدماغ مركز الجهاز العصبي." },
      { q: "التمثيل الغذائي يحدث في جميع خلايا الجسم.", tf: true, exp: "كل خلية تقوم بعملية الأيض لتحويل الغذاء إلى طاقة." },
      { q: "أي عضو يُصفّي الدم ويتخلّص من الفضلات؟", o: ["الرئتان", "الكلى", "المعدة", "الطحال"], a: 1, t: "tf", tf: false, exp: "الكليتان تنقّيان الدم وتنتجان البول." },
      { q: "المخلوقات القادرة على صنع غذائها بنفسها تُسمّى:", o: ["مستهلِكة", "متحوِّلة", "منتِجة", "متحلِّلة"], a: 2, t: "tf", tf: false, exp: "الكائنات المنتِجة مثل النباتات تصنع غذاءها بالبناء الضوئي." },
      { q: "الطبقات الخارجية للأرض تُسمّى:", o: ["النواة", "القشرة", "الوشاح", "الغلاف"], a: 1, t: "tf", tf: false, exp: "القشرة هي الطبقة الخارجية الصلبة للأرض." },
      { q: "الغزلان حيوانات لاحمة.", tf: false, exp: "خاطئ؛ الغزلان عاشبة تتغذى على النباتات." },
    ],
    arabic: [
      { q: "ما جمع كلمة «كتاب»؟", o: ["كتابون", "كتب", "كاتب", "مكاتب"], a: 1, t: "tf", tf: false, exp: "جمع «كتاب» على وزن «أفعال» هو «كتب»." },
      { q: "«محمدٌ» في جملة: محمدٌ يقرأُ الدرسَ — إعرابها:", o: ["فاعل مرفوع", "مفعول منصوب", "مضاف إليه", "مبتدأ"], a: 0, t: "tf", tf: false, exp: "محمد مرفوع بالضمّة لأنه فاعل للفعل «يقرأ»." },
      { q: "كلمة «استقبال» على وزن:", o: ["فعّال", "فعّال", "استفعال", "انفعال"], a: 2, t: "tf", tf: false, exp: "«استقبال» من وزن «استفعال»." },
      { q: "الجملة «العلمُ نورٌ» جملة اسمية.", tf: true, exp: "بدأت باسم (العلم) وخبرها (نور) — اسمية." },
      { q: "«إنّ» حرف نفي.", tf: false, exp: "خاطئ؛ «إنّ» حرف توكيد ونصب ينصب المبتدأ ويرفع الخبر." },
      { q: "ما مرادف كلمة «فرِح»؟", o: ["حزين", "سعيد", "غاضب", "متعب"], a: 1, t: "tf", tf: false, exp: "المرادف هو «سعيد»." },
      { q: "نوع الأسلوب في: «هل من خيرٍ من الله؟»", o: ["استفهام", "نداء", "تعجب", "قصر"], a: 0, t: "tf", tf: false, exp: "سؤال بـ«هل» يُفهم كتعجب وثناء." },
      { q: "«سيّدُ» جمعها:", o: ["سادة", "سيّدون", "سيّدان", "سِياد"], a: 0, t: "tf", tf: false, exp: "جمع «سيّد» جمع تكسير هو «سادة»." },
      { q: "التشبيه تشتمل عليه أداة ومشبّه ومشبّه به.", tf: true, exp: "أمثلة: العلمُ كالنورِ (أداة: كال، مشبّه: العلم، مشبّه به: النور)." },
      { q: "«لا» الناهية تدخل على المضارع وتنصبه.", tf: true, exp: "مثل: لا تكسلْ — المضارع منصوب بالسكون." },
      { q: "أي الكلمات مبنية على السكون دائمًا؟", o: ["أنت", "نحن", "هَنَّ", "هم"], a: 2, t: "tf", tf: false, exp: "«هَنَّ» مبني على السكون في محل رفع مبتدأ." },
      { q: "الطباق هو:", o: ["جمع بين المعنى وضدّه", "تشبيه بلا أداة", "تقديم وتأخير", "تكرار لفظ"], a: 0, t: "tf", tf: false, exp: "مثل: «يُحيي ويُميت» — جمع بين المعنى وضدّه." },
    ],
    english: [
      { q: "What is the plural of “child”?", o: ["childs", "children", "childrens", "childes"], a: 1, t: "tf", tf: false, exp: "“Child” has the irregular plural “children”." },
      { q: "Choose the correct form: She ___ to school every day.", o: ["go", "goes", "going", "gone"], a: 1, t: "tf", tf: false, exp: "Third person singular in present simple takes “-es”." },
      { q: "The opposite of “expensive” is:", o: ["costly", "cheap", "rich", "valuable"], a: 1, t: "tf", tf: false, exp: "“Cheap” is the antonym of “expensive”." },
      { q: "“Yesterday” is used with the past simple tense.", tf: true, exp: "Correct — “Yesterday” signals the past simple." },
      { q: "He is ___ honest man.", o: ["a", "an", "the", "—"], a: 1, t: "tf", tf: false, exp: "“Honest” starts with a vowel sound → “an”." },
      { q: "What is the past tense of “write”?", o: ["writed", "wrote", "written", "writing"], a: 1, t: "tf", tf: false, exp: "Irregular verb: write → wrote → written." },
      { q: "A “library” is a place where we:", o: ["buy food", "borrow books", "see doctors", "watch films"], a: 1, t: "tf", tf: false, exp: "A library lends books." },
      { q: "“The sun rises in the east.” is always true.", tf: true, exp: "A general truth — present simple is used." },
      { q: "Choose: I have lived here ___ 2015.", o: ["for", "since", "from", "at"], a: 1, t: "tf", tf: false, exp: "Use “since” with a point in time (2015)." },
      { q: "The comparative of “good” is:", o: ["gooder", "more good", "better", "best"], a: 2, t: "tf", tf: false, exp: "Irregular: good → better → best." },
      { q: "“Beautiful” means:", o: ["قبيح", "جميل", "شجاع", "ذكي"], a: 1, t: "tf", tf: false, exp: "Beautiful = جميل." },
      { q: "We use “an” before words starting with a consonant sound.", tf: false, exp: "False — we use “a” before consonant sounds." },
    ],
    islamic: [
      { q: "كم عدد أركان الإسلام؟", o: ["أربعة", "خمسة", "ستة", "سبعة"], a: 1, t: "tf", tf: false, exp: "الشهادتان، الصلاة، الزكاة، الصوم، الحج." },
      { q: "الزكاة فرض على:", o: ["الفقراء فقط", "المسلم القادر", "الصغار", "غير المسلمين"], a: 1, t: "tf", tf: false, exp: "تجب الزكاة على المسلم البالغ المالك للنصاب." },
      { q: "عدد ركعات صلاة المغرب:", o: ["ثلاث", "أربع", "ركعتان", "خمس"], a: 0, t: "tf", tf: false, exp: "المغرب ثلاث ركعات." },
      { q: "الصيام فرض في شهر رمضان.", tf: true, exp: "قال تعالى: «كُتِبَ عَلَيْكُمُ الصِّيَامُ»." },
      { q: "القبلة الأولى للمسلمين هي المسجد الحرام.", tf: false, exp: "القبلة الأولى كانت المسجد الأقصى، ثم حُوّلت إلى الكعبة." },
      { q: "من هو خاتم الأنبياء؟", o: ["موسى", "عيسى", "محمد ﷺ", "إبراهيم"], a: 2, t: "tf", tf: false, exp: "محمد ﷺ خاتم الأنبياء والمرسلين." },
      { q: "الحج يُؤدّى في أي شهر؟", o: ["رمضان", "شعبان", "المحرّم/ذو الحجة", "صفر"], a: 2, t: "tf", tf: false, exp: "أيام الحج في شهر ذي الحجة." },
      { q: "الوضوء واجب قبل كل صلاة.", tf: true, exp: "الوضوء شرط لصحة الصلاة." },
      { q: "سورة الفاتحة عدد آياتها سبع.", tf: true, exp: "الفاتحة سبع آيات، وهي أم الكتاب." },
      { q: "أيّ هذه من فضائل ليالي رمضان؟", o: ["ليلة القدر", "ليلة النصف من شعبان", "ليلة الجمعة", "ليلة العيد"], a: 0, t: "tf", tf: false, exp: "ليلة القدر خير من ألف شهر." },
      { q: "الصوم يشمل:", o: ["الإمساك عن الطعام والشراب ونواهيه", "الإمساك عن الكلام فقط", "النوم فقط", "الصلاة فقط"], a: 0, t: "tf", tf: false, exp: "الصوم الإمساك عن المفطرات بنية العبادة." },
      { q: "الصديق وأبو بكر رضي الله عنه لقّبه النبي بـ:", o: ["ذو النورين", "الصديق", "الفاروق", "سيّد الشهداء"], a: 1, t: "tf", tf: false, exp: "لُقّب أبو بكر بالصديق." },
    ],
    social: [
      { q: "ما عاصمة المملكة العربية السعودية؟", o: ["جدة", "الرياض", "مكة", "الدمام"], a: 1, t: "tf", tf: false, exp: "الرياض هي العاصمة." },
      { q: "أكبر بحر في العالم هو:", o: ["البحر الأحمر", "المحيط الهادئ", "المحيط الأطلسي", "البحر المتوسط"], a: 1, t: "tf", tf: false, exp: "المحيط الهادئ هو الأكبر مساحةً." },
      { q: "الصحراء الكبرى تقع في قارة:", o: ["آسيا", "أفريقيا", "أوروبا", "أستراليا"], a: 1, t: "tf", tf: false, exp: "الصحراء الكبرى في شمال أفريقيا." },
      { q: "قارة آسيا هي أكبر قارات العالم مساحةً.", tf: true, exp: "آسيا الأكبر، تليها أفريقيا." },
      { q: "نهر النيل يقع في أمريكا الجنوبية.", tf: false, exp: "خاطئ؛ النيل في قارة أفريقيا." },
      { q: "من أشهر روّاد الفضاء العرب؟", o: ["منى ناصر", "سلمان بن حمد", "فيصل بن سعود", "نادل"], a: 0, t: "tf", tf: false, exp: "منى ناصر أول امرأة خليجية تصل الفضاء." },
      { q: "بلاد الرافدين تقع في:", o: ["الصين", "العراق", "مصر", "الهند"], a: 1, t: "tf", tf: false, exp: "بلاد الرافدين (دجلة والفرات) في العراق." },
      { q: "أقصر نهر في العالم هو النيل.", tf: false, exp: "خاطئ؛ النيل من أطول الأنهار، والأقصر هو نهر الروم في مونتانا." },
      { q: "قارة أنتاركتيكا تشتهر بـ:", o: ["الغابات", "الجليد", "الصحراء", "المروج"], a: 1, t: "tf", tf: false, exp: "أنتاركتيكا قارة الجليد والبرد القارس." },
      { q: "المملكة العربية السعودية أُسّست رسمياً عام:", o: ["1902م", "1925م", "1932م", "1945م"], a: 2, t: "tf", tf: false, exp: "أُعلن توحيد المملكة العربية السعودية في 23 سبتمبر 1932م على يد الملك عبدالعزيز." },
      { q: "أكبر دولة عربية مساحةً هي:", o: ["السعودية", "الجزائر", "مصر", "السودان"], a: 1, t: "tf", tf: false, exp: "الجزائر أكبر دولة عربية، والسعودية الثانية." },
      { q: "العلم الوطني السعودي مكتوب عليه:", o: ["الله أكبر", "بسم الله", "لا إله إلا الله", "الوحدة"], a: 0, t: "tf", tf: false, exp: "شعارنا: لا إله إلا الله محمد رسول الله (والعلم عليه: الله أكبر)." },
    ],
  };

  /* توليد سؤال من البنك حسب النوع المطلوب */
  function tfForm(item) {
    return {
      text: item.q,
      type: "tf",
      answer: item.tf ? "صح" : "خطأ",
      options: ["صح", "خطأ"],
      chosen: item.tf ? 0 : 1,
      exp: item.exp || "",
    };
  }
  function mcqForm(item) {
    if (item.o === undefined) return tfForm(item);
    return {
      text: item.q,
      type: "mcq",
      options: item.o,
      chosen: item.a,
      answer: item.o[item.a],
      exp: item.exp || "",
    };
  }
  /* تحويل سؤال اختيار من متعدد إلى صح/خطأ بعبارات مشتقة */
  function mcqAsTf(item) {
    const correct = item.o[item.a];
    const wrongs = item.o.filter((_, i) => i !== item.a);
    const isTrue = wrongs.length === 0 || Math.random() < 0.5;
    const shown = isTrue ? correct : pick(wrongs);
    return {
      text: `صح أم خطأ؟ الإجابة الصحيحة لسؤال «${item.q}» هي: ${shown}`,
      type: "tf",
      answer: isTrue ? "صح" : "خطأ",
      options: ["صح", "خطأ"],
      chosen: isTrue ? 0 : 1,
      exp: item.exp || `الإجابة الصحيحة: ${correct}`,
    };
  }
  function bankQuestion(subject, type) {
    const pool = BANK[subject] || BANK.science;
    const item = pick(pool);
    const isPureTf = item.o === undefined;
    const wantTf = type === "tf" || (type === "mixed" && Math.random() < 0.5);
    if (wantTf) return isPureTf ? tfForm(item) : mcqAsTf(item);
    return mcqForm(item);
  }

  /* ---------- بنوك أسئلة الرسم ---------- */
  const DRAW_BANK = {
    science: [
      { text: "ارسم مخططًا مبسّطًا للخلية وسمّ ثلاثة أجزاء رئيسية فيها.", model: "مخطط صحيح مع تسمية: نواة، سيتوبلازم، غشاء (أو جدار خلوي)." },
      { text: "ارسم سلسلة غذائية من ثلاث درجات وسمّ دور كل عضو.", model: "مثل: عشب ← أرنب ← ثعلب، مع تسمية منتج/مستهلك." },
      { text: "ارسم مراحل الدورة المائية مرتّبة وسمّ اسم كل مرحلة.", model: "تبخّر ← تكاثف ← هطول مع اتجاه الأسهم." },
      { text: "ارسم شكل القلب وسهمًا يوضّح اتجاه تدفّق الدم.", model: "شكل مقبول مع سهم من الأذين إلى البطين." },
      { text: "ارسم شمسًا وكرة أرضيًا وسهمًا يوضّح سبب الليل والنهار.", model: "دوران الأرض حول محورها مع تسمية محور الدوران." },
    ],
    arabic: [
      { text: "اكتب جملةً اسميةً ثم ارسم رسمًا توضيحيًا يعبّر عن معناها.", model: "جملة صحيحة + رسم مرتبط بالمعنى." },
      { text: "ارسم جدولًا ثنائيًا يوضّح الفرق بين الطبق والجناس مع مثال لكلٍّ.", model: "جدول منظّم بمثال صحيح لكل نوع." },
      { text: "ارسم شكلًا يوضّح معنى «العلمُ نورٌ» بأسلوبك.", model: "رسم رمزي مناسب مع تسمية بسيطة." },
      { text: "ارسم جدول تصريف للفعل «كَتَبَ» (ماضٍ – مضارع – أمر).", model: "كتب / يكتب / اكتب داخل جدول." },
    ],
    english: [
      { text: "Draw your family and label three members in English.", model: "Drawing with correct labels: father, mother, brother/sister…" },
      { text: "Draw a clock showing 7:30 and write the time in English.", model: "Correct hands + “seven thirty” or “half past seven”." },
      { text: "Draw symbols for sunny, rainy and snowy weather and label them.", model: "Three symbols, correctly labeled." },
      { text: "Draw your classroom and label four objects in English.", model: "Objects like door, window, desk, board — correctly labeled." },
    ],
    islamic: [
      { text: "ارسم واجبات الوضوء بالترتيب وسمّ كل خطوة.", model: "خطوات مرقّمة تبدأ بغسل الوجه وتنتهي بالمسح على الرجلين." },
      { text: "ارسم مخططًا يوضّح أركان الإسلام الخمسة.", model: "خمسة فروع معنونة صحيحة." },
      { text: "ارسم الكعبة المشرّفة وحولها طائفين وسمّ الطواف.", model: "رسم مناسب مع تسمية الطواف والصفا والمروة." },
      { text: "ارسم جدولًا لمواقيت الصلاة الخمسة وسمّ كل صلاة.", model: "الفجر، الظهر، العصر، المغرب، العشاء." },
    ],
    social: [
      { text: "ارسم خريطة المملكة العربية السعودية وحدّد فيها موقع العاصمة الرياض.", model: "خريطة مقبولة + نقطة معقولة في الوسط مع تسمية." },
      { text: "ارسم مخططًا دائريًا لقارات العالم الخمس وسمّها.", model: "خمس قارات معنونة بشكل صحيح." },
      { text: "ارسم ثلاث درجات تضاريس: سهل، تل، جبل — وسمّ كلًّا منها.", model: "ثلاثة أشكال مرسومة ومسمّاة." },
      { text: "ارسم علم المملكة واكتب تحته شعارها.", model: "الشعار: لا إله إلا الله محمد رسول الله + الله أكبر." },
    ],
  };

  /* ---------- بنوك أسئلة الكتابة (مقالي) ---------- */
  const ESSAY_BANK = {
    math: [
      { text: "اشرح بأسلوبك الفرق بين الجمع والضرب، مع مثال واقعي لكل منهما.", model: "شرح صحيح + مثال مثل: 7+3=10 و 3×4=12." },
      { text: "اكتب ثلاث خطوات تتحقق بها من صحة ناتج مسألة رياضية.", model: "ثلاث خطوات مثل: إعادة الحساب، تقدير النطاق، الحل بالطريقة العكسية." },
      { text: "اكتب فقرة قصيرة توضّح فيها كيف تستخدم الرياضيات في حياتك اليومية.", model: "فقرة مترابطة فيها مثال من التسوق أو الطبخ أو المسافات." },
    ],
    science: [
      { text: "اشرح بأسلوبك كيف تصنع النباتات غذاءها.", model: "البناء الضوئي: ماء + ثاني أكسيد الكربون + ضوء → غذاء + أكسجين." },
      { text: "فسّر حدوث الليل والنهار بإيجاز.", model: "دوران الأرض حول محورها كل 24 ساعة." },
      { text: "اشرح فائدة الجهاز المناعي مع مثال.", model: "يقاوم الممرضات مثل فيروس الزكام ويجعل الجسم أقوى." },
      { text: "كيف ينتقل الدم من القلب إلى أجزاء الجسم؟ اشرح باختصار.", model: "الشرايين تنقله من البطين إلى أنحاء الجسم ثم تعيده الأوردة." },
    ],
    arabic: [
      { text: "اكتب فقرة من خمسة أسطر عن أهمية القراءة في حياة الطالب.", model: "فقرة مترابطة: مقدمة، عرض، خاتمة." },
      { text: "اشرح الفرق بين الطبق والجناس مع مثال لكل منهما.", model: "الطبق: جمع بين المعنى وضدّه. الجناس: تشابه لفظي بين كلمتين مختلفتين." },
      { text: "اشرح بخطوات كيف تعرّب اسمًا منصوبًا في جملة، مع مثال.", model: "تحديد الموقع ثم العامل ثم نوع الإعراب + مثال صحيح." },
      { text: "اكتب إجابة سؤال: ما فائدة الاجتهاد في دراسة اللغة؟", model: "إجابة مترابطة تذكر الفوائد مثل الدقة والبلاغة." },
    ],
    english: [
      { text: "Write six sentences about your daily routine.", model: "Six grammatically correct sentences with suitable tense." },
      { text: "Write a short paragraph about your best friend.", model: "4–5 correct sentences describing appearance/personality." },
      { text: "Explain the difference between “a” and “an” with examples.", model: "a + consonant sound, an + vowel sound, with examples." },
      { text: "Write five sentences about what you did last weekend.", model: "Five correct past-simple sentences." },
    ],
    islamic: [
      { text: "اشرح بأسلوبك فضل صلاة الفجر.", model: "إجابة مترابطة تذكر أنها مشهودة وفضل السكينة والقبول." },
      { text: "ما الفرق بين الزكاة والصدقة؟ اشرح مع مثال.", model: "الزكاة: فرض بمقدار محدد في المال. الصدقة: تطوّع بحسب الاستطاعة." },
      { text: "اكتب فقرة عن أهمية الصلاة في حياة المسلم.", model: "فقرة تربط الصلاة بذكر الله والسكينة وانتظام اليوم." },
      { text: "لماذا نأمر بالصلاة في أوقاتها؟ فسّر بإيجاز.", model: "لأجل الطاعة والانتظام وذكر الله في جماعة المسلمين." },
    ],
    social: [
      { text: "اشرح أهمية الموقع الجغرافي للمملكة العربية السعودية.", model: "موقع بين قارتين، قرب الممرات البحرية، ووقوع الحرمين الشريفين." },
      { text: "اكتب فقرة عن دور المملكة في العالم الإسلامي.", model: "خدمة الحرمين، الدبلوماسية الإسلامية، الدعوة إلى السلام." },
      { text: "لماذا تُعدّ دراسة الجغرافيا مهمة لفهم المجتمعات؟", model: "لأنها تفسّر أثر المناخ والموارد على حياة الناس وأنشطتهم." },
      { text: "صف باختصار مناخ المملكة في فصلي الربيع والخريف.", model: "اعتدال نسبي في أغلب المناطق مع اختلاف حسب المنطقة." },
    ],
  };

  /* ---------- مولّدات الرسم والكتابة للرياضيات ---------- */
  function mathDrawQuestion(level) {
    const kinds = level === "easy" ? ["line", "square", "circle"]
      : level === "medium" ? ["line", "rect", "square", "fraction", "circle"]
      : ["rect", "tri", "circle", "fraction"];
    const kind = pick(kinds);
    if (kind === "line") {
      const y = pick([10, 20, 50, 100]);
      const x = rand(1, y - 1);
      return { text: `ارسم خطًا للأعداد وحدّد عليه العدد ${x} على مقياس من 0 إلى ${y}.`, type: "draw", answer: `نقطة في الموضع الصحيح (${x} من ${y}).`, lines: 0 };
    }
    if (kind === "square") {
      const s = rand(3, 12);
      return { text: `ارسم مربعًا طول ضلعه ${s} سم واكتب مساحته تحت الشكل.`, type: "draw", answer: `${s * s} سم²`, lines: 0 };
    }
    if (kind === "rect") {
      const l = rand(5, 20), w = rand(3, 12);
      return { text: `ارسم مستطيلاً طوله ${l} سم وعرضه ${w} سم، ثم اكتب محيطه.`, type: "draw", answer: `${2 * (l + w)} سم`, lines: 0 };
    }
    if (kind === "fraction") {
      const d = pick([4, 6, 8]);
      return { text: `ارسم دائرة وقسّمها إلى ${d} أجزاء متساوية وظلّل جزأين.`, type: "draw", answer: `الظلالة = 2/${d}`, lines: 0 };
    }
    if (kind === "tri") {
      const t = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      return { text: `ارسم مثلثًا قائمًا ضلعاه القائمان ${t[0]} و${t[1]} سم، واكتب طول الوتر.`, type: "draw", answer: `${t[2]} سم`, lines: 0 };
    }
    const r = rand(3, 10);
    return { text: `ارسم دائرة نصف قطرها ${r} سم، وسمّ مركزها ونصف قطرها.`, type: "draw", answer: `تسمية صحيحة: نصف القطر = ${r} سم.`, lines: 0 };
  }

  function mathEssayQuestion(level) {
    if (level !== "easy" && Math.random() < 0.55) {
      const a = rand(2, 6), s = rand(2, 10), b = rand(1, 9);
      const c = a * s + b;
      return { text: `اشرح خطوات حل المعادلة: ${a}س + ${b} = ${c}، ثم اكتب قيمة س.`, type: "essay", answer: `س = ${s} (اطرح ${b} من الطرفين ثم اقسم على ${a}).`, lines: 4 };
    }
    const it = pick(ESSAY_BANK.math);
    return { text: it.text, type: "essay", answer: it.model, lines: 4 };
  }

  function drawFromBank(subject) {
    const pool = DRAW_BANK[subject] || DRAW_BANK.science;
    const it = pick(pool);
    return { text: it.text, type: "draw", answer: it.model, lines: 0 };
  }
  function essayFromBank(subject) {
    const pool = ESSAY_BANK[subject] || ESSAY_BANK.science;
    const it = pick(pool);
    return { text: it.text, type: "essay", answer: it.model, lines: 4 };
  }

  /* ---------- تجميع سؤال الرياضيات حسب النوع ---------- */
  function mathForm(mq, t) {
    if (t === "tf") {
      const truth = Math.random() < 0.5;
      return {
        text: `صح أم خطأ؟ «الناتج الصحيح للمسألة: ${mq.q} هو ${truth ? mq.a : mq.a + 1}»`,
        type: "tf",
        answer: truth ? "صح" : "خطأ",
        options: ["صح", "خطأ"],
        chosen: truth ? 0 : 1,
        exp: `الناتج الصحيح: ${mq.q} = ${mq.a}${mq.unit}`,
      };
    }
    const opts4 = new Set([mq.a]);
    let guard = 0;
    while (opts4.size < 4 && guard < 40) {
      const delta = rand(1, Math.max(4, Math.round(Math.abs(mq.a) * 0.3) + 2));
      opts4.add(Math.random() < 0.5 ? mq.a + delta : mq.a - delta);
      guard++;
    }
    const arr = Array.from(opts4).sort(() => Math.random() - 0.5);
    return {
      text: `احسب: ${mq.q}`,
      type: "mcq",
      options: arr.map((n) => `${n}${mq.unit}`),
      chosen: arr.indexOf(mq.a),
      answer: `${mq.a}${mq.unit}`,
      exp: `الحل: ${mq.q} = ${mq.a}${mq.unit}`,
    };
  }

  function questionOfType(subject, level, t) {
    if (subject === "math") {
      if (t === "draw") return mathDrawQuestion(level);
      if (t === "essay") return mathEssayQuestion(level);
      return mathForm(makeMathQuestion(level, t), t);
    }
    if (t === "draw") return drawFromBank(subject);
    if (t === "essay") return essayFromBank(subject);
    return bankQuestion(subject, t);
  }

  function buildExam(opts) {
    const { subject, level, count, type } = opts;
    const questions = [];
    const used = new Set();
    for (let i = 0; i < count; i++) {
      const t = type === "mixed" ? pick(["mcq", "tf", "draw", "essay"]) : type;
      let q = questionOfType(subject, level, t);
      let guard = 0;
      while (used.has(q.text) && guard < 30) {
        q = questionOfType(subject, level, t);
        guard++;
      }
      used.add(q.text);
      questions.push(q);
    }
    return questions;
  }

  /* ---------- محرّك إجابات المساعد ---------- */
  function evaluateMath(input) {
    // يدعم: أرقام عربية/هندية، × ÷ * / + - ( )، ^ ، نسب مئوية بسيطة
    let s = input
      .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
      .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
      .replace(/[×✕✖]/g, "*")
      .replace(/[÷÷]/g, "/")
      .replace(/،|٬/g, "")
      .replace(/=/g, "")
      .trim();

    if (!/^[\d\s+\-*/().^%]+$/.test(s)) return null;
    if (!/\d/.test(s) || !/[+\-*/^%]/.test(s)) return null;
    if (s.length > 120) return null;

    s = s.replace(/\^/g, "**").replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
    try {
      // eslint-disable-next-line no-new-func
      const val = Function('"use strict"; return (' + s + ")")();
      if (typeof val !== "number" || !isFinite(val)) return null;
      return Math.abs(val) < 1e12 ? Math.round(val * 1e6) / 1e6 : null;
    } catch (e) {
      return null;
    }
  }

  const KNOWLEDGE = [
    {
      keys: ["دورة المائية", "دورة الماء", "التبخر والتكثف"],
      answer:
        "💧 الدورة المائية خطواتها:\n" +
        "• التبخّر: الشمس تسخّن مياه البحار والأنهار فتتحول إلى بخار.\n" +
        "• النتح: النباتات تُطلق بخار الماء عبر أوراقها.\n" +
        "• التكثّف: البخار يرتدّ عاليًا فيبرد ويتحوّل إلى قطرات تكوّن السحب.\n" +
        "• الهطول: المطر أو الثلج يسقط على الأرض.\n" +
        "• الجريان: الماء يعود للأنهار والبحار… ثم يبدأ الدور من جديد 🔄",
    },
    {
      keys: ["الجاذبية", "نيوتن", "سقوط"],
      answer:
        "🍎 قانون الجاذبية (نيوتن):\n" +
        "كل جسمٍ يجذب جسمًا آخر بقوة تتناسب طرديًا مع كتلتهما وعكسيًا مع مربع المسافة بينهما.\n" +
        "الصياغة: F = G × (m₁ × m₂) / r²\n" +
        "• لماذا تسقط التفاحة؟ لأن الأرض تجذبها.\n" +
        "• لماذا نبقى على الأرض؟ لجاذبتها نحو المركز.\n" +
        "• القمر يدور حول الأرض بسبب جاذبيتهما المتبادلة.",
    },
    {
      keys: ["النحت والتركيب", "كلمة مشتقة"],
      answer:
        "🔤 النحت والتركيب في اللغة العربية:\n" +
        "• النحت: اشتقاق كلمة جديدة من كلمتين مثل: بَيْت + عَسَل = عَسَلَة.\n" +
        "• التركيب: جمع كلمتين مع بقاء معناهما مثل: باب + حديق = باب الحديقة.\n" +
        "تدريب: اشتق كلمة من «درس + طالب» ← استفاد طالبًا (بمعنى الاستفادة) ✍️",
    },
    {
      keys: ["الضوء والانكسار", "انكسار الضوء", "العدسات"],
      answer:
        "🔦 انكسار الضوء:\n" +
        "• عندما ينتقل الضوء من وسط شفاف إلى آخر يتغيّر سرعته فينحرف مساره.\n" +
        "• القانون: n₁ sin θ₁ = n₂ sin θ₂ (قانون سنل).\n" +
        "• تطبيقات: العدسات، الشلال يبدو مكسورًا، قوس قزح.\n" +
        "• الانكسار يحدث بسبب اختلاف سرعة الضوء بين الوسطين.",
    },
    {
      keys: ["الدورة الهجرية", "دورة المد والجزر"],
      answer:
        "🌊 دورة المد والجزر:\n" +
        "• المد: ارتفاع منسوب البحر ساحلًا بسبب جاذبية القمر والشمس.\n" +
        "• الجزر: انخفاضه بعد مرورهما.\n" +
        "• تحدث مرتين تقريبًا كل يوم، ويبقى الفرق بين تياريه نحو 6 ساعات.",
    },
  ];

  function answerFor(text) {
    const t = text.trim();

    // تحية
    if (/^(سلام|مرحبا|هلا|أهلا|السلام|صباح|مساء|هاي|hi|hello)/i.test(t)) {
      return "أهلاً وسهلاً بك في يام 👋\nأنا هنا لمساعدتك:\n• اكتب سؤالك مباشرة (رياضيات، علوم، لغة…)\n• اطلب: «أنشئ نموذج اختبار» وسأحوّلك لمولّد النماذج.\n• اطلب: «ساعدني في واجبي» لأصول للوحة الواجبات.";
    }

    // أوامر الميزات
    if (/نموذج|اختبار|امتحان/.test(t)) {
      return "🧪 يام يصنع لك نموذج اختبار في ثوانٍ:\n1️⃣ انزل إلى قسم «نماذج الاختبارات» أسفل الصفحة.\n2️⃣ اختر المادة والمستوى وعدد الأسئلة.\n3️⃣ اضغط «توليد النموذج» — ستحصل على ورقة كاملة مع نموذج الإجابات وجاهزة للطباعة.";
    }
    if (/واجب|تسليم|سلّم|سلم/.test(t) && !/حل|عرب|نحو|إعراب|رياض|جمع|مسألة|علوم|خلية|تجربة|فيزياء/.test(t)) {
      return "📦 معك في موضوع الواجبات:\n• «وضع الطالب»: تستلم الواجبات وتسلّم إجابتك وتشاهد التصحيح والدرجة.\n• «وضع المعلّم»: تنشئ واجبًا جديدًا وتحصل على التسليمات وتصحّحها.\n\nانزل إلى قسم «الواجبات» وابدأ 🚀";
    }

    // معرفة
    for (const k of KNOWLEDGE) {
      if (k.keys.some((key) => t.includes(key))) return k.answer;
    }

    // حساب
    const math = evaluateMath(t);
    if (math !== null) {
      return `🧮 حسابك:\n${t.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))}\nالخطوة: نطبّق ترتيب العمليات (الأقواس ← الضرب/القسمة ← الجمع/الطرح).\nالناتج النهائي: ${math}`;
    }

    // مساعدة عامة بالمواضيع
    if (/عرب|نحو|إعراب|اسمية|فعلية/.test(t)) {
      return "✍️ أساعدك في اللغة العربية!\nأرسل لي:\n• الجملة وسأعرّبها لك كلمة بكلمة.\n• كلمة وسأبحث لك عن جمعها ووزنها ومرادفها.\n• نصًا وسألخّصه وأستخرج منه الأفكار الرئيسية.";
    }
    if (/رياض|جمع|طرح|ضرب|قسمة|مسألة/.test(t)) {
      return "🔢 أرسل المسألة كما هي (مثال: 25 × 4 + 10) وسأحلّها خطوة بخطوة و أعطيك الناتج النهائي ✅";
    }
    if (/علوم|تجربة|خلية|جسم|فيزياء|كيمياء/.test(t)) {
      return "🔬 ممتاز! اكتب سؤالك في العلوم (مثل: ما وظيفة القلب؟ أو اشرح البناء الضوئي) وسأشرحه لك بخطوات مرتبة.";
    }

    // الرد الافتراضي الذكي
    return (
      "فهمت سؤالك: «" +
      (t.length > 60 ? t.slice(0, 60) + "…" : t) +
      "» ✍️\n" +
      "في هذا الوضع التجريبي أجيب على:\n" +
      "• مسائل الحساب (اكتبها مباشرة: 48 ÷ 6 + 3 × 2)\n" +
      "• موضوعات معرفية جاهزة (الدورة المائية، الجاذبية، الانكسار…)\n" +
      "• أسئلة اللغة العربية والروابط مع أدوات الموقع.\n\n" +
      "جرّب أحد الاقتراحات أسفل المحادثة، أو اطلب: «أنشئ نموذج اختبار» 🧪"
    );
  }

  global.YamQuestions = { buildExam, answerFor, evaluateMath, BANK };
})(window);
