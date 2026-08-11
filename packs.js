// ============================================================
//  PACK BANK  —  سين جيم (Seen Jeem) style, open-answer questions
// ============================================================
//  Shape (fixed contract, do not change):
//
//    const PACKS = [
//      { id: "flags", ar: "...", en: "...",
//        questions: [
//          { points: 200,
//            media: { type: "image", src: "assets/flags/kw.svg" },  // OPTIONAL
//            ar: { q: "...", a: "..." },
//            en: { q: "...", a: "..." } },
//          ...
//        ] },
//      ...
//    ];
//
//  Every question is open-answer: a host reads it out loud and reveals
//  `a`. There are no choices anywhere in this file. Every pack carries at
//  least two questions at each of 200 / 400 / 600 points; several carry
//  four per tier because the source material did.
//
//  Image paths point into assets/, which fetch-assets.js populates —
//  see assets/CREDITS.md for what every file is and where it came from.
//
//  `general` and `sustainability` are carried over verbatim (question
//  wording and correct-choice text) from the multiple-choice bank in
//  questions.js, rewritten here as open-answer — do not edit questions.js
//  to keep the two in sync; if the bank changes, re-copy by hand.
// ============================================================

const PACKS = [
  // ================================================================
  //  أعلام الدول — FLAGS
  //  Twelve flags, four per tier, client-specified list and Arabic
  //  answer spellings. Every flag image was opened and checked against
  //  its question before shipping — see the verification report.
  // ================================================================
  {
    id: "flags",
    ar: "أعلام الدول",
    en: "Flags",
    cover: "assets/covers/flags.jpg",
    questions: [
      { points: 200,
        media: { type: "image", src: "assets/flags/kw.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "الكويت" },
        en: { q: "Which country's flag is this?", a: "Kuwait" } },
      { points: 200,
        media: { type: "image", src: "assets/flags/sa.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "السعودية" },
        en: { q: "Which country's flag is this?", a: "Saudi Arabia" } },
      { points: 200,
        media: { type: "image", src: "assets/flags/jp.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "اليابان" },
        en: { q: "Which country's flag is this?", a: "Japan" } },
      { points: 200,
        media: { type: "image", src: "assets/flags/ca.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "كندا" },
        en: { q: "Which country's flag is this?", a: "Canada" } },

      { points: 400,
        media: { type: "image", src: "assets/flags/pt.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "البرتغال" },
        en: { q: "Which country's flag is this?", a: "Portugal" } },
      { points: 400,
        media: { type: "image", src: "assets/flags/ar.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "الأرجنتين" },
        en: { q: "Which country's flag is this?", a: "Argentina" } },
      { points: 400,
        media: { type: "image", src: "assets/flags/kr.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "كوريا الجنوبية" },
        en: { q: "Which country's flag is this?", a: "South Korea" } },
      { points: 400,
        media: { type: "image", src: "assets/flags/za.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "جنوب أفريقيا" },
        en: { q: "Which country's flag is this?", a: "South Africa" } },

      { points: 600,
        media: { type: "image", src: "assets/flags/mz.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "موزمبيق" },
        en: { q: "Which country's flag is this?", a: "Mozambique" } },
      { points: 600,
        media: { type: "image", src: "assets/flags/bt.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "بوتان" },
        en: { q: "Which country's flag is this?", a: "Bhutan" } },
      { points: 600,
        media: { type: "image", src: "assets/flags/ki.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "كيريباتي" },
        en: { q: "Which country's flag is this?", a: "Kiribati" } },
      { points: 600,
        media: { type: "image", src: "assets/flags/dm.svg" },
        ar: { q: "علم أي دولة هذا؟", a: "دومينيكا" },
        en: { q: "Which country's flag is this?", a: "Dominica" } },
    ],
  },

  // ================================================================
  //  شعارات — BRANDS
  //  Client-specified twelve, four per tier. Starbucks and Unilever are
  //  text-only: their Wikipedia logo files are English-Wikipedia local
  //  "non-free / fair use" uploads explicitly marked "should not be used
  //  elsewhere" and barred from Commons, so per the licence rule they
  //  were not downloaded — the question survives as a description
  //  instead of an image. The other ten are Commons files.
  // ================================================================
  {
    id: "brands",
    ar: "شعارات",
    en: "Brands",
    cover: "assets/covers/brands.jpg",
    questions: [
      { points: 200,
        media: { type: "image", src: "assets/logos/apple.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "أبل / Apple" },
        en: { q: "Which brand is this?", a: "Apple / أبل" } },
      { points: 200,
        media: { type: "image", src: "assets/logos/nike.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "نايكي / Nike" },
        en: { q: "Which brand is this?", a: "Nike / نايكي" } },
      { points: 200,
        media: { type: "image", src: "assets/logos/mcdonalds.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "ماكدونالدز / McDonald's" },
        en: { q: "Which brand is this?", a: "McDonald's / ماكدونالدز" } },
      { points: 200,
        media: { type: "image", src: "assets/logos/youtube.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "يوتيوب / YouTube" },
        en: { q: "Which brand is this?", a: "YouTube / يوتيوب" } },

      { points: 400,
        ar: { q: "علامة أمريكية لسلسلة مقاهي شهيرة، شعارها حورية بحر خضراء ذات ذيلين — ما اسمها؟",
              a: "ستاربكس / Starbucks" },
        en: { q: "This American coffeehouse chain's logo is a green twin-tailed mermaid (siren). Name the brand.",
              a: "Starbucks / ستاربكس" } },
      { points: 400,
        media: { type: "image", src: "assets/logos/mercedes-benz.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "مرسيدس بنز / Mercedes-Benz" },
        en: { q: "Which brand is this?", a: "Mercedes-Benz / مرسيدس بنز" } },
      { points: 400,
        media: { type: "image", src: "assets/logos/amazon.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "أمازون / Amazon" },
        en: { q: "Which brand is this?", a: "Amazon / أمازون" } },
      { points: 400,
        media: { type: "image", src: "assets/logos/adidas.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "أديداس / Adidas" },
        en: { q: "Which brand is this?", a: "Adidas / أديداس" } },

      { points: 600,
        media: { type: "image", src: "assets/logos/mitsubishi.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "ميتسوبيشي / Mitsubishi" },
        en: { q: "Which brand is this?", a: "Mitsubishi / ميتسوبيشي" } },
      { points: 600,
        media: { type: "image", src: "assets/logos/subaru.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "سوبارو / Subaru" },
        en: { q: "Which brand is this?", a: "Subaru / سوبارو" } },
      { points: 600,
        media: { type: "image", src: "assets/logos/cisco.svg" },
        ar: { q: "أي علامة تجارية هذه؟", a: "سيسكو / Cisco" },
        en: { q: "Which brand is this?", a: "Cisco / سيسكو" } },
      { points: 600,
        ar: { q: "شركة بريطانية-هولندية عملاقة للسلع الاستهلاكية تمتلك علامات مثل Dove وKnorr وLipton — ما اسمها؟",
              a: "يونيليفر / Unilever" },
        en: { q: "This Anglo-Dutch consumer-goods giant owns brands like Dove, Knorr, and Lipton. Name the company.",
              a: "Unilever / يونيليفر" } },
    ],
  },

  // ================================================================
  //  معلومات عامة — GENERAL KNOWLEDGE
  //  Carried over from questions.js (the first twelve, "GENERAL
  //  KNOWLEDGE"), wording and correct-choice text kept verbatim, tiered
  //  by actual difficulty rather than sliced in file order.
  // ================================================================
  {
    id: "general",
    ar: "معلومات عامة",
    en: "General Knowledge",
    cover: "assets/covers/general.jpg",
    questions: [
      { points: 200,
        ar: { q: "ما أكبر دولة في العالم من حيث المساحة؟", a: "روسيا" },
        en: { q: "Which is the largest country in the world by area?", a: "Russia" } },
      { points: 200,
        ar: { q: "ما أقرب كوكب إلى الشمس؟", a: "عطارد" },
        en: { q: "Which planet is closest to the Sun?", a: "Mercury" } },
      { points: 200,
        ar: { q: "أي دولة تُعرف بلقب أرض الشمس المشرقة؟", a: "اليابان" },
        en: { q: "Which country is known as the Land of the Rising Sun?", a: "Japan" } },
      { points: 200,
        ar: { q: "أي من التالي يُستخدم لقياس درجة الحرارة؟", a: "الترمومتر" },
        en: { q: "Which instrument measures temperature?", a: "A thermometer" } },

      { points: 400,
        ar: { q: "ما البحر الذي يفصل بين قارتي أفريقيا وأوروبا؟", a: "البحر المتوسط" },
        en: { q: "Which sea separates Africa from Europe?", a: "The Mediterranean" } },
      { points: 400,
        ar: { q: "أين يقع مقر منظمة الأمم المتحدة؟", a: "نيويورك" },
        en: { q: "Where is the headquarters of the United Nations?", a: "New York" } },
      { points: 400,
        ar: { q: "ما وحدة قياس القدرة الكهربائية؟", a: "الواط" },
        en: { q: "What is the unit of electrical power?", a: "Watt" } },
      { points: 400,
        ar: { q: "أين توجد معظم المادة الوراثية (DNA) في الخلية البشرية؟", a: "النواة" },
        en: { q: "Where is most of the DNA in a human cell?", a: "The nucleus" } },

      { points: 600,
        ar: { q: "ما العنصر الأكثر وفرة في جسم الإنسان من حيث الكتلة؟", a: "الأكسجين" },
        en: { q: "Which element is most abundant in the human body by mass?", a: "Oxygen" } },
      { points: 600,
        ar: { q: "كم عدد العظام في جسم الإنسان البالغ؟", a: "٢٠٦" },
        en: { q: "How many bones are in an adult human body?", a: "206" } },
      { points: 600,
        ar: { q: "ما اسم أعمق نقطة معروفة في محيطات الأرض؟", a: "خندق ماريانا" },
        en: { q: "Name the deepest known point in Earth's oceans.", a: "The Mariana Trench" } },
      { points: 600,
        ar: { q: "ما اسم المضيق الذي يربط الخليج العربي بخليج عُمان؟", a: "مضيق هرمز" },
        en: { q: "Which strait links the Arabian Gulf to the Gulf of Oman?", a: "The Strait of Hormuz" } },
    ],
  },

  // ================================================================
  //  الاستدامة — SUSTAINABILITY
  //  The pack that carries the point of a KISR sustainability booth.
  //
  //  It used to be the twelve "SUSTAINABLE BUILDING" questions from
  //  questions.js, carried over verbatim. That was the mistake: a
  //  multiple-choice stem holds its precision in the four options, and
  //  stripping them left answers like «تقليل الأثر البيئي للمبنى» — true,
  //  broad, and impossible for a host to mark against whatever a team
  //  shouts. Rewritten as open-answer from scratch: every answer is a name,
  //  a unit or a number, and the 600s are named things — LEED, Montreal,
  //  the circular economy, Paris — that reward having read something.
  // ================================================================
  {
    id: "sustainability",
    ar: "الاستدامة",
    en: "Sustainability",
    cover: "assets/covers/sustainability.jpg",
    questions: [
      { points: 200,
        ar: { q: "ما العملية التي تُحوِّل النفايات إلى مواد تُستخدم من جديد؟", a: "إعادة التدوير" },
        en: { q: "What turns waste back into usable material?", a: "Recycling" } },
      { points: 200,
        ar: { q: "أي مصدر طاقة لا ينفد ويُولَّد من حركة الهواء؟", a: "طاقة الرياح" },
        en: { q: "Which energy source never runs out and comes from moving air?", a: "Wind power" } },
      { points: 200,
        ar: { q: "ما الوحدة التي تُقاس بها الكهرباء المستهلكة في فاتورة المنزل؟", a: "كيلوواط ساعة" },
        en: { q: "What unit is the electricity on a home bill measured in?", a: "Kilowatt-hour" } },
      { points: 200,
        ar: { q: "ما الغاز الذي ترتبط زيادته في الجو بارتفاع حرارة الأرض؟", a: "ثاني أكسيد الكربون" },
        en: { q: "Which gas building up in the air is warming the planet?", a: "Carbon dioxide" } },

      { points: 400,
        ar: { q: "ما التقنية التي تُنتج معظم مياه الشرب في الكويت؟", a: "تحلية مياه البحر" },
        en: { q: "What produces most of Kuwait's drinking water?", a: "Seawater desalination" } },
      { points: 400,
        ar: { q: "ما اسم الغاز الذي يتصاعد من تحلل النفايات في المرادم ويصلح وقودًا؟", a: "غاز الميثان" },
        en: { q: "Which gas rises off rotting landfill waste and burns as fuel?", a: "Methane" } },
      { points: 400,
        ar: { q: "ماذا تُسمّى مياه الاستحمام والمغاسل التي يمكن إعادة استخدامها في الري؟", a: "المياه الرمادية" },
        en: { q: "What is water from showers and sinks called, once reused for irrigation?", a: "Greywater" } },
      { points: 400,
        ar: { q: "ما اسم الظاهرة التي تجعل حرارة المدينة أعلى من الصحراء حولها؟", a: "الجزيرة الحرارية" },
        en: { q: "What makes a city hotter than the desert around it?", a: "The urban heat island" } },

      // The hard tier is the one a team should not reach without having read
      // something: named agreements, named certifications, named ideas — each
      // still one short answer a host can mark in a breath.
      { points: 600,
        ar: { q: "ما أشهر شهادة عالمية لتقييم المباني الخضراء، الصادرة عن مجلس المباني الخضراء الأمريكي؟", a: "ليد / LEED" },
        en: { q: "Name the best-known green-building certification, from the US Green Building Council.", a: "LEED" } },
      { points: 600,
        ar: { q: "ما اسم البروتوكول الدولي الذي حمى طبقة الأوزون بحظر مركبات الكلوروفلوروكربون؟", a: "بروتوكول مونتريال" },
        en: { q: "Which protocol saved the ozone layer by banning CFCs?", a: "The Montreal Protocol" } },
      { points: 600,
        ar: { q: "ما المصطلح الذي يصف اقتصادًا تعود فيه كل مادة إلى الإنتاج بلا نفايات؟", a: "الاقتصاد الدائري" },
        en: { q: "What is an economy where every material returns to production called?", a: "The circular economy" } },
      { points: 600,
        ar: { q: "ما الاتفاق الدولي الموقَّع عام 2015 لحصر ارتفاع حرارة الأرض تحت درجتين مئويتين؟", a: "اتفاق باريس" },
        en: { q: "Which 2015 agreement caps global warming below two degrees?", a: "The Paris Agreement" } },
    ],
  },

  // ================================================================
  //  العواصم — CAPITALS
  //  Text only, no assets. Medium/hard tiers lean on the capitals people
  //  actually get wrong (the biggest city isn't always the capital).
  // ================================================================
  {
    id: "capitals",
    ar: "العواصم",
    en: "Capitals",
    cover: "assets/covers/capitals.jpg",
    questions: [
      { points: 200,
        ar: { q: "ما عاصمة فرنسا؟", a: "باريس" },
        en: { q: "What is the capital of France?", a: "Paris" } },
      { points: 200,
        ar: { q: "ما عاصمة مصر؟", a: "القاهرة" },
        en: { q: "What is the capital of Egypt?", a: "Cairo" } },
      { points: 200,
        ar: { q: "ما عاصمة إيطاليا؟", a: "روما" },
        en: { q: "What is the capital of Italy?", a: "Rome" } },

      { points: 400,
        ar: { q: "ما عاصمة أستراليا؟", a: "كانبيرا (وليست سيدني)" },
        en: { q: "What is the capital of Australia?", a: "Canberra (not Sydney)" } },
      { points: 400,
        ar: { q: "ما عاصمة كندا؟", a: "أوتاوا (وليست تورنتو)" },
        en: { q: "What is the capital of Canada?", a: "Ottawa (not Toronto)" } },
      { points: 400,
        ar: { q: "ما عاصمة تركيا؟", a: "أنقرة (وليست إسطنبول)" },
        en: { q: "What is the capital of Turkey?", a: "Ankara (not Istanbul)" } },

      { points: 600,
        ar: { q: "ما عاصمة سويسرا؟", a: "برن" },
        en: { q: "What is the capital of Switzerland?", a: "Bern" } },
      { points: 600,
        ar: { q: "ما عاصمة كازاخستان؟", a: "أستانا" },
        en: { q: "What is the capital of Kazakhstan?", a: "Astana" } },
      { points: 600,
        ar: { q: "ما عاصمة جنوب أفريقيا؟", a: "بريتوريا (أو كيب تاون / بلومفونتين — لها ثلاث عواصم)" },
        en: { q: "What is the capital of South Africa?", a: "Pretoria (or Cape Town / Bloemfontein — it has three capitals)" } },
    ],
  },

  // ================================================================
  //  معالم — LANDMARKS
  //  Photo of a world landmark; accept the name or the country. All ten
  //  photos are Commons-hosted under a free licence — see CREDITS.md.
  // ================================================================
  {
    id: "landmarks",
    ar: "معالم",
    en: "Landmarks",
    cover: "assets/covers/landmarks.jpg",
    questions: [
      { points: 200,
        media: { type: "image", src: "assets/landmarks/eiffel-tower.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "برج إيفل (فرنسا)" },
        en: { q: "Name this landmark (or its country).", a: "Eiffel Tower (France)" } },
      { points: 200,
        media: { type: "image", src: "assets/landmarks/statue-of-liberty.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "تمثال الحرية (الولايات المتحدة)" },
        en: { q: "Name this landmark (or its country).", a: "Statue of Liberty (USA)" } },
      { points: 200,
        media: { type: "image", src: "assets/landmarks/taj-mahal.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "تاج محل (الهند)" },
        en: { q: "Name this landmark (or its country).", a: "Taj Mahal (India)" } },
      { points: 200,
        media: { type: "image", src: "assets/landmarks/great-wall.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "سور الصين العظيم (الصين)" },
        en: { q: "Name this landmark (or its country).", a: "Great Wall of China (China)" } },

      { points: 400,
        media: { type: "image", src: "assets/landmarks/colosseum.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "الكولوسيوم (إيطاليا، روما)" },
        en: { q: "Name this landmark (or its country).", a: "The Colosseum (Italy, Rome)" } },
      { points: 400,
        media: { type: "image", src: "assets/landmarks/sydney-opera-house.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "دار أوبرا سيدني (أستراليا)" },
        en: { q: "Name this landmark (or its country).", a: "Sydney Opera House (Australia)" } },
      { points: 400,
        media: { type: "image", src: "assets/landmarks/christ-the-redeemer.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "تمثال المسيح الفادي (البرازيل)" },
        en: { q: "Name this landmark (or its country).", a: "Christ the Redeemer (Brazil)" } },

      { points: 600,
        media: { type: "image", src: "assets/landmarks/big-ben.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "بيغ بن / برج إليزابيث (لندن، بريطانيا)" },
        en: { q: "Name this landmark (or its country).", a: "Big Ben / Elizabeth Tower (London, UK)" } },
      { points: 600,
        media: { type: "image", src: "assets/landmarks/machu-picchu.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "ماتشو بيتشو (بيرو)" },
        en: { q: "Name this landmark (or its country).", a: "Machu Picchu (Peru)" } },
      { points: 600,
        media: { type: "image", src: "assets/landmarks/petra.jpg" },
        ar: { q: "ما اسم هذا المعلم؟ (أو في أي دولة يقع؟)", a: "البتراء / الخزنة (الأردن)" },
        en: { q: "Name this landmark (or its country).", a: "Petra / The Treasury (Jordan)" } },
    ],
  },

  // ================================================================
  //  الكويت — KUWAIT
  //  Geography, history, landmarks, everyday life. The Grand Mosque is a
  //  real photograph. Kuwait Towers and Liberation Tower are AI-GENERATED
  //  illustrations, not photos: Kuwait has no freedom-of-panorama exception,
  //  so every well-framed photo of either building is non-free. Generated
  //  art sidesteps that, but it is a likeness rather than a record — swap
  //  both for the institute's own photographs when they exist.
  // ================================================================
  {
    id: "kuwait",
    ar: "الكويت",
    en: "Kuwait",
    cover: "assets/covers/kuwait.jpg",
    questions: [
      { points: 200,
        ar: { q: "ما هي العملة الرسمية لدولة الكويت؟", a: "الدينار الكويتي" },
        en: { q: "What is the official currency of Kuwait?", a: "Kuwaiti Dinar" } },
      { points: 200,
        ar: { q: "في أي عام غزا العراق دولة الكويت؟", a: "1990" },
        en: { q: "In what year did Iraq invade Kuwait?", a: "1990" } },
      { points: 200,
        media: { type: "image", src: "assets/kuwait/kuwait-towers.jpg" },
        ar: { q: "ما اسم هذا المعلم الكويتي الشهير؟", a: "أبراج الكويت" },
        en: { q: "Name this famous Kuwaiti landmark.", a: "Kuwait Towers" } },

      { points: 400,
        ar: { q: "في أي عام استقلت الكويت عن بريطانيا؟", a: "1961" },
        en: { q: "In what year did Kuwait gain independence from Britain?", a: "1961" } },
      { points: 400,
        ar: { q: "بأي نشاط اقتصادي اشتهرت الكويت قبل اكتشاف النفط؟", a: "الغوص على اللؤلؤ" },
        en: { q: "What economic activity was Kuwait known for before oil was discovered?", a: "Pearl diving" } },
      { points: 400,
        media: { type: "image", src: "assets/kuwait/liberation-tower.jpg" },
        ar: { q: "ما اسم هذا البرج الكويتي؟", a: "برج التحرير" },
        en: { q: "Name this Kuwaiti tower.", a: "Liberation Tower" } },

      // The picture stays, the giveaway goes: the old wording called it the
      // largest mosque in Kuwait, and the answer is «the Grand Mosque».
      { points: 600,
        media: { type: "image", src: "assets/kuwait/grand-mosque.jpg" },
        ar: { q: "ما اسم هذا المسجد؟", a: "المسجد الكبير" },
        en: { q: "Name this mosque.", a: "The Grand Mosque" } },
      { points: 600,
        ar: { q: "ما اسم أول حقل نفطي اكتُشف في الكويت عام 1938؟", a: "حقل برقان" },
        en: { q: "Name the first oil field discovered in Kuwait, in 1938.", a: "The Burgan field" } },
      { points: 600,
        ar: { q: "ما أكبر جزيرة كويتية من حيث المساحة؟", a: "جزيرة بوبيان" },
        en: { q: "Which is Kuwait's largest island by area?", a: "Bubiyan" } },
    ],
  },
];
