// ============================================================
//  QUESTION BANK  —  edit this file only
// ============================================================
//  Two question types:
//
//  MULTIPLE CHOICE
//  { type: "mcq", difficulty: "easy",
//    ar: { q: "...", choices: ["a","b","c","d"] },
//    en: { q: "...", choices: ["a","b","c","d"] },
//    answer: 0 }                       <- index of correct choice (0-3)
//
//  TRUE / FALSE
//  { type: "tf", difficulty: "easy",
//    ar: { q: "..." },
//    en: { q: "..." },
//    answer: true }                    <- true or false
//
//  The Arabic and English choices must stay in the SAME order: `answer` is
//  one index used for both.
//
//  difficulty: "easy" | "medium" | "hard"   (only filters the level picker)
//  You may drop `ar` or `en` — the game falls back to whichever exists.
//
//  SCORING: a multiple-choice question is worth 1 point, a true/false is
//  worth 0.5. Each round is built to be worth exactly 10 points, so the bank
//  needs at least 10 points' worth to draw from — 10 multiple-choice, or a
//  mix like 8 multiple-choice plus 4 true/false.
//
//  WRITING RULES — these are what stop a visitor guessing without reading.
//  Run `node audit-questions.js` after editing; it measures all of them.
//
//    1. Keep the four options about the same length. If the right answer is
//       the wordiest one, people learn to pick the wordiest one.
//    2. Every wrong option must be something a reasonable person could
//       believe. A silly option just turns a 4-way choice into a 3-way one.
//    3. Keep true/false answers near an even split per level, or "always
//       say true" beats reading the question.
//    4. Avoid "always", "never", "all", "none" in wrong options — people
//       are trained to rule those out on sight.
//    5. No two questions in the SAME difficulty may answer each other. A
//       round draws most of a level, so "what uses the most electricity?"
//       and "do lights use more than cooling?" would arrive together and
//       the first would hand over the second.
// ============================================================

