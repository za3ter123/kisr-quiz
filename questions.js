// ============================================================
//  QUESTION BANK  —  edit this file only
// ============================================================
//  Two question types:
//
//  MULTIPLE CHOICE
//  { type: "mcq",
//    ar: { q: "...", choices: ["a","b","c","d"] },
//    en: { q: "...", choices: ["a","b","c","d"] },
//    answer: 0 }                       <- index of correct choice (0-3)
//
//  TRUE / FALSE
//  { type: "tf",
//    ar: { q: "..." },
//    en: { q: "..." },
//    answer: true }                    <- true or false
//
//  The Arabic and English choices must stay in the SAME order: `answer` is
//  one index used for both.
//
//  You may drop `ar` or `en` — the game falls back to whichever exists.
//
//  SCORING: a multiple-choice question is worth 1 point, a true/false is
//  worth 0.5. Each round is built to be worth exactly 10 points, so the bank
//  needs at least 10 points' worth to draw from — 10 multiple-choice, or a
//  mix like 8 multiple-choice plus 4 true/false.
//
//  WRITING RULES — these are what stop a visitor guessing without reading.
//  Run `node audit-questions.js` after editing; it measures all of them, in
//  Arabic and in English separately, because a tell can exist in one
//  language and not the other.
//
//    1. Keep the four options about the same length. If the right answer is
//       the wordiest one, people learn to pick the wordiest one.
//    2. Every wrong option must be something a reasonable person could
//       believe. A silly option just turns a 4-way choice into a 3-way one.
//       This is the rule that decides whether the giveaway is winnable by
//       knowing things or by reading tone.
//    3. Keep true/false answers near an even split, or "always say true"
//       beats reading the question.
//    4. Avoid "always", "never", "all", "none" in wrong options — people
//       are trained to rule those out on sight.
//    5. No two questions may answer each other. A round draws ten of them
//       at random, so "what uses the most electricity?" and "do lights use
//       more than cooling?" can arrive together and the first hands over
//       the second.
// ============================================================