const QUESTIONS = [
  // ---------------- EASY ----------------
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "شنو أكثر شي يستهلك كهرباء في مباني الكويت؟",
      choices: ["الإضاءة", "التبريد", "المصاعد", "الأجهزة"],
    },
    en: {
      q: "What uses the most electricity in Kuwaiti buildings?",
      choices: ["Lighting", "Cooling", "Elevators", "Appliances"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "أي لون جدار خارجي يمتص حرارة أقل؟",
      choices: ["الرمادي", "البني", "الأبيض", "الكحلي"],
    },
    en: {
      q: "Which exterior wall colour absorbs the least heat?",
      choices: ["Grey", "Brown", "White", "Navy"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "وين أفضل مكان لتركيب الألواح الشمسية؟",
      choices: ["السطح", "الكراج", "الحديقة", "البلكونة"],
    },
    en: {
      q: "Where is the best place to mount solar panels?",
      choices: ["The roof", "The garage", "The garden", "The balcony"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "شنو المقصود بالمياه الرمادية؟",
      choices: ["ماي المطر", "ماي المغاسل", "ماي بحر مفلتر", "مجاري معالجة"],
    },
    en: {
      q: "What is greywater?",
      choices: ["Rainwater runoff", "Used sink water", "Filtered seawater", "Treated sewage"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "متى يصير السطح «سطح أخضر»؟",
      choices: ["مصبوغ أخضر", "مزروع بالنبات", "مصنوع زجاج", "مغطى بالقصدير"],
    },
    en: {
      q: "What makes a roof a green roof?",
      choices: ["Painted green", "Planted on top", "Made of glass", "Sealed in foil"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "الزجاج المزدوج يقلل شنو بالدرجة الأولى؟",
      choices: ["دخول الحرارة", "تسرب الماي", "ضغط الهوا", "تجمع الغبار"],
    },
    en: {
      q: "What does double glazing mainly reduce?",
      choices: ["Heat entering", "Water leaking", "Wind pressure", "Dust settling"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "أي نوع لمبة يستهلك كهرباء أقل؟",
      choices: ["هالوجين", "عادية", "فلورسنت", "LED"],
    },
    en: {
      q: "Which bulb uses the least electricity?",
      choices: ["Halogen", "Incandescent", "Fluorescent", "LED"],
    },
    answer: 3,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "تظليل النوافذ يساعد كيف؟",
      choices: ["يقلل الرطوبة", "يقلل حرارة الشمس", "يقلل تسرب الهوا", "يقلل الضجة"],
    },
    en: {
      q: "How does shading a window help?",
      choices: ["Cuts humidity", "Cuts solar heat", "Cuts air leaks", "Cuts noise"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "أي مادة تعزل الحرارة أحسن؟",
      choices: ["صفيحة حديد", "لوح زجاج", "بلاطة حجر", "لوح فوم"],
    },
    en: {
      q: "Which material insulates best?",
      choices: ["Steel sheet", "Glass pane", "Stone slab", "Foam board"],
    },
    answer: 3,
  },
  {
    type: "mcq",
    difficulty: "easy",
    ar: {
      q: "أي وحدة من هذي معاد تدويرها؟",
      choices: ["أسمنت جديد", "أنقاض مطحونة", "حجر جيري خام", "رمل من المحجر"],
    },
    en: {
      q: "Which of these is a recycled building material?",
      choices: ["Fresh cement", "Crushed rubble", "Raw limestone", "Quarried sand"],
    },
    answer: 1,
  },
  {
    type: "tf",
    difficulty: "easy",
    ar: { q: "العزل الحراري الجيد يقلل استهلاك الكهرباء." },
    en: { q: "Good thermal insulation lowers electricity use." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "easy",
    ar: { q: "المروحة السقفية تنزّل درجة حرارة هوا الغرفة." },
    en: { q: "A ceiling fan lowers the air temperature of a room." },
    answer: false,
  },
  {
    type: "tf",
    difficulty: "easy",
    ar: { q: "الأشجار حول المبنى تقلل الحاجة للتبريد." },
    en: { q: "Trees around a building reduce the need for cooling." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "easy",
    ar: { q: "الألواح الشمسية توقف عن العمل تماماً في اليوم الغائم." },
    en: { q: "Solar panels stop working entirely on a cloudy day." },
    answer: false,
  },
  {
    type: "tf",
    difficulty: "easy",
    ar: { q: "سد الفراغات حول الأبواب يقلل هدر التكييف." },
    en: { q: "Sealing gaps around doors reduces wasted cooling." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "easy",
    ar: { q: "المكيف الأكبر حجماً يبرد الغرفة بكفاءة أعلى." },
    en: { q: "A larger air conditioner cools a room more efficiently." },
    answer: false,
  },

  // ---------------- MEDIUM ----------------
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "شنو وظيفة الكتلة الحرارية في المبنى؟",
      choices: ["تخزن الحرارة", "تحجب الضوء", "تحمل الأثقال", "تسد الفواصل"],
    },
    en: {
      q: "What does thermal mass do in a building?",
      choices: ["Stores heat", "Blocks light", "Carries load", "Seals joints"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "معامل U يقيس شنو؟",
      choices: ["نفاذ الضوء", "عزل الصوت", "انتقال الحرارة", "منع الماي"],
    },
    en: {
      q: "What does a U-value measure?",
      choices: ["Light passing", "Sound blocking", "Heat transfer", "Water sealing"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "أي اتجاه للنوافذ يقلل دخول الحرارة في الكويت؟",
      choices: ["الشمال", "الجنوب", "الغرب", "الشرق"],
    },
    en: {
      q: "Which window orientation lets in the least heat in Kuwait?",
      choices: ["North", "South", "West", "East"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "شنو المبنى صفري الطاقة؟",
      choices: ["ما يستهلك طاقة", "ينتج قد ما يستهلك", "منفصل عن الشبكة", "يخزن حرارته داخله"],
    },
    en: {
      q: "What is a net-zero energy building?",
      choices: ["Uses zero power", "Makes what it uses", "Runs off the grid", "Keeps its own heat"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "المياه الرمادية أنسب شي لإعادة استخدامها في؟",
      choices: ["شطف الحمامات", "ماي الشرب", "طبخ الأكل", "غسل الصحون"],
    },
    en: {
      q: "Greywater is best reused for what?",
      choices: ["Toilet flushing", "Drinking water", "Cooking meals", "Washing dishes"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "شنو يقلل الكربون المتضمن في المبنى أكثر؟",
      choices: ["نوافذ أكبر", "سجاد أسمك", "مواد محلية", "دهان أفتح"],
    },
    en: {
      q: "What most lowers a building's embodied carbon?",
      choices: ["Bigger windows", "Thicker carpets", "Local materials", "Lighter paint"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "نظام إدارة المباني يتحكم في شنو؟",
      choices: ["عقود الإيجار", "أنظمة الطاقة", "مواقف السيارات", "ورديات التنظيف"],
    },
    en: {
      q: "What does a building management system control?",
      choices: ["Rent contracts", "Energy systems", "Parking spaces", "Cleaning shifts"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "متى الأفضل تشغيل الأجهزة الثقيلة لتخفيف الضغط على الشبكة؟",
      choices: ["آخر الليل", "وقت الظهر", "أول المغرب", "بعد الظهر"],
    },
    en: {
      q: "When is it best to run heavy appliances to ease grid load?",
      choices: ["Late at night", "Around midday", "Early evening", "Mid afternoon"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "شنو يقلل استهلاك الماي في البيت أكثر؟",
      choices: ["نوافذ أكبر", "أبواب أسمك", "ممرات أوسع", "حنفيات موفرة"],
    },
    en: {
      q: "What cuts household water use the most?",
      choices: ["Bigger windows", "Thicker doors", "Wider hallways", "Low-flow taps"],
    },
    answer: 3,
  },
  {
    type: "mcq",
    difficulty: "medium",
    ar: {
      q: "التبريد السلبي يعتمد على شنو؟",
      choices: ["مبردات كهربائية", "الظل وحركة الهوا", "دكتات معزولة", "مراوح سريعة"],
    },
    en: {
      q: "What does passive cooling rely on?",
      choices: ["Powered chillers", "Shade and airflow", "Insulated ducts", "High-speed fans"],
    },
    answer: 1,
  },
  {
    type: "tf",
    difficulty: "medium",
    ar: { q: "عزل السطح أهم من عزل الأرضية في مناخ الكويت." },
    en: { q: "Roof insulation matters more than floor insulation in Kuwait." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "medium",
    ar: { q: "النوافذ الكبيرة المعرضة للشمس ترفع حمل التبريد." },
    en: { q: "Large sun-exposed windows raise the cooling load." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "medium",
    ar: { q: "الحديد المعاد تدويره يحتاج طاقة أكثر من الحديد الجديد." },
    en: { q: "Recycled steel takes more energy to make than new steel." },
    answer: false,
  },
  {
    type: "tf",
    difficulty: "medium",
    ar: { q: "ممكن يحصل المبنى شهادة استدامة بدون قياس استهلاك الطاقة." },
    en: { q: "A building can be certified sustainable without measuring energy." },
    answer: false,
  },
  {
    type: "tf",
    difficulty: "medium",
    ar: { q: "التهوية الليلية تقدر تبرد المبنى بدون مكيف." },
    en: { q: "Night ventilation can cool a building without an air conditioner." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "medium",
    ar: { q: "سخانات الماي الشمسية تحتاج شمس مباشرة طول اليوم." },
    en: { q: "Solar water heaters need direct sun for the whole day." },
    answer: false,
  },

  // ---------------- HARD ----------------
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "أي مادة عندها أعلى كربون متضمن لكل طن؟",
      choices: ["الخشب", "الخرسانة", "الألمنيوم", "الجبس"],
    },
    en: {
      q: "Which material has the highest embodied carbon per tonne?",
      choices: ["Timber", "Concrete", "Aluminium", "Gypsum"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "معامل SHGC للزجاج يقيس شنو؟",
      choices: ["اكتساب حرارة الشمس", "تقليل الصوت", "صلابة السطح", "الحمل الإنشائي"],
    },
    en: {
      q: "What does SHGC measure in glazing?",
      choices: ["Solar heat gain", "Sound reduction", "Surface hardness", "Structural load"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "أي بند يحمل أكبر وزن في تقييم LEED؟",
      choices: ["فرز النفايات", "استهلاك الطاقة", "استهلاك الماي", "اختيار الموقع"],
    },
    en: {
      q: "Which category carries the most weight in LEED?",
      choices: ["Waste sorting", "Energy use", "Water use", "Site choice"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "شنو يزيد ظاهرة الجزيرة الحرارية أكثر؟",
      choices: ["أسطح إسفلت غامقة", "أبراج زجاجية عالية", "أحزمة خضراء واسعة", "ممرات ضيقة مظللة"],
    },
    en: {
      q: "What worsens the urban heat island effect most?",
      choices: ["Dark paved surfaces", "Tall glass towers", "Wide green belts", "Narrow shaded lanes"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "محطة التبريد المركزي تحسن شنو بالدرجة الأولى؟",
      choices: ["التحكم الفردي", "السلامة الإنشائية", "الكفاءة الإجمالية", "الإضاءة الطبيعية"],
    },
    en: {
      q: "What does a district cooling plant mainly improve?",
      choices: ["Individual control", "Structural safety", "Overall efficiency", "Interior daylight"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "أي طريقة تحلية تستهلك طاقة أقل؟",
      choices: ["التقطير الوميضي", "التناضح العكسي", "التقطير الشمسي", "الفصل بالتجميد"],
    },
    en: {
      q: "Which desalination method uses the least energy?",
      choices: ["Multi-stage flash", "Reverse osmosis", "Solar distilling", "Freeze separation"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "تقييم دورة الحياة يغطي أي مدى؟",
      choices: ["من المهد للحد", "من التصميم للبناء", "من البناء للبيع", "من البيع للتأجير"],
    },
    en: {
      q: "What span does a life-cycle assessment cover?",
      choices: ["Cradle to grave", "Design to build", "Build to sale", "Sale to lease"],
    },
    answer: 0,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "شنو المقصود بالبصمة الكربونية للمبنى؟",
      choices: ["إجمالي المساحة", "إجمالي الانبعاثات", "إجمالي استهلاك الماي", "إجمالي النفايات"],
    },
    en: {
      q: "What is a building's carbon footprint?",
      choices: ["Total floor area", "Total emissions", "Total water used", "Total waste made"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "أي زجاج أنسب لمناخ الكويت؟",
      choices: ["زجاج مفرد صافي", "زجاج مفرد ملون", "زجاج لو-إي", "زجاج مزدوج معتم"],
    },
    en: {
      q: "Which glazing suits Kuwait's climate best?",
      choices: ["Clear single pane", "Tinted single pane", "Low-e coated pane", "Frosted double pane"],
    },
    answer: 2,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "الأسطح الباردة تشتغل بأي مبدأ؟",
      choices: ["امتصاص أشعة الشمس", "عكس أشعة الشمس", "تخزين ماي المطر", "منع حركة الهوا"],
    },
    en: {
      q: "How do cool roofs mainly work?",
      choices: ["Absorbing sunlight", "Reflecting sunlight", "Storing rainwater", "Blocking airflow"],
    },
    answer: 1,
  },
  {
    type: "mcq",
    difficulty: "hard",
    ar: {
      q: "شنو يتكامل مع الطاقة الشمسية لتقليل ذروة الطلب؟",
      choices: ["نوافذ أكبر", "جدران أسمك", "أسقف أعلى", "بطاريات تخزين"],
    },
    en: {
      q: "What pairs with solar PV to cut peak demand?",
      choices: ["Bigger windows", "Thicker walls", "Higher ceilings", "Battery storage"],
    },
    answer: 3,
  },
  {
    type: "tf",
    difficulty: "hard",
    ar: { q: "الكربون المتضمن ينبعث قبل ما يسكن أحد المبنى." },
    en: { q: "Embodied carbon is released before anyone occupies the building." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "hard",
    ar: { q: "معامل U الأعلى يعني عزل أفضل." },
    en: { q: "A higher U-value means better insulation." },
    answer: false,
  },
  {
    type: "tf",
    difficulty: "hard",
    ar: { q: "كل طبقة عزل إضافية تعطي فايدة أقل من اللي قبلها." },
    en: { q: "Each extra layer of insulation gives less benefit than the last." },
    answer: true,
  },
  {
    type: "tf",
    difficulty: "hard",
    ar: { q: "إنتاج الألواح الشمسية يرتفع كل ما ارتفعت حرارتها." },
    en: { q: "Solar panel output rises as the panels get hotter." },
    answer: false,
  },
];