const QUESTIONS = [
  // ---------------- GENERAL KNOWLEDGE ----------------
  {
    type: "mcq",
    ar: {
      q: "ما أكبر دولة في العالم من حيث المساحة؟",
      choices: ["كندا", "الصين", "روسيا", "الولايات المتحدة"],
    },
    en: {
      q: "Which is the largest country in the world by area?",
      choices: ["Canada", "China", "Russia", "United States"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    ar: {
      q: "أي كوكب يُعرف باسم الكوكب الأزرق؟",
      choices: ["نبتون", "الأرض", "أورانوس", "الزهرة"],
    },
    en: {
      q: "Which planet is known as the Blue Planet?",
      choices: ["Neptune", "Earth", "Uranus", "Venus"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    ar: {
      q: "ما البحر الذي يفصل بين قارتي أفريقيا وأوروبا؟",
      choices: ["البحر الأحمر", "البحر المتوسط", "بحر العرب", "البحر الأسود"],
    },
    en: {
      q: "Which sea separates Africa from Europe?",
      choices: ["The Red Sea", "The Mediterranean", "The Arabian Sea", "The Black Sea"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    ar: {
      q: "أين يقع مقر منظمة الأمم المتحدة؟",
      choices: ["واشنطن", "جنيف", "نيويورك", "لندن"],
    },
    en: {
      q: "Where is the headquarters of the United Nations?",
      choices: ["Washington", "Geneva", "New York", "London"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    ar: {
      q: "ما العنصر الأكثر وفرة في جسم الإنسان من حيث الكتلة؟",
      choices: ["الكربون", "الأكسجين", "الهيدروجين", "الكالسيوم"],
    },
    en: {
      q: "Which element is most abundant in the human body by mass?",
      choices: ["Carbon", "Oxygen", "Hydrogen", "Calcium"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    ar: {
      q: "ما أقرب كوكب إلى الشمس؟",
      choices: ["الزهرة", "الأرض", "عطارد", "المريخ"],
    },
    en: {
      q: "Which planet is closest to the Sun?",
      choices: ["Venus", "Earth", "Mercury", "Mars"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    ar: {
      q: "أي دولة تُعرف بلقب أرض الشمس المشرقة؟",
      choices: ["الصين", "كوريا الجنوبية", "اليابان", "تايلاند"],
    },
    en: {
      q: "Which country is known as the Land of the Rising Sun?",
      choices: ["China", "South Korea", "Japan", "Thailand"],
    },
    answer: 2,
  },
  {
    // "القديمة" was dropped from the Egyptian option: it was the only option
    // carrying an extra word, which pointed at the answer on length alone.
    type: "mcq",
    ar: {
      q: "أي حضارة اشتهرت ببناء الأهرامات في الجيزة؟",
      choices: ["الحضارة الرومانية", "الحضارة اليونانية", "الحضارة المصرية", "الحضارة الفارسية"],
    },
    en: {
      q: "Which civilisation is known for building the pyramids at Giza?",
      choices: ["Ancient Rome", "Ancient Greece", "Ancient Egypt", "Ancient Persia"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    ar: {
      q: "ما وحدة قياس القدرة الكهربائية؟",
      choices: ["الفولت", "الأمبير", "الواط", "الأوم"],
    },
    en: {
      q: "What is the unit of electrical power?",
      choices: ["Volt", "Ampere", "Watt", "Ohm"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    ar: {
      q: "أي عضو يُعد المسؤول عن معالجة السموم في الدم؟",
      choices: ["الكبد", "الكلى", "الرئتان", "البنكرياس"],
    },
    en: {
      q: "Which organ processes toxins in the blood?",
      choices: ["The liver", "The kidneys", "The lungs", "The pancreas"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    ar: {
      q: "أي من التالي يُستخدم لقياس درجة الحرارة؟",
      choices: ["البارومتر", "الترمومتر", "الأميتر", "الفولتميتر"],
    },
    en: {
      q: "Which instrument measures temperature?",
      choices: ["A barometer", "A thermometer", "An ammeter", "A voltmeter"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    ar: {
      q: "أين توجد معظم المادة الوراثية (DNA) في الخلية البشرية؟",
      choices: ["السيتوبلازم", "النواة", "الغشاء الخلوي", "الريبوسومات"],
    },
    en: {
      q: "Where is most of the DNA in a human cell?",
      choices: ["The cytoplasm", "The nucleus", "The cell membrane", "The ribosomes"],
    },
    answer: 1,
  },

  // ---------------- SUSTAINABLE BUILDING ----------------
  {
    // Wrong options are real construction goals, not absurdities — the
    // question now asks which goal is the PRIMARY one, which is the thing
    // the booth actually teaches.
    type: "mcq",
    ar: {
      q: "ما الهدف الأساسي من البناء المستدام؟",
      choices: [
        "خفض تكلفة الإنشاء الأولية",
        "تقليل الأثر البيئي للمبنى",
        "تسريع تنفيذ أعمال المشروع",
        "استخدام أحدث مواد البناء",
      ],
    },
    en: {
      q: "What is the main goal of sustainable building?",
      choices: [
        "Cutting the upfront build cost",
        "Cutting the building's impact",
        "Finishing the project faster",
        "Using the newest materials",
      ],
    },
    answer: 1,
  },
  {
    type: "mcq",
    ar: {
      q: "أي مصدر من التالي يُعد من مصادر الطاقة المتجددة؟",
      choices: ["الغاز الطبيعي", "الفحم الحجري", "الطاقة الشمسية", "النفط الخام"],
    },
    en: {
      q: "Which of these is a renewable energy source?",
      choices: ["Natural gas", "Black coal", "Solar power", "Crude oil"],
    },
    answer: 2,
  },
  {
    // The old wrong option was the literal opposite of the answer. These
    // three are all real effects of a well-built wall; only one is what
    // insulation is FOR.
    type: "mcq",
    ar: {
      q: "ما الفائدة الأساسية من العزل الحراري في المباني؟",
      choices: [
        "منع تسرب الهواء عبر النوافذ",
        "تقليل انتقال الحرارة عبر الجدران",
        "تقليل الضوضاء القادمة من الخارج",
        "تقليل الرطوبة داخل الغرف",
      ],
    },
    en: {
      q: "What is thermal insulation mainly for?",
      choices: [
        "Stopping air leaking past windows",
        "Slowing heat moving through walls",
        "Cutting the noise from outside",
        "Lowering humidity inside rooms",
      ],
    },
    answer: 1,
  },
  {
    // Every option is a sensible thing to do to a building's plumbing.
    // Only one of them reduces how much water is used.
    type: "mcq",
    ar: {
      q: "أي إجراء يساعد على تقليل استهلاك المياه في المباني؟",
      choices: [
        "زيادة سعة خزانات المياه",
        "تركيب قطع موفرة على الصنابير",
        "تسخين المياه بالطاقة الشمسية",
        "تركيب فلاتر لتحسين جودة المياه",
      ],
    },
    en: {
      q: "Which step actually reduces a building's water use?",
      choices: [
        "Fitting larger storage tanks",
        "Fitting low-flow tap aerators",
        "Heating the water with solar",
        "Fitting filters to clean the water",
      ],
    },
    answer: 1,
  },
  {
    type: "mcq",
    ar: {
      q: "ماذا يعني إعادة تدوير مخلفات البناء؟",
      choices: [
        "حرقها للتخلص من حجمها",
        "دفنها في مواقع مخصصة",
        "معالجتها لاستخدامها ثانية",
        "نقلها إلى موقع بناء آخر",
      ],
    },
    en: {
      q: "What does recycling construction waste mean?",
      choices: [
        "Burning it to reduce its bulk",
        "Burying it at a licensed site",
        "Treating it for use again",
        "Hauling it to another site",
      ],
    },
    answer: 2,
  },
  {
    // Option B is the trap worth having: more glazing sounds like more
    // daylight, but in Kuwait it lets in more heat than it saves in light.
    type: "mcq",
    ar: {
      q: "كيف يساعد التصميم الجيد للمبنى في تقليل استهلاك الطاقة؟",
      choices: [
        "زيادة الاعتماد على الإضاءة الطبيعية",
        "توسيع مساحات النوافذ في الواجهات",
        "اختيار ألوان داكنة لواجهات المبنى",
        "توسيع المساحات المفتوحة الداخلية",
      ],
    },
    en: {
      q: "How does good design cut a building's energy use?",
      choices: [
        "By leaning on daylight instead of lamps",
        "By fitting larger windows on the facades",
        "By choosing dark colours for the facade",
        "By opening up the interior spaces",
      ],
    },
    answer: 0,
  },
  {
    // All four are materials a real building uses, so the question tests
    // whether you know why certified timber is the sustainable one.
    type: "mcq",
    ar: {
      q: "أي خيار يُعد مادة بناء أكثر استدامة عند إدارته بشكل مسؤول؟",
      choices: [
        "الخشب المعتمد من غابات مُدارة",
        "الألمنيوم المصنوع من خام جديد",
        "الخرسانة الأسمنتية التقليدية",
        "البلاط المستورد من دول بعيدة",
      ],
    },
    en: {
      q: "Which building material is the more sustainable choice?",
      choices: [
        "Timber from certified forests",
        "Aluminium smelted from new ore",
        "Conventional cement-based concrete",
        "Tiles shipped in from far away",
      ],
    },
    answer: 0,
  },
  {
    // Option B is true-ish — panels do shade the roof — but it is not what
    // they are installed for. That is the distinction worth testing.
    type: "mcq",
    ar: {
      q: "ما الفائدة الرئيسية من تركيب الألواح الشمسية على المباني؟",
      choices: [
        "إنتاج طاقة كهربائية من الشمس",
        "تظليل السطح وتبريد المبنى",
        "تنقية الهواء المحيط بالمبنى",
        "تجميع مياه الأمطار من السطح",
      ],
    },
    en: {
      q: "What are rooftop solar panels mainly installed for?",
      choices: [
        "Making electricity from sunlight",
        "Shading the roof to cool the building",
        "Cleaning the air around the building",
        "Collecting rainwater off the roof",
      ],
    },
    answer: 0,
  },
  {
    type: "mcq",
    ar: {
      q: "ما المقصود بكفاءة الطاقة في المباني؟",
      choices: [
        "تشغيل الأجهزة في أوقات محددة",
        "استخدام طاقة أقل لنفس مستوى الأداء",
        "الاعتماد على مصادر الطاقة المتجددة",
        "تقليل عدد الأجهزة داخل المبنى",
      ],
    },
    en: {
      q: "What does energy efficiency in a building mean?",
      choices: [
        "Running equipment only at set hours",
        "Using less energy for the same result",
        "Relying on renewable energy sources",
        "Keeping fewer appliances in the building",
      ],
    },
    answer: 1,
  },
  {
    // Option A is the near-miss: energy use and carbon are related but not
    // the same thing, which is exactly what a carbon footprint means.
    type: "mcq",
    ar: {
      q: "ما المقصود بالبصمة الكربونية للمبنى؟",
      choices: [
        "كمية الطاقة التي يستهلكها سنوياً",
        "كمية المواد المستخدمة في بنائه",
        "كمية انبعاثات الكربون المرتبطة به",
        "كمية النفايات التي ينتجها سنوياً",
      ],
    },
    en: {
      q: "What is a building's carbon footprint?",
      choices: [
        "The energy it consumes each year",
        "The material it took to build it",
        "The carbon emissions tied to it",
        "The waste it produces each year",
      ],
    },
    answer: 2,
  },
  {
    // A and C are both things sites really do; neither stops waste being
    // created in the first place, which is what the question asks.
    type: "mcq",
    ar: {
      q: "أي ممارسة تساعد على تقليل النفايات الناتجة عن البناء؟",
      choices: [
        "طلب كميات إضافية تحسباً للنقص",
        "إعادة استخدام المواد الصالحة",
        "فرز النفايات بعد انتهاء العمل",
        "تخزين الفائض في موقع آخر",
      ],
    },
    en: {
      q: "Which practice reduces the waste a build creates?",
      choices: [
        "Ordering extra in case of shortfall",
        "Reusing the material still sound",
        "Sorting the waste once work ends",
        "Storing the surplus off site",
      ],
    },
    answer: 1,
  },
  {
    // B is the Kuwait-specific trap: outside air in summer is hotter than
    // inside, so natural ventilation is about air quality, not cooling.
    type: "mcq",
    ar: {
      q: "ما الفائدة الرئيسية من التهوية الطبيعية في المباني؟",
      choices: [
        "تحسين جودة الهواء داخل المبنى",
        "تبريد المبنى في ذروة الصيف",
        "تقليل الغبار الداخل إلى المبنى",
        "خفض تكلفة إنشاء المبنى",
      ],
    },
    en: {
      q: "What is natural ventilation mainly good for?",
      choices: [
        "Improving the air quality indoors",
        "Cooling the building in high summer",
        "Keeping dust out of the building",
        "Lowering the cost of the build",
      ],
    },
    answer: 0,
  },
];
