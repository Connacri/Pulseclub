/**
 * PulseClub — Catalogue complet des activités en Algérie (v1.1.0)
 * Généré depuis public/assets/aistudio/LISTE_COMPLETE_ACTIVITES_cf575ad2.md
 * 5 catégories · 30 sous-catégories · 530 activités
 * Identifiants techniques : slugs stables, non traduits.
 */

export const ACTIVITY_CATALOG_VERSION = '1.1.0';
export const ACTIVITY_CATALOG_SOURCE = 'pulseclub_catalog_v1_1';

export interface ActivityCategorySeed {
  id: string;
  fr: string;
  en: string;
  ar: string;
  sortOrder: number;
}

export interface ActivitySubcategorySeed {
  id: string;
  categoryId: string;
  fr: string;
  en: string;
  ar: string;
  sortOrder: number;
}

export interface ActivitySeed {
  id: string;
  categoryId: string;
  subcategoryId: string;
  fr: string;
  en: string;
  ar: string;
  sortOrder: number;
}

export const ACTIVITY_CATEGORIES_V1: readonly ActivityCategorySeed[] = [
  {
    "id": "sports",
    "fr": "Sports",
    "en": "Sports",
    "ar": "الرياضة",
    "sortOrder": 1
  },
  {
    "id": "culture",
    "fr": "Culture et patrimoine",
    "en": "Culture and heritage",
    "ar": "الثقافة والتراث",
    "sortOrder": 2
  },
  {
    "id": "arts",
    "fr": "Arts visuels et artisanat",
    "en": "Visual arts and crafts",
    "ar": "الفنون البصرية والحرف",
    "sortOrder": 3
  },
  {
    "id": "leisure",
    "fr": "Loisirs et activités récréatives",
    "en": "Leisure and recreational activities",
    "ar": "الترفيه والأنشطة الترفيهية",
    "sortOrder": 4
  },
  {
    "id": "education",
    "fr": "Éducation, sciences et développement",
    "en": "Education, science and personal development",
    "ar": "التعليم والعلوم والتنمية",
    "sortOrder": 5
  }
];

export const ACTIVITY_SUBCATEGORIES_V1: readonly ActivitySubcategorySeed[] = [
  {
    "id": "team-sports",
    "categoryId": "sports",
    "fr": "Sports collectifs",
    "en": "Team sports",
    "ar": "الرياضات الجماعية",
    "sortOrder": 1
  },
  {
    "id": "combat-sports",
    "categoryId": "sports",
    "fr": "Arts martiaux et sports de combat",
    "en": "Martial arts and combat sports",
    "ar": "فنون الدفاع عن النفس والرياضات القتالية",
    "sortOrder": 2
  },
  {
    "id": "fitness",
    "categoryId": "sports",
    "fr": "Fitness et remise en forme",
    "en": "Fitness and conditioning",
    "ar": "اللياقة البدنية",
    "sortOrder": 3
  },
  {
    "id": "aquatic-sports",
    "categoryId": "sports",
    "fr": "Sports aquatiques et nautiques",
    "en": "Aquatic and water sports",
    "ar": "الرياضات المائية",
    "sortOrder": 4
  },
  {
    "id": "individual-and-racket",
    "categoryId": "sports",
    "fr": "Sports individuels et de raquette",
    "en": "Individual and racket sports",
    "ar": "الرياضات الفردية ورياضات المضرب",
    "sortOrder": 5
  },
  {
    "id": "cycling-and-wheels",
    "categoryId": "sports",
    "fr": "Cyclisme et sports à roulettes",
    "en": "Cycling and wheeled sports",
    "ar": "رياضات الدراجات والعجلات",
    "sortOrder": 6
  },
  {
    "id": "motor-sports",
    "categoryId": "sports",
    "fr": "Sports mécaniques",
    "en": "Motorsports",
    "ar": "رياضات المحركات",
    "sortOrder": 7
  },
  {
    "id": "equestrian-and-animal",
    "categoryId": "sports",
    "fr": "Sports équestres et animaliers",
    "en": "Equestrian and animal sports",
    "ar": "رياضات الفروسية والحيوانات",
    "sortOrder": 8
  },
  {
    "id": "outdoor-and-mountain",
    "categoryId": "sports",
    "fr": "Sports de plein air, montagne et aventure",
    "en": "Outdoor, mountain and adventure sports",
    "ar": "رياضات الهواء الطلق والجبال والمغامرة",
    "sortOrder": 9
  },
  {
    "id": "traditional-and-board-sports",
    "categoryId": "sports",
    "fr": "Jeux sportifs et sports traditionnels",
    "en": "Traditional and cue sports",
    "ar": "الألعاب الرياضية والتقليدية",
    "sortOrder": 10
  },
  {
    "id": "adaptive-sports",
    "categoryId": "sports",
    "fr": "Sports adaptés et handisports",
    "en": "Adaptive and para sports",
    "ar": "الرياضات المكيفة والبارالمبية",
    "sortOrder": 11
  },
  {
    "id": "school-and-wellbeing",
    "categoryId": "sports",
    "fr": "Sport scolaire, universitaire et santé",
    "en": "School, university and wellness sports",
    "ar": "الرياضة المدرسية والجامعية والصحية",
    "sortOrder": 12
  },
  {
    "id": "traditional-music",
    "categoryId": "culture",
    "fr": "Musiques traditionnelles algériennes",
    "en": "Traditional Algerian music",
    "ar": "الموسيقى الجزائرية التقليدية",
    "sortOrder": 13
  },
  {
    "id": "modern-music",
    "categoryId": "culture",
    "fr": "Musiques modernes",
    "en": "Modern music",
    "ar": "الموسيقى الحديثة",
    "sortOrder": 14
  },
  {
    "id": "traditional-instruments",
    "categoryId": "culture",
    "fr": "Instruments de musique",
    "en": "Musical instruments",
    "ar": "الآلات الموسيقية",
    "sortOrder": 15
  },
  {
    "id": "folklore-and-dance",
    "categoryId": "culture",
    "fr": "Danse et folklore",
    "en": "Dance and folklore",
    "ar": "الرقص والفلكلور",
    "sortOrder": 16
  },
  {
    "id": "performing-arts",
    "categoryId": "culture",
    "fr": "Théâtre et arts de la scène",
    "en": "Theatre and performing arts",
    "ar": "المسرح وفنون الأداء",
    "sortOrder": 17
  },
  {
    "id": "history-and-heritage",
    "categoryId": "culture",
    "fr": "Histoire, patrimoine et traditions",
    "en": "History, heritage and traditions",
    "ar": "التاريخ والتراث والتقاليد",
    "sortOrder": 18
  },
  {
    "id": "literature-and-languages",
    "categoryId": "culture",
    "fr": "Littérature, écriture et langues",
    "en": "Literature, writing and languages",
    "ar": "الأدب والكتابة واللغات",
    "sortOrder": 19
  },
  {
    "id": "cinema-and-media",
    "categoryId": "culture",
    "fr": "Cinéma, audiovisuel et médias",
    "en": "Cinema, audiovisual and media",
    "ar": "السينما والسمعي البصري والإعلام",
    "sortOrder": 20
  },
  {
    "id": "visual-arts",
    "categoryId": "arts",
    "fr": "Arts visuels et plastiques",
    "en": "Visual and fine arts",
    "ar": "الفنون البصرية والتشكيلية",
    "sortOrder": 21
  },
  {
    "id": "traditional-crafts",
    "categoryId": "arts",
    "fr": "Artisanat et savoir-faire traditionnels",
    "en": "Traditional crafts and skills",
    "ar": "الصناعات التقليدية والمهارات الحرفية",
    "sortOrder": 22
  },
  {
    "id": "board-and-social-games",
    "categoryId": "leisure",
    "fr": "Jeux de société et activités ludiques",
    "en": "Board and social games",
    "ar": "ألعاب الطاولة والأنشطة الترفيهية",
    "sortOrder": 23
  },
  {
    "id": "outdoor-leisure",
    "categoryId": "leisure",
    "fr": "Loisirs de plein air",
    "en": "Outdoor recreation",
    "ar": "الأنشطة الترفيهية الخارجية",
    "sortOrder": 24
  },
  {
    "id": "dance-and-social-leisure",
    "categoryId": "leisure",
    "fr": "Danse et loisirs sociaux",
    "en": "Dance and social leisure",
    "ar": "الرقص والترفيه الاجتماعي",
    "sortOrder": 25
  },
  {
    "id": "esports",
    "categoryId": "leisure",
    "fr": "Sports électroniques et jeux vidéo",
    "en": "Esports and video games",
    "ar": "الرياضات الإلكترونية وألعاب الفيديو",
    "sortOrder": 26
  },
  {
    "id": "science-and-technology",
    "categoryId": "education",
    "fr": "Sciences et technologies",
    "en": "Science and technology",
    "ar": "العلوم والتكنولوجيا",
    "sortOrder": 27
  },
  {
    "id": "learning-and-skills",
    "categoryId": "education",
    "fr": "Apprentissage et compétences",
    "en": "Learning and skills",
    "ar": "التعلم والمهارات",
    "sortOrder": 28
  },
  {
    "id": "culinary-arts",
    "categoryId": "education",
    "fr": "Cuisine et arts culinaires",
    "en": "Culinary arts",
    "ar": "الطبخ وفنون الطهي",
    "sortOrder": 29
  },
  {
    "id": "volunteering",
    "categoryId": "education",
    "fr": "Bénévolat et engagement citoyen",
    "en": "Volunteering and civic engagement",
    "ar": "التطوع والعمل المواطني",
    "sortOrder": 30
  }
];

export const ACTIVITY_ITEMS_V1: readonly ActivitySeed[] = [
  {
    "id": "football",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Football",
    "en": "Football",
    "ar": "كرة القدم",
    "sortOrder": 1
  },
  {
    "id": "futsal",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Futsal",
    "en": "Futsal",
    "ar": "كرة القدم داخل القاعة",
    "sortOrder": 2
  },
  {
    "id": "beach-soccer",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Football de plage",
    "en": "Beach soccer",
    "ar": "كرة القدم الشاطئية",
    "sortOrder": 3
  },
  {
    "id": "handball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Handball",
    "en": "Handball",
    "ar": "كرة اليد",
    "sortOrder": 4
  },
  {
    "id": "beach-handball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Handball de plage",
    "en": "Beach handball",
    "ar": "كرة اليد الشاطئية",
    "sortOrder": 5
  },
  {
    "id": "basketball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Basketball",
    "en": "Basketball",
    "ar": "كرة السلة",
    "sortOrder": 6
  },
  {
    "id": "basketball-3x3",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Basketball 3x3",
    "en": "3x3 basketball",
    "ar": "كرة السلة 3×3",
    "sortOrder": 7
  },
  {
    "id": "volleyball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Volleyball",
    "en": "Volleyball",
    "ar": "الكرة الطائرة",
    "sortOrder": 8
  },
  {
    "id": "beach-volleyball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Beach-volley",
    "en": "Beach volleyball",
    "ar": "الكرة الطائرة الشاطئية",
    "sortOrder": 9
  },
  {
    "id": "rugby",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Rugby",
    "en": "Rugby",
    "ar": "الرجبي",
    "sortOrder": 10
  },
  {
    "id": "hockey",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Hockey",
    "en": "Hockey",
    "ar": "الهوكي",
    "sortOrder": 11
  },
  {
    "id": "baseball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Baseball",
    "en": "Baseball",
    "ar": "البيسبول",
    "sortOrder": 12
  },
  {
    "id": "softball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Softball",
    "en": "Softball",
    "ar": "السوفتبول",
    "sortOrder": 13
  },
  {
    "id": "cricket",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Cricket",
    "en": "Cricket",
    "ar": "الكريكيت",
    "sortOrder": 14
  },
  {
    "id": "water-polo",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Water-polo",
    "en": "Water polo",
    "ar": "كرة الماء",
    "sortOrder": 15
  },
  {
    "id": "tchoukball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Tchoukball",
    "en": "Tchoukball",
    "ar": "التشوكبول",
    "sortOrder": 16
  },
  {
    "id": "kin-ball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Kin-ball",
    "en": "Kin-ball",
    "ar": "كين بول",
    "sortOrder": 17
  },
  {
    "id": "floorball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Floorball",
    "en": "Floorball",
    "ar": "فلوربول",
    "sortOrder": 18
  },
  {
    "id": "dodgeball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Dodgeball",
    "en": "Dodgeball",
    "ar": "كرة المراوغة",
    "sortOrder": 19
  },
  {
    "id": "sepak-takraw",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Sepak takraw",
    "en": "Sepak takraw",
    "ar": "سيباك تاكرو",
    "sortOrder": 20
  },
  {
    "id": "netball",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Netball",
    "en": "Netball",
    "ar": "كرة الشبكة",
    "sortOrder": 21
  },
  {
    "id": "ultimate",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Ultimate frisbee",
    "en": "Ultimate frisbee",
    "ar": "الفريسبي الجماعي",
    "sortOrder": 22
  },
  {
    "id": "flag-football",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Flag football",
    "en": "Flag football",
    "ar": "كرة القدم الأمريكية بالأعلام",
    "sortOrder": 23
  },
  {
    "id": "american-football",
    "categoryId": "sports",
    "subcategoryId": "team-sports",
    "fr": "Football américain",
    "en": "American football",
    "ar": "كرة القدم الأمريكية",
    "sortOrder": 24
  },
  {
    "id": "boxing",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Boxe anglaise",
    "en": "Boxing",
    "ar": "الملاكمة",
    "sortOrder": 25
  },
  {
    "id": "kickboxing",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Kick-boxing",
    "en": "Kickboxing",
    "ar": "الكيك بوكسينغ",
    "sortOrder": 26
  },
  {
    "id": "muay-thai",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Muay-thaï",
    "en": "Muay Thai",
    "ar": "المواي تاي",
    "sortOrder": 27
  },
  {
    "id": "mma",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "MMA",
    "en": "MMA",
    "ar": "الفنون القتالية المختلطة",
    "sortOrder": 28
  },
  {
    "id": "full-contact",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Full-contact",
    "en": "Full-contact",
    "ar": "القتال الكامل",
    "sortOrder": 29
  },
  {
    "id": "savate",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Savate",
    "en": "French boxing (Savate)",
    "ar": "السافات",
    "sortOrder": 30
  },
  {
    "id": "judo",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Judo",
    "en": "Judo",
    "ar": "الجودو",
    "sortOrder": 31
  },
  {
    "id": "karate",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Karaté",
    "en": "Karate",
    "ar": "الكاراتيه",
    "sortOrder": 32
  },
  {
    "id": "taekwondo",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Taekwondo",
    "en": "Taekwondo",
    "ar": "التايكواندو",
    "sortOrder": 33
  },
  {
    "id": "kung-fu",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Kung-fu",
    "en": "Kung fu",
    "ar": "الكونغ فو",
    "sortOrder": 34
  },
  {
    "id": "wushu",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Wushu",
    "en": "Wushu",
    "ar": "الووشو",
    "sortOrder": 35
  },
  {
    "id": "sanda",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Sanda",
    "en": "Sanda",
    "ar": "الساندا",
    "sortOrder": 36
  },
  {
    "id": "aikido",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Aïkido",
    "en": "Aikido",
    "ar": "الأيكيدو",
    "sortOrder": 37
  },
  {
    "id": "jiu-jitsu",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Jiu-jitsu",
    "en": "Jujutsu",
    "ar": "الجوجيتسو",
    "sortOrder": 38
  },
  {
    "id": "brazilian-jiu-jitsu",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Jiu-jitsu brésilien",
    "en": "Brazilian jiu-jitsu",
    "ar": "الجوجيتسو البرازيلية",
    "sortOrder": 39
  },
  {
    "id": "wrestling",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Lutte",
    "en": "Wrestling",
    "ar": "المصارعة",
    "sortOrder": 40
  },
  {
    "id": "greco-roman-wrestling",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Lutte gréco-romaine",
    "en": "Greco-Roman wrestling",
    "ar": "المصارعة الإغريقية الرومانية",
    "sortOrder": 41
  },
  {
    "id": "freestyle-wrestling",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Lutte libre",
    "en": "Freestyle wrestling",
    "ar": "المصارعة الحرة",
    "sortOrder": 42
  },
  {
    "id": "sambo",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Sambo",
    "en": "Sambo",
    "ar": "السامبو",
    "sortOrder": 43
  },
  {
    "id": "kendo",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Kendo",
    "en": "Kendo",
    "ar": "الكيندو",
    "sortOrder": 44
  },
  {
    "id": "krav-maga",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Krav Maga",
    "en": "Krav Maga",
    "ar": "كراف ماغا",
    "sortOrder": 45
  },
  {
    "id": "capoeira",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Capoeira",
    "en": "Capoeira",
    "ar": "الكابويرا",
    "sortOrder": 46
  },
  {
    "id": "self-defense",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Self-défense",
    "en": "Self-defense",
    "ar": "الدفاع عن النفس",
    "sortOrder": 47
  },
  {
    "id": "vovinam",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Vovinam Viet Vo Dao",
    "en": "Vovinam",
    "ar": "الفوفينام",
    "sortOrder": 48
  },
  {
    "id": "kempo",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Kempo",
    "en": "Kempo",
    "ar": "الكيمبو",
    "sortOrder": 49
  },
  {
    "id": "yoseikan-budo",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Yoseikan Budo",
    "en": "Yoseikan Budo",
    "ar": "يوسيكان بودو",
    "sortOrder": 50
  },
  {
    "id": "kyokushin",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Karaté Kyokushin",
    "en": "Kyokushin karate",
    "ar": "كاراتيه كيوكوشنكاي",
    "sortOrder": 51
  },
  {
    "id": "hapkido",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Hapkido",
    "en": "Hapkido",
    "ar": "الهابكيدو",
    "sortOrder": 52
  },
  {
    "id": "kudo",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Kudo",
    "en": "Kudo",
    "ar": "الكودو",
    "sortOrder": 53
  },
  {
    "id": "grappling",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Grappling",
    "en": "Grappling",
    "ar": "الغرابلينغ",
    "sortOrder": 54
  },
  {
    "id": "arm-wrestling",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Bras de fer sportif",
    "en": "Arm wrestling",
    "ar": "مصارعة الأذرع",
    "sortOrder": 55
  },
  {
    "id": "fencing",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Escrime",
    "en": "Fencing",
    "ar": "المبارزة",
    "sortOrder": 56
  },
  {
    "id": "tai-chi",
    "categoryId": "sports",
    "subcategoryId": "combat-sports",
    "fr": "Tai-chi-chuan",
    "en": "Tai chi",
    "ar": "التاي تشي",
    "sortOrder": 57
  },
  {
    "id": "fitness",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Fitness",
    "en": "Fitness",
    "ar": "الفتنس",
    "sortOrder": 58
  },
  {
    "id": "bodybuilding",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Musculation et bodybuilding",
    "en": "Bodybuilding",
    "ar": "كمال الأجسام",
    "sortOrder": 59
  },
  {
    "id": "powerlifting",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Powerlifting",
    "en": "Powerlifting",
    "ar": "رفع القوة",
    "sortOrder": 60
  },
  {
    "id": "weightlifting",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Haltérophilie",
    "en": "Weightlifting",
    "ar": "رفع الأثقال",
    "sortOrder": 61
  },
  {
    "id": "crossfit",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "CrossFit",
    "en": "CrossFit",
    "ar": "كروس فيت",
    "sortOrder": 62
  },
  {
    "id": "cross-training",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Cross-training",
    "en": "Cross-training",
    "ar": "التدريب المتنوع",
    "sortOrder": 63
  },
  {
    "id": "street-workout",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Street workout",
    "en": "Street workout",
    "ar": "التمارين في الهواء الطلق",
    "sortOrder": 64
  },
  {
    "id": "calisthenics",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Calisthenics",
    "en": "Calisthenics",
    "ar": "تمارين وزن الجسم",
    "sortOrder": 65
  },
  {
    "id": "pilates",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Pilates",
    "en": "Pilates",
    "ar": "البيلاتس",
    "sortOrder": 66
  },
  {
    "id": "yoga",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Yoga",
    "en": "Yoga",
    "ar": "اليوغا",
    "sortOrder": 67
  },
  {
    "id": "zumba",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Zumba",
    "en": "Zumba",
    "ar": "الزومبا",
    "sortOrder": 68
  },
  {
    "id": "aerobics",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Aérobic",
    "en": "Aerobics",
    "ar": "الأيروبيك",
    "sortOrder": 69
  },
  {
    "id": "step",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Step",
    "en": "Step aerobics",
    "ar": "تمارين الستيب",
    "sortOrder": 70
  },
  {
    "id": "spinning",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Spinning",
    "en": "Spinning",
    "ar": "سبينينغ",
    "sortOrder": 71
  },
  {
    "id": "hiit",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "HIIT",
    "en": "HIIT",
    "ar": "التدريب المتواتر عالي الكثافة",
    "sortOrder": 72
  },
  {
    "id": "cardio",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Cardio-training",
    "en": "Cardio training",
    "ar": "تمارين القلب",
    "sortOrder": 73
  },
  {
    "id": "circuit-training",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Circuit training",
    "en": "Circuit training",
    "ar": "التدريب الدائري",
    "sortOrder": 74
  },
  {
    "id": "stretching",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Stretching",
    "en": "Stretching",
    "ar": "تمارين التمدد",
    "sortOrder": 75
  },
  {
    "id": "mobility",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Mobilité articulaire",
    "en": "Mobility training",
    "ar": "تمارين المرونة الحركية",
    "sortOrder": 76
  },
  {
    "id": "gymnastics",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Gymnastique",
    "en": "Gymnastics",
    "ar": "الجمباز",
    "sortOrder": 77
  },
  {
    "id": "artistic-gymnastics",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Gymnastique artistique",
    "en": "Artistic gymnastics",
    "ar": "الجمباز الفني",
    "sortOrder": 78
  },
  {
    "id": "rhythmic-gymnastics",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Gymnastique rythmique",
    "en": "Rhythmic gymnastics",
    "ar": "الجمباز الإيقاعي",
    "sortOrder": 79
  },
  {
    "id": "aerobic-gymnastics",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Gymnastique aérobic",
    "en": "Aerobic gymnastics",
    "ar": "جمباز الأيروبيك",
    "sortOrder": 80
  },
  {
    "id": "physical-preparation",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Préparation physique",
    "en": "Athletic conditioning",
    "ar": "الإعداد البدني",
    "sortOrder": 81
  },
  {
    "id": "sports-rehabilitation",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Réathlétisation",
    "en": "Sports rehabilitation",
    "ar": "إعادة التأهيل الرياضي",
    "sortOrder": 82
  },
  {
    "id": "nordic-walking",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Marche nordique",
    "en": "Nordic walking",
    "ar": "المشي النوردي",
    "sortOrder": 83
  },
  {
    "id": "brisk-walking",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Marche sportive",
    "en": "Fitness walking",
    "ar": "المشي الرياضي",
    "sortOrder": 84
  },
  {
    "id": "pole-fitness",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Pole fitness",
    "en": "Pole fitness",
    "ar": "لياقة العمود",
    "sortOrder": 85
  },
  {
    "id": "aquabike",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Aquabike",
    "en": "Aqua cycling",
    "ar": "الدراجة المائية",
    "sortOrder": 86
  },
  {
    "id": "prenatal-fitness",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Gymnastique prénatale",
    "en": "Prenatal fitness",
    "ar": "رياضة الحوامل",
    "sortOrder": 87
  },
  {
    "id": "meditation",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Méditation",
    "en": "Meditation",
    "ar": "التأمل",
    "sortOrder": 88
  },
  {
    "id": "sophrology",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Sophrologie",
    "en": "Sophrology",
    "ar": "السوفرولوجيا",
    "sortOrder": 89
  },
  {
    "id": "trampoline",
    "categoryId": "sports",
    "subcategoryId": "fitness",
    "fr": "Trampoline",
    "en": "Trampoline",
    "ar": "الترامبولين",
    "sortOrder": 90
  },
  {
    "id": "swimming",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Natation",
    "en": "Swimming",
    "ar": "السباحة",
    "sortOrder": 91
  },
  {
    "id": "open-water-swimming",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Nage en eau libre",
    "en": "Open-water swimming",
    "ar": "السباحة في المياه المفتوحة",
    "sortOrder": 92
  },
  {
    "id": "artistic-swimming",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Natation artistique",
    "en": "Artistic swimming",
    "ar": "السباحة الفنية",
    "sortOrder": 93
  },
  {
    "id": "diving",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Plongeon",
    "en": "Diving",
    "ar": "الغطس",
    "sortOrder": 94
  },
  {
    "id": "scuba-diving",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Plongée sous-marine",
    "en": "Scuba diving",
    "ar": "الغوص تحت الماء",
    "sortOrder": 95
  },
  {
    "id": "freediving",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Apnée",
    "en": "Freediving",
    "ar": "الغوص الحر",
    "sortOrder": 96
  },
  {
    "id": "lifesaving",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Sauvetage aquatique",
    "en": "Lifesaving",
    "ar": "الإنقاذ المائي",
    "sortOrder": 97
  },
  {
    "id": "aquagym",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Aquagym",
    "en": "Water aerobics",
    "ar": "التمارين المائية",
    "sortOrder": 98
  },
  {
    "id": "surf",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Surf",
    "en": "Surfing",
    "ar": "ركوب الأمواج",
    "sortOrder": 99
  },
  {
    "id": "bodyboard",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Bodyboard",
    "en": "Bodyboarding",
    "ar": "بودي بورد",
    "sortOrder": 100
  },
  {
    "id": "windsurf",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Planche à voile",
    "en": "Windsurfing",
    "ar": "ركوب الأمواج الشراعي",
    "sortOrder": 101
  },
  {
    "id": "kitesurf",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Kitesurf",
    "en": "Kitesurfing",
    "ar": "كايت سيرف",
    "sortOrder": 102
  },
  {
    "id": "sup",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Stand-up paddle",
    "en": "Stand-up paddleboarding",
    "ar": "التجديف وقوفاً",
    "sortOrder": 103
  },
  {
    "id": "kayak",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Kayak",
    "en": "Kayaking",
    "ar": "الكياك",
    "sortOrder": 104
  },
  {
    "id": "canoe",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Canoë",
    "en": "Canoeing",
    "ar": "التجديف بالقارب",
    "sortOrder": 105
  },
  {
    "id": "rowing",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Aviron",
    "en": "Rowing",
    "ar": "التجديف",
    "sortOrder": 106
  },
  {
    "id": "sailing",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Voile",
    "en": "Sailing",
    "ar": "الإبحار الشراعي",
    "sortOrder": 107
  },
  {
    "id": "waterski",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Ski nautique",
    "en": "Water skiing",
    "ar": "التزلج على الماء",
    "sortOrder": 108
  },
  {
    "id": "wakeboard",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Wakeboard",
    "en": "Wakeboarding",
    "ar": "ويك بورد",
    "sortOrder": 109
  },
  {
    "id": "jetski",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Jet-ski",
    "en": "Jet skiing",
    "ar": "الدراجات المائية",
    "sortOrder": 110
  },
  {
    "id": "sport-fishing",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Pêche sportive",
    "en": "Sport fishing",
    "ar": "الصيد الرياضي",
    "sortOrder": 111
  },
  {
    "id": "underwater-fishing",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Pêche sous-marine",
    "en": "Spearfishing",
    "ar": "الصيد تحت الماء",
    "sortOrder": 112
  },
  {
    "id": "rafting",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Rafting",
    "en": "White-water rafting",
    "ar": "التجديف النهري",
    "sortOrder": 113
  },
  {
    "id": "canyoning",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Canyoning",
    "en": "Canyoning",
    "ar": "الكانيونينغ",
    "sortOrder": 114
  },
  {
    "id": "finswimming",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Nage avec palmes",
    "en": "Finswimming",
    "ar": "السباحة بالزعانف",
    "sortOrder": 115
  },
  {
    "id": "snorkeling",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Randonnée palmée",
    "en": "Snorkelling",
    "ar": "الغطس السطحي",
    "sortOrder": 116
  },
  {
    "id": "dragon-boat",
    "categoryId": "sports",
    "subcategoryId": "aquatic-sports",
    "fr": "Bateau-dragon",
    "en": "Dragon boat",
    "ar": "قوارب التنين",
    "sortOrder": 117
  },
  {
    "id": "athletics",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Athlétisme",
    "en": "Athletics",
    "ar": "ألعاب القوى",
    "sortOrder": 118
  },
  {
    "id": "running",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Course à pied",
    "en": "Running",
    "ar": "الجري",
    "sortOrder": 119
  },
  {
    "id": "marathon",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Marathon",
    "en": "Marathon",
    "ar": "الماراثون",
    "sortOrder": 120
  },
  {
    "id": "trail-running",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Trail",
    "en": "Trail running",
    "ar": "الجري الجبلي",
    "sortOrder": 121
  },
  {
    "id": "triathlon",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Triathlon",
    "en": "Triathlon",
    "ar": "الترياثلون",
    "sortOrder": 122
  },
  {
    "id": "modern-pentathlon",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Pentathlon moderne",
    "en": "Modern pentathlon",
    "ar": "الخماسي الحديث",
    "sortOrder": 123
  },
  {
    "id": "tennis",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Tennis",
    "en": "Tennis",
    "ar": "التنس",
    "sortOrder": 124
  },
  {
    "id": "table-tennis",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Tennis de table",
    "en": "Table tennis",
    "ar": "تنس الطاولة",
    "sortOrder": 125
  },
  {
    "id": "badminton",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Badminton",
    "en": "Badminton",
    "ar": "الريشة الطائرة",
    "sortOrder": 126
  },
  {
    "id": "padel",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Padel",
    "en": "Padel",
    "ar": "البادل",
    "sortOrder": 127
  },
  {
    "id": "squash",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Squash",
    "en": "Squash",
    "ar": "الإسكواش",
    "sortOrder": 128
  },
  {
    "id": "pickleball",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Pickleball",
    "en": "Pickleball",
    "ar": "بيكل بول",
    "sortOrder": 129
  },
  {
    "id": "racquetball",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Racquetball",
    "en": "Racquetball",
    "ar": "راكيت بول",
    "sortOrder": 130
  },
  {
    "id": "archery",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Tir à l’arc",
    "en": "Archery",
    "ar": "الرماية بالقوس",
    "sortOrder": 131
  },
  {
    "id": "sport-shooting",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Tir sportif",
    "en": "Sport shooting",
    "ar": "الرماية الرياضية",
    "sortOrder": 132
  },
  {
    "id": "golf",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Golf",
    "en": "Golf",
    "ar": "الغولف",
    "sortOrder": 133
  },
  {
    "id": "mini-golf",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Mini-golf",
    "en": "Mini golf",
    "ar": "الغولف المصغر",
    "sortOrder": 134
  },
  {
    "id": "bowling",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Bowling",
    "en": "Bowling",
    "ar": "البولينغ",
    "sortOrder": 135
  },
  {
    "id": "billiards",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Billard",
    "en": "Billiards",
    "ar": "البلياردو",
    "sortOrder": 136
  },
  {
    "id": "chess",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Échecs",
    "en": "Chess",
    "ar": "الشطرنج",
    "sortOrder": 137
  },
  {
    "id": "draughts",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Jeu de dames",
    "en": "Draughts",
    "ar": "لعبة الداما",
    "sortOrder": 138
  },
  {
    "id": "bridge",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Bridge",
    "en": "Contract bridge",
    "ar": "البريدج",
    "sortOrder": 139
  },
  {
    "id": "cross-country",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Cross-country",
    "en": "Cross-country running",
    "ar": "العدو الريفي",
    "sortOrder": 140
  },
  {
    "id": "beach-tennis",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Beach tennis",
    "en": "Beach tennis",
    "ar": "التنس الشاطئي",
    "sortOrder": 141
  },
  {
    "id": "darts",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Fléchettes",
    "en": "Darts",
    "ar": "رمي السهام",
    "sortOrder": 142
  },
  {
    "id": "table-football",
    "categoryId": "sports",
    "subcategoryId": "individual-and-racket",
    "fr": "Baby-foot",
    "en": "Table football",
    "ar": "كرة الطاولة المصغرة",
    "sortOrder": 143
  },
  {
    "id": "road-cycling",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Cyclisme sur route",
    "en": "Road cycling",
    "ar": "سباق الدراجات على الطريق",
    "sortOrder": 144
  },
  {
    "id": "track-cycling",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Cyclisme sur piste",
    "en": "Track cycling",
    "ar": "سباق الدراجات على المضمار",
    "sortOrder": 145
  },
  {
    "id": "mountain-biking",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "VTT",
    "en": "Mountain biking",
    "ar": "الدراجات الجبلية",
    "sortOrder": 146
  },
  {
    "id": "bmx",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "BMX",
    "en": "BMX",
    "ar": "بي إم إكس",
    "sortOrder": 147
  },
  {
    "id": "cycle-touring",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Cyclotourisme",
    "en": "Cycle touring",
    "ar": "السياحة بالدراجات",
    "sortOrder": 148
  },
  {
    "id": "skateboarding",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Skateboard",
    "en": "Skateboarding",
    "ar": "التزلج على اللوح",
    "sortOrder": 149
  },
  {
    "id": "roller-skating",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Roller",
    "en": "Roller skating",
    "ar": "التزلج بالعجلات",
    "sortOrder": 150
  },
  {
    "id": "speed-skating",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Patinage de vitesse",
    "en": "Speed skating",
    "ar": "التزلج السريع",
    "sortOrder": 151
  },
  {
    "id": "figure-skating",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Patinage artistique",
    "en": "Figure skating",
    "ar": "التزلج الفني",
    "sortOrder": 152
  },
  {
    "id": "parkour",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Parkour",
    "en": "Parkour",
    "ar": "الباركور",
    "sortOrder": 153
  },
  {
    "id": "scooter-freestyle",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Trottinette freestyle",
    "en": "Freestyle scooter",
    "ar": "السكوتر الحر",
    "sortOrder": 154
  },
  {
    "id": "roller-hockey",
    "categoryId": "sports",
    "subcategoryId": "cycling-and-wheels",
    "fr": "Roller hockey",
    "en": "Roller hockey",
    "ar": "هوكي العجلات",
    "sortOrder": 155
  },
  {
    "id": "karting",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Karting",
    "en": "Karting",
    "ar": "الكارتينغ",
    "sortOrder": 156
  },
  {
    "id": "auto-racing",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Course automobile",
    "en": "Auto racing",
    "ar": "سباق السيارات",
    "sortOrder": 157
  },
  {
    "id": "rally",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Rallye automobile",
    "en": "Rally racing",
    "ar": "الراليات",
    "sortOrder": 158
  },
  {
    "id": "drifting",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Drift",
    "en": "Drifting",
    "ar": "الدريفت",
    "sortOrder": 159
  },
  {
    "id": "motocross",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Motocross",
    "en": "Motocross",
    "ar": "موتوكروس",
    "sortOrder": 160
  },
  {
    "id": "enduro-motorcycle",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Enduro moto",
    "en": "Motorcycle enduro",
    "ar": "إندورو الدراجات النارية",
    "sortOrder": 161
  },
  {
    "id": "motorcycle-trial",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Trial moto",
    "en": "Motorcycle trials",
    "ar": "ترايل الدراجات النارية",
    "sortOrder": 162
  },
  {
    "id": "motorcycle-racing",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Course de vitesse moto",
    "en": "Motorcycle road racing",
    "ar": "سباق الدراجات النارية",
    "sortOrder": 163
  },
  {
    "id": "quad",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Quad",
    "en": "Quad biking",
    "ar": "الدراجات رباعية الدفع",
    "sortOrder": 164
  },
  {
    "id": "offroad-racing",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Rallye tout-terrain",
    "en": "Off-road racing",
    "ar": "سباقات الطرق الوعرة",
    "sortOrder": 165
  },
  {
    "id": "hillclimb",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Course de côte",
    "en": "Hill climb",
    "ar": "سباق المرتفعات",
    "sortOrder": 166
  },
  {
    "id": "model-aeronautics",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Aéromodélisme",
    "en": "Aeromodelling",
    "ar": "نمذجة الطائرات",
    "sortOrder": 167
  },
  {
    "id": "drone-racing",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Course de drones",
    "en": "Drone racing",
    "ar": "سباق الطائرات المسيرة",
    "sortOrder": 168
  },
  {
    "id": "sim-racing",
    "categoryId": "sports",
    "subcategoryId": "motor-sports",
    "fr": "Simulation automobile",
    "en": "Sim racing",
    "ar": "محاكاة سباق السيارات",
    "sortOrder": 169
  },
  {
    "id": "horse-riding",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Équitation",
    "en": "Horse riding",
    "ar": "الفروسية",
    "sortOrder": 170
  },
  {
    "id": "show-jumping",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Saut d’obstacles",
    "en": "Show jumping",
    "ar": "قفز الحواجز",
    "sortOrder": 171
  },
  {
    "id": "dressage",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Dressage",
    "en": "Dressage",
    "ar": "الترويض",
    "sortOrder": 172
  },
  {
    "id": "eventing",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Concours complet",
    "en": "Eventing",
    "ar": "الفروسية الثلاثية",
    "sortOrder": 173
  },
  {
    "id": "endurance-riding",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Endurance équestre",
    "en": "Endurance riding",
    "ar": "القدرة والتحمل للفروسية",
    "sortOrder": 174
  },
  {
    "id": "vaulting",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Voltige équestre",
    "en": "Equestrian vaulting",
    "ar": "الجمباز على الخيل",
    "sortOrder": 175
  },
  {
    "id": "polo",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Polo",
    "en": "Polo",
    "ar": "البولو",
    "sortOrder": 176
  },
  {
    "id": "carriage-driving",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Attelage",
    "en": "Carriage driving",
    "ar": "قيادة العربات",
    "sortOrder": 177
  },
  {
    "id": "equestrian-hiking",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Randonnée équestre",
    "en": "Horse trekking",
    "ar": "الرحلات على الخيل",
    "sortOrder": 178
  },
  {
    "id": "dog-agility",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Agility canine",
    "en": "Dog agility",
    "ar": "رشاقة الكلاب",
    "sortOrder": 179
  },
  {
    "id": "dog-sports",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Sports cynophiles",
    "en": "Dog sports",
    "ar": "رياضات الكلاب",
    "sortOrder": 180
  },
  {
    "id": "fantasia",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Fantasia (tbourida)",
    "en": "Fantasia equestrian show",
    "ar": "الفنتازيا",
    "sortOrder": 181
  },
  {
    "id": "camel-racing",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Course de méharis",
    "en": "Camel racing",
    "ar": "سباق الإبل (المهاري)",
    "sortOrder": 182
  },
  {
    "id": "falconry",
    "categoryId": "sports",
    "subcategoryId": "equestrian-and-animal",
    "fr": "Fauconnerie",
    "en": "Falconry",
    "ar": "الصقارة",
    "sortOrder": 183
  },
  {
    "id": "hiking",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Randonnée",
    "en": "Hiking",
    "ar": "المشي الجبلي",
    "sortOrder": 184
  },
  {
    "id": "trekking",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Trekking",
    "en": "Trekking",
    "ar": "الرحلات الطويلة",
    "sortOrder": 185
  },
  {
    "id": "mountaineering",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Alpinisme",
    "en": "Mountaineering",
    "ar": "تسلق الجبال",
    "sortOrder": 186
  },
  {
    "id": "climbing",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Escalade",
    "en": "Climbing",
    "ar": "تسلق الصخور",
    "sortOrder": 187
  },
  {
    "id": "bouldering",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Escalade de bloc",
    "en": "Bouldering",
    "ar": "تسلق الصخور القصيرة",
    "sortOrder": 188
  },
  {
    "id": "via-ferrata",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Via ferrata",
    "en": "Via ferrata",
    "ar": "المسار الحديدي الجبلي",
    "sortOrder": 189
  },
  {
    "id": "skiing",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Ski",
    "en": "Skiing",
    "ar": "التزلج",
    "sortOrder": 190
  },
  {
    "id": "snowboarding",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Snowboard",
    "en": "Snowboarding",
    "ar": "التزلج على اللوح الثلجي",
    "sortOrder": 191
  },
  {
    "id": "paragliding",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Parapente",
    "en": "Paragliding",
    "ar": "الطيران المظلي",
    "sortOrder": 192
  },
  {
    "id": "skydiving",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Parachutisme",
    "en": "Skydiving",
    "ar": "القفز بالمظلات",
    "sortOrder": 193
  },
  {
    "id": "hang-gliding",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Deltaplane",
    "en": "Hang gliding",
    "ar": "الطيران الشراعي المعلق",
    "sortOrder": 194
  },
  {
    "id": "ultralight-aviation",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "ULM",
    "en": "Microlight aviation",
    "ar": "الطيران الخفيف",
    "sortOrder": 195
  },
  {
    "id": "orienteering",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Course d’orientation",
    "en": "Orienteering",
    "ar": "رياضة التوجيه",
    "sortOrder": 196
  },
  {
    "id": "caving",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Spéléologie",
    "en": "Caving",
    "ar": "استكشاف الكهوف",
    "sortOrder": 197
  },
  {
    "id": "adventure-racing",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Course aventure",
    "en": "Adventure racing",
    "ar": "سباقات المغامرة",
    "sortOrder": 198
  },
  {
    "id": "sandboarding",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Sandboard",
    "en": "Sandboarding",
    "ar": "التزلج على الرمال",
    "sortOrder": 199
  },
  {
    "id": "desert-trekking",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Méharée et trek saharien",
    "en": "Desert trekking",
    "ar": "الرحلات الصحراوية",
    "sortOrder": 200
  },
  {
    "id": "zipline",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Tyrolienne",
    "en": "Zip lining",
    "ar": "الانزلاق بالحبل",
    "sortOrder": 201
  },
  {
    "id": "slackline",
    "categoryId": "sports",
    "subcategoryId": "outdoor-and-mountain",
    "fr": "Slackline",
    "en": "Slacklining",
    "ar": "المشي على الحبل المرن",
    "sortOrder": 202
  },
  {
    "id": "petanque",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Pétanque",
    "en": "Pétanque",
    "ar": "البيتانك",
    "sortOrder": 203
  },
  {
    "id": "boules-lyonnaise",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Boules lyonnaises",
    "en": "Lyonnaise bowls",
    "ar": "الكرة الحديدية",
    "sortOrder": 204
  },
  {
    "id": "boccia",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Boccia",
    "en": "Boccia",
    "ar": "البوتشيا",
    "sortOrder": 205
  },
  {
    "id": "traditional-algerian-games",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Jeux traditionnels algériens",
    "en": "Traditional Algerian games",
    "ar": "الألعاب التقليدية الجزائرية",
    "sortOrder": 206
  },
  {
    "id": "traditional-wrestling",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Lutte traditionnelle",
    "en": "Traditional wrestling",
    "ar": "المصارعة التقليدية",
    "sortOrder": 207
  },
  {
    "id": "strength-games",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Jeux de force traditionnels",
    "en": "Traditional strength games",
    "ar": "ألعاب القوة التقليدية",
    "sortOrder": 208
  },
  {
    "id": "snooker",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Snooker",
    "en": "Snooker",
    "ar": "السنوكر",
    "sortOrder": 209
  },
  {
    "id": "pool",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Billard américain",
    "en": "Pool",
    "ar": "البلياردو الأمريكي",
    "sortOrder": 210
  },
  {
    "id": "el-kora",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Koura (jeu de crosse traditionnel)",
    "en": "Traditional Algerian stick game",
    "ar": "لعبة الكرة التقليدية",
    "sortOrder": 211
  },
  {
    "id": "kharbga",
    "categoryId": "sports",
    "subcategoryId": "traditional-and-board-sports",
    "fr": "Kharbga",
    "en": "Kharbga board game",
    "ar": "الخربقة",
    "sortOrder": 212
  },
  {
    "id": "para-athletics",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Athlétisme handisport",
    "en": "Para athletics",
    "ar": "ألعاب القوى البارالمبية",
    "sortOrder": 213
  },
  {
    "id": "wheelchair-basketball",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Basket fauteuil",
    "en": "Wheelchair basketball",
    "ar": "كرة السلة على الكراسي",
    "sortOrder": 214
  },
  {
    "id": "wheelchair-rugby",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Rugby fauteuil",
    "en": "Wheelchair rugby",
    "ar": "الرجبي على الكراسي",
    "sortOrder": 215
  },
  {
    "id": "wheelchair-tennis",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Tennis fauteuil",
    "en": "Wheelchair tennis",
    "ar": "التنس على الكراسي",
    "sortOrder": 216
  },
  {
    "id": "blind-football",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Cécifoot",
    "en": "Blind football",
    "ar": "كرة القدم للمكفوفين",
    "sortOrder": 217
  },
  {
    "id": "amputee-football",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Football pour amputés",
    "en": "Amputee football",
    "ar": "كرة القدم للمبتورين",
    "sortOrder": 218
  },
  {
    "id": "goalball",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Goalball",
    "en": "Goalball",
    "ar": "كرة الهدف",
    "sortOrder": 219
  },
  {
    "id": "para-swimming",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Natation handisport",
    "en": "Para swimming",
    "ar": "السباحة البارالمبية",
    "sortOrder": 220
  },
  {
    "id": "para-judo",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Judo handisport",
    "en": "Para judo",
    "ar": "الجودو البارالمبي",
    "sortOrder": 221
  },
  {
    "id": "para-taekwondo",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Para-taekwondo",
    "en": "Para taekwondo",
    "ar": "التايكواندو البارالمبي",
    "sortOrder": 222
  },
  {
    "id": "para-cycling",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Para-cyclisme",
    "en": "Para cycling",
    "ar": "الدراجات البارالمبية",
    "sortOrder": 223
  },
  {
    "id": "para-badminton",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Para-badminton",
    "en": "Para badminton",
    "ar": "الريشة الطائرة البارالمبية",
    "sortOrder": 224
  },
  {
    "id": "deaf-sports",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Sports pour sourds",
    "en": "Deaf sports",
    "ar": "رياضة الصم",
    "sortOrder": 225
  },
  {
    "id": "adapted-physical-activity",
    "categoryId": "sports",
    "subcategoryId": "adaptive-sports",
    "fr": "Activités physiques adaptées",
    "en": "Adapted physical activity",
    "ar": "النشاط البدني المكيف",
    "sortOrder": 226
  },
  {
    "id": "school-sports",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Sport scolaire",
    "en": "School sports",
    "ar": "الرياضة المدرسية",
    "sortOrder": 227
  },
  {
    "id": "university-sports",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Sport universitaire",
    "en": "University sports",
    "ar": "الرياضة الجامعية",
    "sortOrder": 228
  },
  {
    "id": "multisport-initiation",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Initiation multisport",
    "en": "Multi-sport introduction",
    "ar": "التعريف بالرياضات المتعددة",
    "sortOrder": 229
  },
  {
    "id": "baby-sport",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Baby-sport",
    "en": "Baby sports",
    "ar": "رياضة الرضع والأطفال الصغار",
    "sortOrder": 230
  },
  {
    "id": "sports-for-all",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Sport pour tous",
    "en": "Sports for all",
    "ar": "الرياضة للجميع",
    "sortOrder": 231
  },
  {
    "id": "corporate-sport",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Sport en entreprise",
    "en": "Corporate sports",
    "ar": "الرياضة في العمل",
    "sortOrder": 232
  },
  {
    "id": "senior-fitness",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Sport pour seniors",
    "en": "Senior fitness",
    "ar": "رياضة كبار السن",
    "sortOrder": 233
  },
  {
    "id": "health-sport",
    "categoryId": "sports",
    "subcategoryId": "school-and-wellbeing",
    "fr": "Sport santé",
    "en": "Health-oriented exercise",
    "ar": "الرياضة الصحية",
    "sortOrder": 234
  },
  {
    "id": "rai",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Raï",
    "en": "Raï",
    "ar": "الراي",
    "sortOrder": 235
  },
  {
    "id": "chaabi",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Chaâbi",
    "en": "Chaâbi",
    "ar": "الشعبي",
    "sortOrder": 236
  },
  {
    "id": "andalusian-music",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Musique andalouse",
    "en": "Andalusian music",
    "ar": "الموسيقى الأندلسية",
    "sortOrder": 237
  },
  {
    "id": "hawzi",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Hawzi",
    "en": "Hawzi",
    "ar": "الحوزي",
    "sortOrder": 238
  },
  {
    "id": "aaroubi",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Aâroubi",
    "en": "Aâroubi",
    "ar": "العروبي",
    "sortOrder": 239
  },
  {
    "id": "malouf",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Malouf",
    "en": "Malouf",
    "ar": "المالوف",
    "sortOrder": 240
  },
  {
    "id": "gharnati",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Gharnati",
    "en": "Gharnati",
    "ar": "الغرناطي",
    "sortOrder": 241
  },
  {
    "id": "sanaa",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Sanâa",
    "en": "Sanâa",
    "ar": "الصنعة",
    "sortOrder": 242
  },
  {
    "id": "melhoun",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Melhoun",
    "en": "Melhoun",
    "ar": "الملحون",
    "sortOrder": 243
  },
  {
    "id": "ahellil",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Ahellil",
    "en": "Ahellil",
    "ar": "أهليل",
    "sortOrder": 244
  },
  {
    "id": "diwan-gnawa",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Diwan / Gnawa",
    "en": "Diwan / Gnawa",
    "ar": "ديوان / كناوة",
    "sortOrder": 245
  },
  {
    "id": "kabyle-music",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Musique kabyle",
    "en": "Kabyle music",
    "ar": "الموسيقى القبائلية",
    "sortOrder": 246
  },
  {
    "id": "chaoui-music",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Musique chaouie",
    "en": "Chaoui music",
    "ar": "الموسيقى الشاوية",
    "sortOrder": 247
  },
  {
    "id": "tuareg-music",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Musique targuie",
    "en": "Tuareg music",
    "ar": "الموسيقى التارقية",
    "sortOrder": 248
  },
  {
    "id": "mozabite-music",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Musique mozabite",
    "en": "Mozabite music",
    "ar": "الموسيقى المزابية",
    "sortOrder": 249
  },
  {
    "id": "bedouin-music",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Musique bédouine",
    "en": "Bedouin music",
    "ar": "الموسيقى البدوية",
    "sortOrder": 250
  },
  {
    "id": "staifi",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Staïfi",
    "en": "Staïfi",
    "ar": "السطايفي",
    "sortOrder": 251
  },
  {
    "id": "wahrani",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Wahrani",
    "en": "Wahrani",
    "ar": "الوهراني",
    "sortOrder": 252
  },
  {
    "id": "zendani",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Zendani",
    "en": "Zendani",
    "ar": "الزنداني",
    "sortOrder": 253
  },
  {
    "id": "imzad-music",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Musique de l’imzad",
    "en": "Imzad music",
    "ar": "موسيقى الإمزاد",
    "sortOrder": 254
  },
  {
    "id": "tindi",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Tindi",
    "en": "Tindi",
    "ar": "التندي",
    "sortOrder": 255
  },
  {
    "id": "achewiq",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Chant achewiq",
    "en": "Achewiq singing",
    "ar": "غناء أشويق",
    "sortOrder": 256
  },
  {
    "id": "aissawa",
    "categoryId": "culture",
    "subcategoryId": "traditional-music",
    "fr": "Aïssaoua",
    "en": "Aissawa",
    "ar": "العيساوة",
    "sortOrder": 257
  },
  {
    "id": "rap",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Rap",
    "en": "Rap",
    "ar": "الراب",
    "sortOrder": 258
  },
  {
    "id": "hip-hop",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Hip-hop",
    "en": "Hip-hop",
    "ar": "الهيب هوب",
    "sortOrder": 259
  },
  {
    "id": "rnb",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "R&B",
    "en": "R&B",
    "ar": "آر أند بي",
    "sortOrder": 260
  },
  {
    "id": "pop",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Pop",
    "en": "Pop",
    "ar": "البوب",
    "sortOrder": 261
  },
  {
    "id": "rock",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Rock",
    "en": "Rock",
    "ar": "الروك",
    "sortOrder": 262
  },
  {
    "id": "jazz",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Jazz",
    "en": "Jazz",
    "ar": "الجاز",
    "sortOrder": 263
  },
  {
    "id": "blues",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Blues",
    "en": "Blues",
    "ar": "البلوز",
    "sortOrder": 264
  },
  {
    "id": "reggae",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Reggae",
    "en": "Reggae",
    "ar": "الريغي",
    "sortOrder": 265
  },
  {
    "id": "electronic-music",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Musique électronique",
    "en": "Electronic music",
    "ar": "الموسيقى الإلكترونية",
    "sortOrder": 266
  },
  {
    "id": "classical-music",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Musique classique",
    "en": "Classical music",
    "ar": "الموسيقى الكلاسيكية",
    "sortOrder": 267
  },
  {
    "id": "instrumental-music",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Musique instrumentale",
    "en": "Instrumental music",
    "ar": "الموسيقى الآلية",
    "sortOrder": 268
  },
  {
    "id": "religious-singing",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Chant religieux",
    "en": "Religious singing",
    "ar": "الإنشاد الديني",
    "sortOrder": 269
  },
  {
    "id": "choir",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Chorale",
    "en": "Choir",
    "ar": "الجوقة",
    "sortOrder": 270
  },
  {
    "id": "opera-singing",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Chant lyrique",
    "en": "Opera singing",
    "ar": "الغناء الأوبرالي",
    "sortOrder": 271
  },
  {
    "id": "djing",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "DJing",
    "en": "DJing",
    "ar": "دي جي",
    "sortOrder": 272
  },
  {
    "id": "music-production",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Production musicale",
    "en": "Music production",
    "ar": "الإنتاج الموسيقي",
    "sortOrder": 273
  },
  {
    "id": "songwriting",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Composition musicale",
    "en": "Songwriting",
    "ar": "التأليف الموسيقي",
    "sortOrder": 274
  },
  {
    "id": "beatmaking",
    "categoryId": "culture",
    "subcategoryId": "modern-music",
    "fr": "Beatmaking",
    "en": "Beatmaking",
    "ar": "صناعة الإيقاعات",
    "sortOrder": 275
  },
  {
    "id": "oud",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Oud",
    "en": "Oud",
    "ar": "العود",
    "sortOrder": 276
  },
  {
    "id": "mandole",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Mandole",
    "en": "Mandole",
    "ar": "المندول",
    "sortOrder": 277
  },
  {
    "id": "guitar",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Guitare",
    "en": "Guitar",
    "ar": "الغيتار",
    "sortOrder": 278
  },
  {
    "id": "violin",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Violon",
    "en": "Violin",
    "ar": "الكمان",
    "sortOrder": 279
  },
  {
    "id": "piano",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Piano",
    "en": "Piano",
    "ar": "البيانو",
    "sortOrder": 280
  },
  {
    "id": "flute",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Flûte",
    "en": "Flute",
    "ar": "الناي",
    "sortOrder": 281
  },
  {
    "id": "gasba",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Gasba",
    "en": "Gasba",
    "ar": "القصبة",
    "sortOrder": 282
  },
  {
    "id": "ney",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Ney",
    "en": "Ney",
    "ar": "الناي الشرقي",
    "sortOrder": 283
  },
  {
    "id": "bendir",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Bendir",
    "en": "Bendir",
    "ar": "البندير",
    "sortOrder": 284
  },
  {
    "id": "derbouka",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Derbouka",
    "en": "Darbuka",
    "ar": "الدربوكة",
    "sortOrder": 285
  },
  {
    "id": "qanun",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Qanun",
    "en": "Qanun",
    "ar": "القانون",
    "sortOrder": 286
  },
  {
    "id": "drums",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Batterie",
    "en": "Drums",
    "ar": "الطبول",
    "sortOrder": 287
  },
  {
    "id": "synthesizer",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Synthétiseur",
    "en": "Synthesizer",
    "ar": "آلة المزج الموسيقي",
    "sortOrder": 288
  },
  {
    "id": "imzad",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Imzad",
    "en": "Imzad",
    "ar": "الإمزاد",
    "sortOrder": 289
  },
  {
    "id": "zorna",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Zorna",
    "en": "Zurna",
    "ar": "الزرنة",
    "sortOrder": 290
  },
  {
    "id": "tbal",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "T’bel",
    "en": "Tbel drum",
    "ar": "الطبل",
    "sortOrder": 291
  },
  {
    "id": "karkabou",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Karkabou",
    "en": "Qraqeb",
    "ar": "القرقابو",
    "sortOrder": 292
  },
  {
    "id": "guembri",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Guembri",
    "en": "Guembri",
    "ar": "القمبري",
    "sortOrder": 293
  },
  {
    "id": "rebab",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Rebab",
    "en": "Rebab",
    "ar": "الرباب",
    "sortOrder": 294
  },
  {
    "id": "kouitra",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Kouitra",
    "en": "Kouitra",
    "ar": "الكويترة",
    "sortOrder": 295
  },
  {
    "id": "banjo",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Banjo",
    "en": "Banjo",
    "ar": "البانجو",
    "sortOrder": 296
  },
  {
    "id": "accordion",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Accordéon",
    "en": "Accordion",
    "ar": "الأكورديون",
    "sortOrder": 297
  },
  {
    "id": "saxophone",
    "categoryId": "culture",
    "subcategoryId": "traditional-instruments",
    "fr": "Saxophone",
    "en": "Saxophone",
    "ar": "الساكسوفون",
    "sortOrder": 298
  },
  {
    "id": "classical-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse classique",
    "en": "Classical dance",
    "ar": "الرقص الكلاسيكي",
    "sortOrder": 299
  },
  {
    "id": "contemporary-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse contemporaine",
    "en": "Contemporary dance",
    "ar": "الرقص المعاصر",
    "sortOrder": 300
  },
  {
    "id": "modern-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse moderne",
    "en": "Modern dance",
    "ar": "الرقص الحديث",
    "sortOrder": 301
  },
  {
    "id": "jazz-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse jazz",
    "en": "Jazz dance",
    "ar": "رقص الجاز",
    "sortOrder": 302
  },
  {
    "id": "hip-hop-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Hip-hop dance",
    "en": "Hip-hop dance",
    "ar": "رقص الهيب هوب",
    "sortOrder": 303
  },
  {
    "id": "breakdance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Breakdance",
    "en": "Breakdancing",
    "ar": "البريك دانس",
    "sortOrder": 304
  },
  {
    "id": "belly-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse orientale",
    "en": "Belly dance",
    "ar": "الرقص الشرقي",
    "sortOrder": 305
  },
  {
    "id": "algerian-folk-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse folklorique algérienne",
    "en": "Algerian folk dance",
    "ar": "الرقص الفلكلوري الجزائري",
    "sortOrder": 306
  },
  {
    "id": "kabyle-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse kabyle",
    "en": "Kabyle dance",
    "ar": "الرقص القبائلي",
    "sortOrder": 307
  },
  {
    "id": "chaoui-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse chaouie",
    "en": "Chaoui dance",
    "ar": "الرقص الشاوي",
    "sortOrder": 308
  },
  {
    "id": "tuareg-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse targuie",
    "en": "Tuareg dance",
    "ar": "الرقص التارقي",
    "sortOrder": 309
  },
  {
    "id": "saharan-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse saharienne",
    "en": "Saharan dance",
    "ar": "الرقص الصحراوي",
    "sortOrder": 310
  },
  {
    "id": "gnawa-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse gnawa",
    "en": "Gnawa dance",
    "ar": "رقص كناوة",
    "sortOrder": 311
  },
  {
    "id": "ballet",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Ballet",
    "en": "Ballet",
    "ar": "الباليه",
    "sortOrder": 312
  },
  {
    "id": "african-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse africaine",
    "en": "African dance",
    "ar": "الرقص الإفريقي",
    "sortOrder": 313
  },
  {
    "id": "salsa",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Salsa",
    "en": "Salsa",
    "ar": "السالسا",
    "sortOrder": 314
  },
  {
    "id": "bachata",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Bachata",
    "en": "Bachata",
    "ar": "الباتشاتا",
    "sortOrder": 315
  },
  {
    "id": "tango",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Tango",
    "en": "Tango",
    "ar": "التانغو",
    "sortOrder": 316
  },
  {
    "id": "ballroom-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse de salon",
    "en": "Ballroom dance",
    "ar": "رقص الصالونات",
    "sortOrder": 317
  },
  {
    "id": "choreography",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Chorégraphie",
    "en": "Choreography",
    "ar": "تصميم الرقص",
    "sortOrder": 318
  },
  {
    "id": "alaoui-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse alaoui",
    "en": "Alaoui dance",
    "ar": "رقصة العلاوي",
    "sortOrder": 319
  },
  {
    "id": "nayli-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse naïlie",
    "en": "Ouled Naïl dance",
    "ar": "الرقص النايلي",
    "sortOrder": 320
  },
  {
    "id": "sbeiba",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Sebeïba",
    "en": "Sebiba",
    "ar": "السبيبة",
    "sortOrder": 321
  },
  {
    "id": "baroud-dance",
    "categoryId": "culture",
    "subcategoryId": "folklore-and-dance",
    "fr": "Danse du baroud",
    "en": "Gunpowder dance",
    "ar": "رقصة البارود",
    "sortOrder": 322
  },
  {
    "id": "theatre",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Théâtre",
    "en": "Theatre",
    "ar": "المسرح",
    "sortOrder": 323
  },
  {
    "id": "children-theatre",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Théâtre pour enfants",
    "en": "Children’s theatre",
    "ar": "مسرح الأطفال",
    "sortOrder": 324
  },
  {
    "id": "puppet-theatre",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Théâtre de marionnettes",
    "en": "Puppet theatre",
    "ar": "مسرح العرائس",
    "sortOrder": 325
  },
  {
    "id": "street-theatre",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Théâtre de rue",
    "en": "Street theatre",
    "ar": "مسرح الشارع",
    "sortOrder": 326
  },
  {
    "id": "improvisation",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Improvisation théâtrale",
    "en": "Theatre improvisation",
    "ar": "الارتجال المسرحي",
    "sortOrder": 327
  },
  {
    "id": "stand-up",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Stand-up",
    "en": "Stand-up comedy",
    "ar": "ستاند أب كوميدي",
    "sortOrder": 328
  },
  {
    "id": "storytelling",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Art du conte",
    "en": "Storytelling",
    "ar": "فن الحكاية",
    "sortOrder": 329
  },
  {
    "id": "clowning",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Art du clown",
    "en": "Clowning",
    "ar": "فن المهرج",
    "sortOrder": 330
  },
  {
    "id": "mime",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Mime",
    "en": "Mime",
    "ar": "التمثيل الصامت",
    "sortOrder": 331
  },
  {
    "id": "circus",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Cirque",
    "en": "Circus arts",
    "ar": "فنون السيرك",
    "sortOrder": 332
  },
  {
    "id": "magic",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Magie et illusionnisme",
    "en": "Magic and illusion",
    "ar": "السحر وخفة اليد",
    "sortOrder": 333
  },
  {
    "id": "stage-performance",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Performance artistique",
    "en": "Performance art",
    "ar": "الأداء الفني",
    "sortOrder": 334
  },
  {
    "id": "directing",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Mise en scène",
    "en": "Stage directing",
    "ar": "الإخراج المسرحي",
    "sortOrder": 335
  },
  {
    "id": "playwriting",
    "categoryId": "culture",
    "subcategoryId": "performing-arts",
    "fr": "Écriture dramatique",
    "en": "Playwriting",
    "ar": "الكتابة المسرحية",
    "sortOrder": 336
  },
  {
    "id": "algerian-history",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Histoire de l’Algérie",
    "en": "Algerian history",
    "ar": "تاريخ الجزائر",
    "sortOrder": 337
  },
  {
    "id": "numidian-history",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Histoire numide",
    "en": "Numidian history",
    "ar": "تاريخ نوميديا",
    "sortOrder": 338
  },
  {
    "id": "ancient-history",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Histoire antique",
    "en": "Ancient history",
    "ar": "التاريخ القديم",
    "sortOrder": 339
  },
  {
    "id": "islamic-history",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Histoire islamique",
    "en": "Islamic history",
    "ar": "التاريخ الإسلامي",
    "sortOrder": 340
  },
  {
    "id": "ottoman-history",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Histoire ottomane",
    "en": "Ottoman history",
    "ar": "التاريخ العثماني",
    "sortOrder": 341
  },
  {
    "id": "resistance-history",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Histoire de la résistance",
    "en": "History of resistance",
    "ar": "تاريخ المقاومة",
    "sortOrder": 342
  },
  {
    "id": "liberation-history",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Histoire de la guerre de libération",
    "en": "War of Independence history",
    "ar": "تاريخ حرب التحرير",
    "sortOrder": 343
  },
  {
    "id": "amazigh-heritage",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Patrimoine amazigh",
    "en": "Amazigh heritage",
    "ar": "التراث الأمازيغي",
    "sortOrder": 344
  },
  {
    "id": "saharan-heritage",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Patrimoine saharien",
    "en": "Saharan heritage",
    "ar": "التراث الصحراوي",
    "sortOrder": 345
  },
  {
    "id": "architecture-heritage",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Patrimoine architectural",
    "en": "Architectural heritage",
    "ar": "التراث المعماري",
    "sortOrder": 346
  },
  {
    "id": "archaeology",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Patrimoine archéologique",
    "en": "Archaeological heritage",
    "ar": "التراث الأثري",
    "sortOrder": 347
  },
  {
    "id": "museology",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Muséologie",
    "en": "Museology",
    "ar": "علم المتاحف",
    "sortOrder": 348
  },
  {
    "id": "genealogy",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Généalogie",
    "en": "Genealogy",
    "ar": "علم الأنساب",
    "sortOrder": 349
  },
  {
    "id": "popular-traditions",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Traditions populaires",
    "en": "Folk traditions",
    "ar": "التقاليد الشعبية",
    "sortOrder": 350
  },
  {
    "id": "traditional-costumes",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Costumes traditionnels",
    "en": "Traditional clothing",
    "ar": "الأزياء التقليدية",
    "sortOrder": 351
  },
  {
    "id": "old-trades",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Métiers anciens",
    "en": "Traditional occupations",
    "ar": "الحرف القديمة",
    "sortOrder": 352
  },
  {
    "id": "heritage-tours",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Visites patrimoniales",
    "en": "Heritage tours",
    "ar": "الجولات التراثية",
    "sortOrder": 353
  },
  {
    "id": "intangible-heritage",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Patrimoine immatériel",
    "en": "Intangible heritage",
    "ar": "التراث غير المادي",
    "sortOrder": 354
  },
  {
    "id": "heritage-restoration",
    "categoryId": "culture",
    "subcategoryId": "history-and-heritage",
    "fr": "Restauration du patrimoine",
    "en": "Heritage restoration",
    "ar": "ترميم التراث",
    "sortOrder": 355
  },
  {
    "id": "arabic-literature",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Littérature arabe",
    "en": "Arabic literature",
    "ar": "الأدب العربي",
    "sortOrder": 356
  },
  {
    "id": "amazigh-literature",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Littérature amazighe",
    "en": "Amazigh literature",
    "ar": "الأدب الأمازيغي",
    "sortOrder": 357
  },
  {
    "id": "french-literature",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Littérature française",
    "en": "French literature",
    "ar": "الأدب الفرنسي",
    "sortOrder": 358
  },
  {
    "id": "english-literature",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Littérature anglaise",
    "en": "English literature",
    "ar": "الأدب الإنجليزي",
    "sortOrder": 359
  },
  {
    "id": "poetry",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Poésie",
    "en": "Poetry",
    "ar": "الشعر",
    "sortOrder": 360
  },
  {
    "id": "popular-poetry",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Poésie populaire",
    "en": "Folk poetry",
    "ar": "الشعر الشعبي",
    "sortOrder": 361
  },
  {
    "id": "novel-writing",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Roman",
    "en": "Novel writing",
    "ar": "كتابة الرواية",
    "sortOrder": 362
  },
  {
    "id": "short-story",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Nouvelle",
    "en": "Short story",
    "ar": "القصة القصيرة",
    "sortOrder": 363
  },
  {
    "id": "creative-writing",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Écriture créative",
    "en": "Creative writing",
    "ar": "الكتابة الإبداعية",
    "sortOrder": 364
  },
  {
    "id": "reading-club",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Club de lecture",
    "en": "Reading club",
    "ar": "نادي القراءة",
    "sortOrder": 365
  },
  {
    "id": "slam",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Slam",
    "en": "Slam poetry",
    "ar": "الشعر الإلقائي",
    "sortOrder": 366
  },
  {
    "id": "translation",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Traduction",
    "en": "Translation",
    "ar": "الترجمة",
    "sortOrder": 367
  },
  {
    "id": "linguistics",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Linguistique",
    "en": "Linguistics",
    "ar": "علم اللغة",
    "sortOrder": 368
  },
  {
    "id": "language-learning",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Apprentissage des langues",
    "en": "Language learning",
    "ar": "تعلم اللغات",
    "sortOrder": 369
  },
  {
    "id": "publishing",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Édition",
    "en": "Publishing",
    "ar": "النشر",
    "sortOrder": 370
  },
  {
    "id": "library-science",
    "categoryId": "culture",
    "subcategoryId": "literature-and-languages",
    "fr": "Bibliothèque et documentation",
    "en": "Library and information science",
    "ar": "المكتبات والتوثيق",
    "sortOrder": 371
  },
  {
    "id": "cinema",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Cinéma",
    "en": "Cinema",
    "ar": "السينما",
    "sortOrder": 372
  },
  {
    "id": "film-directing",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Réalisation cinématographique",
    "en": "Film directing",
    "ar": "الإخراج السينمائي",
    "sortOrder": 373
  },
  {
    "id": "short-film",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Court-métrage",
    "en": "Short film",
    "ar": "الفيلم القصير",
    "sortOrder": 374
  },
  {
    "id": "documentary",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Documentaire",
    "en": "Documentary",
    "ar": "الفيلم الوثائقي",
    "sortOrder": 375
  },
  {
    "id": "animation-film",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Film d’animation",
    "en": "Animated film",
    "ar": "فيلم الرسوم المتحركة",
    "sortOrder": 376
  },
  {
    "id": "screenwriting",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Scénario",
    "en": "Screenwriting",
    "ar": "كتابة السيناريو",
    "sortOrder": 377
  },
  {
    "id": "video-editing",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Montage vidéo",
    "en": "Video editing",
    "ar": "مونتاج الفيديو",
    "sortOrder": 378
  },
  {
    "id": "dubbing",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Doublage",
    "en": "Dubbing",
    "ar": "الدبلجة",
    "sortOrder": 379
  },
  {
    "id": "audiovisual-production",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Production audiovisuelle",
    "en": "Audiovisual production",
    "ar": "الإنتاج السمعي البصري",
    "sortOrder": 380
  },
  {
    "id": "photography",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Photographie",
    "en": "Photography",
    "ar": "التصوير الفوتوغرافي",
    "sortOrder": 381
  },
  {
    "id": "videography",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Vidéographie",
    "en": "Videography",
    "ar": "تصوير الفيديو",
    "sortOrder": 382
  },
  {
    "id": "journalism",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Journalisme",
    "en": "Journalism",
    "ar": "الصحافة",
    "sortOrder": 383
  },
  {
    "id": "podcasting",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Podcast",
    "en": "Podcasting",
    "ar": "البودكاست",
    "sortOrder": 384
  },
  {
    "id": "radio",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Radio",
    "en": "Radio",
    "ar": "الإذاعة",
    "sortOrder": 385
  },
  {
    "id": "television",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Production télévisuelle",
    "en": "Television production",
    "ar": "الإنتاج التلفزيوني",
    "sortOrder": 386
  },
  {
    "id": "content-creation",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Création de contenu",
    "en": "Content creation",
    "ar": "صناعة المحتوى",
    "sortOrder": 387
  },
  {
    "id": "2d-animation",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Animation 2D",
    "en": "2D animation",
    "ar": "الرسوم المتحركة ثنائية الأبعاد",
    "sortOrder": 388
  },
  {
    "id": "3d-animation",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Animation 3D",
    "en": "3D animation",
    "ar": "الرسوم المتحركة ثلاثية الأبعاد",
    "sortOrder": 389
  },
  {
    "id": "motion-design",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Motion design",
    "en": "Motion design",
    "ar": "موشن ديزاين",
    "sortOrder": 390
  },
  {
    "id": "film-club",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Ciné-club",
    "en": "Film club",
    "ar": "نادي السينما",
    "sortOrder": 391
  },
  {
    "id": "acting-for-camera",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Jeu face à la caméra",
    "en": "Screen acting",
    "ar": "التمثيل أمام الكاميرا",
    "sortOrder": 392
  },
  {
    "id": "voice-over",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Voix off",
    "en": "Voice-over",
    "ar": "التعليق الصوتي",
    "sortOrder": 393
  },
  {
    "id": "drone-imaging",
    "categoryId": "culture",
    "subcategoryId": "cinema-and-media",
    "fr": "Prise de vue par drone",
    "en": "Drone filming",
    "ar": "التصوير بالطائرة المسيرة",
    "sortOrder": 394
  },
  {
    "id": "drawing",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Dessin",
    "en": "Drawing",
    "ar": "الرسم",
    "sortOrder": 395
  },
  {
    "id": "painting",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Peinture",
    "en": "Painting",
    "ar": "التصوير والرسم",
    "sortOrder": 396
  },
  {
    "id": "oil-painting",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Peinture à l’huile",
    "en": "Oil painting",
    "ar": "الرسم الزيتي",
    "sortOrder": 397
  },
  {
    "id": "watercolor",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Aquarelle",
    "en": "Watercolor",
    "ar": "الألوان المائية",
    "sortOrder": 398
  },
  {
    "id": "acrylic-painting",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Peinture acrylique",
    "en": "Acrylic painting",
    "ar": "الرسم بالأكريليك",
    "sortOrder": 399
  },
  {
    "id": "arabic-calligraphy",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Calligraphie arabe",
    "en": "Arabic calligraphy",
    "ar": "الخط العربي",
    "sortOrder": 400
  },
  {
    "id": "amazigh-calligraphy",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Calligraphie amazighe",
    "en": "Amazigh calligraphy",
    "ar": "الخط الأمازيغي",
    "sortOrder": 401
  },
  {
    "id": "sculpture",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Sculpture",
    "en": "Sculpture",
    "ar": "النحت",
    "sortOrder": 402
  },
  {
    "id": "ceramic-art",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Céramique artistique",
    "en": "Art ceramics",
    "ar": "الخزف الفني",
    "sortOrder": 403
  },
  {
    "id": "pottery",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Poterie",
    "en": "Pottery",
    "ar": "الفخار",
    "sortOrder": 404
  },
  {
    "id": "engraving",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Gravure",
    "en": "Engraving",
    "ar": "الحفر",
    "sortOrder": 405
  },
  {
    "id": "abstract-art",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Art abstrait",
    "en": "Abstract art",
    "ar": "الفن التجريدي",
    "sortOrder": 406
  },
  {
    "id": "contemporary-art",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Art contemporain",
    "en": "Contemporary art",
    "ar": "الفن المعاصر",
    "sortOrder": 407
  },
  {
    "id": "digital-art",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Art numérique",
    "en": "Digital art",
    "ar": "الفن الرقمي",
    "sortOrder": 408
  },
  {
    "id": "illustration",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Illustration",
    "en": "Illustration",
    "ar": "الرسم التوضيحي",
    "sortOrder": 409
  },
  {
    "id": "comic-art",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Bande dessinée",
    "en": "Comic art",
    "ar": "فن القصص المصورة",
    "sortOrder": 410
  },
  {
    "id": "manga",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Manga",
    "en": "Manga",
    "ar": "المانغا",
    "sortOrder": 411
  },
  {
    "id": "street-art",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Street art et graffiti",
    "en": "Street art and graffiti",
    "ar": "فن الشارع والغرافيتي",
    "sortOrder": 412
  },
  {
    "id": "mosaic",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Mosaïque",
    "en": "Mosaic",
    "ar": "الفسيفساء",
    "sortOrder": 413
  },
  {
    "id": "stained-glass",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Vitrail",
    "en": "Stained glass",
    "ar": "الزجاج المعشق",
    "sortOrder": 414
  },
  {
    "id": "graphic-design",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Design graphique",
    "en": "Graphic design",
    "ar": "التصميم الغرافيكي",
    "sortOrder": 415
  },
  {
    "id": "photographic-art",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Photographie artistique",
    "en": "Fine-art photography",
    "ar": "التصوير الفني",
    "sortOrder": 416
  },
  {
    "id": "miniature-painting",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Miniature et enluminure",
    "en": "Miniature painting and illumination",
    "ar": "المنمنمات والزخرفة",
    "sortOrder": 417
  },
  {
    "id": "glass-painting",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Peinture sur verre",
    "en": "Glass painting",
    "ar": "الرسم على الزجاج",
    "sortOrder": 418
  },
  {
    "id": "collage",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Collage",
    "en": "Collage",
    "ar": "فن الكولاج",
    "sortOrder": 419
  },
  {
    "id": "origami",
    "categoryId": "arts",
    "subcategoryId": "visual-arts",
    "fr": "Origami",
    "en": "Origami",
    "ar": "الأوريغامي",
    "sortOrder": 420
  },
  {
    "id": "weaving",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Tissage traditionnel",
    "en": "Traditional weaving",
    "ar": "النسيج التقليدي",
    "sortOrder": 421
  },
  {
    "id": "berber-carpet",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Tapis berbère",
    "en": "Berber carpet weaving",
    "ar": "صناعة الزرابي الأمازيغية",
    "sortOrder": 422
  },
  {
    "id": "ghardaia-carpet",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Tapis de Ghardaïa",
    "en": "Ghardaïa carpet",
    "ar": "زرابي غرداية",
    "sortOrder": 423
  },
  {
    "id": "embroidery",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Broderie traditionnelle",
    "en": "Traditional embroidery",
    "ar": "التطريز التقليدي",
    "sortOrder": 424
  },
  {
    "id": "tlemcen-embroidery",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Broderie de Tlemcen",
    "en": "Tlemcen embroidery",
    "ar": "طرز تلمسان",
    "sortOrder": 425
  },
  {
    "id": "traditional-sewing",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Couture traditionnelle",
    "en": "Traditional sewing",
    "ar": "الخياطة التقليدية",
    "sortOrder": 426
  },
  {
    "id": "karakou-making",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Confection de karakou",
    "en": "Karakou tailoring",
    "ar": "صناعة الكاراكو",
    "sortOrder": 427
  },
  {
    "id": "gandoura-making",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Confection de gandoura",
    "en": "Gandoura tailoring",
    "ar": "صناعة القندورة",
    "sortOrder": 428
  },
  {
    "id": "burnous-making",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Fabrication de burnous",
    "en": "Burnous making",
    "ar": "صناعة البرنوس",
    "sortOrder": 429
  },
  {
    "id": "traditional-jewelry",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Bijouterie traditionnelle",
    "en": "Traditional jewelry",
    "ar": "المجوهرات التقليدية",
    "sortOrder": 430
  },
  {
    "id": "kabyle-jewelry",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Bijouterie kabyle",
    "en": "Kabyle jewelry",
    "ar": "الحلي القبائلية",
    "sortOrder": 431
  },
  {
    "id": "silverwork",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Travail de l’argent",
    "en": "Silversmithing",
    "ar": "صياغة الفضة",
    "sortOrder": 432
  },
  {
    "id": "goldsmithing",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Travail de l’or",
    "en": "Goldsmithing",
    "ar": "صياغة الذهب",
    "sortOrder": 433
  },
  {
    "id": "coppersmithing",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Travail du cuivre",
    "en": "Copper work",
    "ar": "النقش على النحاس",
    "sortOrder": 434
  },
  {
    "id": "metal-engraving",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Gravure sur métal",
    "en": "Metal engraving",
    "ar": "النقش على المعادن",
    "sortOrder": 435
  },
  {
    "id": "kabyle-pottery",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Poterie kabyle",
    "en": "Kabyle pottery",
    "ar": "الفخار القبائلي",
    "sortOrder": 436
  },
  {
    "id": "zellige",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Zellige",
    "en": "Zellige tilework",
    "ar": "الزليج",
    "sortOrder": 437
  },
  {
    "id": "wood-carving",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Sculpture sur bois",
    "en": "Wood carving",
    "ar": "النقش على الخشب",
    "sortOrder": 438
  },
  {
    "id": "basketry",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Vannerie",
    "en": "Basketry",
    "ar": "صناعة السلال",
    "sortOrder": 439
  },
  {
    "id": "leatherwork",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Travail du cuir",
    "en": "Leatherworking",
    "ar": "صناعة الجلد",
    "sortOrder": 440
  },
  {
    "id": "tanning",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Tannerie",
    "en": "Tanning",
    "ar": "الدباغة",
    "sortOrder": 441
  },
  {
    "id": "instrument-making",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Fabrication d’instruments",
    "en": "Musical instrument making",
    "ar": "صناعة الآلات الموسيقية",
    "sortOrder": 442
  },
  {
    "id": "henna-art",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Henné",
    "en": "Henna art",
    "ar": "فن الحناء",
    "sortOrder": 443
  },
  {
    "id": "palm-craft",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Artisanat du palmier",
    "en": "Palm craft",
    "ar": "صناعة سعف النخيل",
    "sortOrder": 444
  },
  {
    "id": "traditional-decoration",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Décoration traditionnelle",
    "en": "Traditional decoration",
    "ar": "الزخرفة التقليدية",
    "sortOrder": 445
  },
  {
    "id": "tamanrasset-leather",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Maroquinerie targuie",
    "en": "Tuareg leathercraft",
    "ar": "الجلود التارقية",
    "sortOrder": 446
  },
  {
    "id": "medjboud",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Broderie medjboud",
    "en": "Medjboud gold embroidery",
    "ar": "طرز المجبود",
    "sortOrder": 447
  },
  {
    "id": "fetla",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Broderie fetla",
    "en": "Fetla embroidery",
    "ar": "طرز الفتلة",
    "sortOrder": 448
  },
  {
    "id": "crochet-knitting",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Crochet et tricot",
    "en": "Crochet and knitting",
    "ar": "الكروشيه والحياكة",
    "sortOrder": 449
  },
  {
    "id": "soap-candle-making",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Savons et bougies artisanaux",
    "en": "Soap and candle making",
    "ar": "صناعة الصابون والشموع",
    "sortOrder": 450
  },
  {
    "id": "perfume-distillation",
    "categoryId": "arts",
    "subcategoryId": "traditional-crafts",
    "fr": "Distillation d’eau de fleur",
    "en": "Flower water distillation",
    "ar": "تقطير ماء الزهر",
    "sortOrder": 451
  },
  {
    "id": "board-games",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Jeux de société",
    "en": "Board games",
    "ar": "ألعاب الطاولة",
    "sortOrder": 452
  },
  {
    "id": "strategy-games",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Jeux de stratégie",
    "en": "Strategy games",
    "ar": "ألعاب الاستراتيجية",
    "sortOrder": 453
  },
  {
    "id": "role-playing-games",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Jeux de rôle",
    "en": "Role-playing games",
    "ar": "ألعاب تقمص الأدوار",
    "sortOrder": 454
  },
  {
    "id": "puzzles",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Puzzles et casse-têtes",
    "en": "Puzzles and brainteasers",
    "ar": "الألغاز",
    "sortOrder": 455
  },
  {
    "id": "escape-games",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Escape game",
    "en": "Escape rooms",
    "ar": "ألعاب الهروب",
    "sortOrder": 456
  },
  {
    "id": "trivia",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Quiz et culture générale",
    "en": "Trivia and general knowledge",
    "ar": "المسابقات الثقافية",
    "sortOrder": 457
  },
  {
    "id": "tabletop-miniatures",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Jeux de figurines",
    "en": "Miniature wargames",
    "ar": "ألعاب المجسمات",
    "sortOrder": 458
  },
  {
    "id": "dominoes",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Dominos",
    "en": "Dominoes",
    "ar": "الدومينو",
    "sortOrder": 459
  },
  {
    "id": "card-games",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Jeux de cartes",
    "en": "Card games",
    "ar": "ألعاب الورق",
    "sortOrder": 460
  },
  {
    "id": "speedcubing",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Rubik’s Cube",
    "en": "Speedcubing",
    "ar": "مكعب روبيك",
    "sortOrder": 461
  },
  {
    "id": "construction-games",
    "categoryId": "leisure",
    "subcategoryId": "board-and-social-games",
    "fr": "Jeux de construction",
    "en": "Construction toys",
    "ar": "ألعاب التركيب",
    "sortOrder": 462
  },
  {
    "id": "camping",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Camping",
    "en": "Camping",
    "ar": "التخييم",
    "sortOrder": 463
  },
  {
    "id": "nature-walks",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Balades nature",
    "en": "Nature walks",
    "ar": "النزهات الطبيعية",
    "sortOrder": 464
  },
  {
    "id": "birdwatching",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Observation des oiseaux",
    "en": "Birdwatching",
    "ar": "مراقبة الطيور",
    "sortOrder": 465
  },
  {
    "id": "gardening",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Jardinage",
    "en": "Gardening",
    "ar": "البستنة",
    "sortOrder": 466
  },
  {
    "id": "urban-gardening",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Jardinage urbain",
    "en": "Urban gardening",
    "ar": "البستنة الحضرية",
    "sortOrder": 467
  },
  {
    "id": "fishing-leisure",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Pêche de loisir",
    "en": "Recreational fishing",
    "ar": "الصيد الترفيهي",
    "sortOrder": 468
  },
  {
    "id": "picnic-activities",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Activités de plein air",
    "en": "Outdoor activities",
    "ar": "أنشطة الهواء الطلق",
    "sortOrder": 469
  },
  {
    "id": "beekeeping",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Apiculture de loisir",
    "en": "Hobby beekeeping",
    "ar": "تربية النحل",
    "sortOrder": 470
  },
  {
    "id": "foraging",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Cueillette de plantes",
    "en": "Foraging",
    "ar": "جمع النباتات",
    "sortOrder": 471
  },
  {
    "id": "stargazing",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Soirées d’observation du ciel",
    "en": "Stargazing outings",
    "ar": "سهرات رصد النجوم",
    "sortOrder": 472
  },
  {
    "id": "kite-flying",
    "categoryId": "leisure",
    "subcategoryId": "outdoor-leisure",
    "fr": "Cerf-volant",
    "en": "Kite flying",
    "ar": "الطائرة الورقية",
    "sortOrder": 473
  },
  {
    "id": "social-dance",
    "categoryId": "leisure",
    "subcategoryId": "dance-and-social-leisure",
    "fr": "Danse sociale",
    "en": "Social dance",
    "ar": "الرقص الاجتماعي",
    "sortOrder": 474
  },
  {
    "id": "karaoke",
    "categoryId": "leisure",
    "subcategoryId": "dance-and-social-leisure",
    "fr": "Karaoké",
    "en": "Karaoke",
    "ar": "الكاريوكي",
    "sortOrder": 475
  },
  {
    "id": "amateur-choir",
    "categoryId": "leisure",
    "subcategoryId": "dance-and-social-leisure",
    "fr": "Chorale amateur",
    "en": "Amateur choir",
    "ar": "الجوقة للهواة",
    "sortOrder": 476
  },
  {
    "id": "community-events",
    "categoryId": "leisure",
    "subcategoryId": "dance-and-social-leisure",
    "fr": "Animation communautaire",
    "en": "Community activities",
    "ar": "الأنشطة المجتمعية",
    "sortOrder": 477
  },
  {
    "id": "esports",
    "categoryId": "leisure",
    "subcategoryId": "esports",
    "fr": "E-sport",
    "en": "Esports",
    "ar": "الرياضة الإلكترونية",
    "sortOrder": 478
  },
  {
    "id": "football-gaming",
    "categoryId": "leisure",
    "subcategoryId": "esports",
    "fr": "Jeux vidéo de football",
    "en": "Football video games",
    "ar": "ألعاب فيديو كرة القدم",
    "sortOrder": 479
  },
  {
    "id": "retro-gaming",
    "categoryId": "leisure",
    "subcategoryId": "esports",
    "fr": "Rétrogaming",
    "en": "Retro gaming",
    "ar": "الألعاب الكلاسيكية",
    "sortOrder": 480
  },
  {
    "id": "virtual-reality",
    "categoryId": "leisure",
    "subcategoryId": "esports",
    "fr": "Réalité virtuelle",
    "en": "Virtual reality",
    "ar": "الواقع الافتراضي",
    "sortOrder": 481
  },
  {
    "id": "robotics",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Robotique",
    "en": "Robotics",
    "ar": "الروبوتيك",
    "sortOrder": 482
  },
  {
    "id": "programming",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Programmation",
    "en": "Programming",
    "ar": "البرمجة",
    "sortOrder": 483
  },
  {
    "id": "electronics",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Électronique",
    "en": "Electronics",
    "ar": "الإلكترونيات",
    "sortOrder": 484
  },
  {
    "id": "maker-workshop",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Atelier maker et fabrication",
    "en": "Maker and fabrication workshop",
    "ar": "ورشات التصنيع والابتكار",
    "sortOrder": 485
  },
  {
    "id": "astronomy",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Astronomie",
    "en": "Astronomy",
    "ar": "علم الفلك",
    "sortOrder": 486
  },
  {
    "id": "science-experiments",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Sciences expérimentales",
    "en": "Experimental science",
    "ar": "التجارب العلمية",
    "sortOrder": 487
  },
  {
    "id": "environmental-education",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Éducation environnementale",
    "en": "Environmental education",
    "ar": "التربية البيئية",
    "sortOrder": 488
  },
  {
    "id": "digital-literacy",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Culture numérique",
    "en": "Digital literacy",
    "ar": "الثقافة الرقمية",
    "sortOrder": 489
  },
  {
    "id": "ai-workshops",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Ateliers d’intelligence artificielle",
    "en": "Artificial intelligence workshops",
    "ar": "ورشات الذكاء الاصطناعي",
    "sortOrder": 490
  },
  {
    "id": "cybersecurity",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Cybersécurité",
    "en": "Cybersecurity",
    "ar": "الأمن السيبراني",
    "sortOrder": 491
  },
  {
    "id": "3d-printing",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Impression 3D",
    "en": "3D printing",
    "ar": "الطباعة ثلاثية الأبعاد",
    "sortOrder": 492
  },
  {
    "id": "web-development",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Développement web et mobile",
    "en": "Web and mobile development",
    "ar": "تطوير الويب والهاتف",
    "sortOrder": 493
  },
  {
    "id": "game-development",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Création de jeux vidéo",
    "en": "Game development",
    "ar": "تطوير ألعاب الفيديو",
    "sortOrder": 494
  },
  {
    "id": "drone-building",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Construction de drones",
    "en": "Drone building",
    "ar": "صناعة الطائرات المسيرة",
    "sortOrder": 495
  },
  {
    "id": "mental-math",
    "categoryId": "education",
    "subcategoryId": "science-and-technology",
    "fr": "Calcul mental",
    "en": "Mental arithmetic",
    "ar": "الحساب الذهني",
    "sortOrder": 496
  },
  {
    "id": "language-courses",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Cours de langues",
    "en": "Language classes",
    "ar": "دروس اللغات",
    "sortOrder": 497
  },
  {
    "id": "academic-support",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Soutien scolaire",
    "en": "Academic tutoring",
    "ar": "الدعم المدرسي",
    "sortOrder": 498
  },
  {
    "id": "early-learning",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Éveil éducatif",
    "en": "Early learning",
    "ar": "التعليم المبكر",
    "sortOrder": 499
  },
  {
    "id": "public-speaking",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Prise de parole en public",
    "en": "Public speaking",
    "ar": "فن الإلقاء",
    "sortOrder": 500
  },
  {
    "id": "debate",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Débat et éloquence",
    "en": "Debate and rhetoric",
    "ar": "المناظرة والخطابة",
    "sortOrder": 501
  },
  {
    "id": "creative-workshops",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Ateliers créatifs",
    "en": "Creative workshops",
    "ar": "ورشات إبداعية",
    "sortOrder": 502
  },
  {
    "id": "personal-development",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Développement personnel",
    "en": "Personal development",
    "ar": "التنمية الذاتية",
    "sortOrder": 503
  },
  {
    "id": "leadership",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Leadership",
    "en": "Leadership",
    "ar": "القيادة",
    "sortOrder": 504
  },
  {
    "id": "first-aid-training",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Formation aux premiers secours",
    "en": "First aid training",
    "ar": "التدريب على الإسعافات الأولية",
    "sortOrder": 505
  },
  {
    "id": "entrepreneurship",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Entrepreneuriat",
    "en": "Entrepreneurship",
    "ar": "ريادة الأعمال",
    "sortOrder": 506
  },
  {
    "id": "office-skills",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Bureautique",
    "en": "Office software skills",
    "ar": "الإعلام الآلي المكتبي",
    "sortOrder": 507
  },
  {
    "id": "memorization-techniques",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Techniques de mémorisation",
    "en": "Memory techniques",
    "ar": "تقنيات الحفظ",
    "sortOrder": 508
  },
  {
    "id": "quran-recitation",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Apprentissage du Coran et tajwid",
    "en": "Quran recitation and tajweed",
    "ar": "تحفيظ القرآن والتجويد",
    "sortOrder": 509
  },
  {
    "id": "sign-language",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Langue des signes",
    "en": "Sign language",
    "ar": "لغة الإشارة",
    "sortOrder": 510
  },
  {
    "id": "road-safety",
    "categoryId": "education",
    "subcategoryId": "learning-and-skills",
    "fr": "Sécurité routière",
    "en": "Road safety",
    "ar": "السلامة المرورية",
    "sortOrder": 511
  },
  {
    "id": "algerian-cuisine",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Cuisine traditionnelle algérienne",
    "en": "Traditional Algerian cuisine",
    "ar": "المطبخ الجزائري التقليدي",
    "sortOrder": 512
  },
  {
    "id": "regional-cuisine",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Cuisines régionales algériennes",
    "en": "Regional Algerian cuisine",
    "ar": "المطابخ الجزائرية المحلية",
    "sortOrder": 513
  },
  {
    "id": "international-cuisine",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Cuisine internationale",
    "en": "International cuisine",
    "ar": "المطبخ العالمي",
    "sortOrder": 514
  },
  {
    "id": "pastry",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Pâtisserie",
    "en": "Pastry making",
    "ar": "صناعة الحلويات",
    "sortOrder": 515
  },
  {
    "id": "algerian-pastry",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Pâtisserie algérienne",
    "en": "Algerian pastry",
    "ar": "الحلويات الجزائرية",
    "sortOrder": 516
  },
  {
    "id": "breadmaking",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Boulangerie",
    "en": "Breadmaking",
    "ar": "صناعة الخبز",
    "sortOrder": 517
  },
  {
    "id": "chocolate-making",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Chocolaterie",
    "en": "Chocolate making",
    "ar": "صناعة الشوكولاتة",
    "sortOrder": 518
  },
  {
    "id": "cake-decoration",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Décoration de gâteaux",
    "en": "Cake decorating",
    "ar": "تزيين الكعك",
    "sortOrder": 519
  },
  {
    "id": "cooking-workshops",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Ateliers culinaires",
    "en": "Cooking workshops",
    "ar": "ورشات الطبخ",
    "sortOrder": 520
  },
  {
    "id": "vegetarian-cooking",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Cuisine végétarienne",
    "en": "Vegetarian cooking",
    "ar": "الطبخ النباتي",
    "sortOrder": 521
  },
  {
    "id": "couscous-making",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Roulage du couscous",
    "en": "Couscous making",
    "ar": "فتل الكسكس",
    "sortOrder": 522
  },
  {
    "id": "preserves",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Conserves et confitures",
    "en": "Preserves and jams",
    "ar": "المصبرات والمربى",
    "sortOrder": 523
  },
  {
    "id": "barista",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Barista",
    "en": "Barista skills",
    "ar": "تحضير القهوة",
    "sortOrder": 524
  },
  {
    "id": "nutrition-workshops",
    "categoryId": "education",
    "subcategoryId": "culinary-arts",
    "fr": "Ateliers de nutrition",
    "en": "Nutrition workshops",
    "ar": "ورشات التغذية",
    "sortOrder": 525
  },
  {
    "id": "volunteering",
    "categoryId": "education",
    "subcategoryId": "volunteering",
    "fr": "Bénévolat associatif",
    "en": "Volunteering",
    "ar": "العمل التطوعي",
    "sortOrder": 526
  },
  {
    "id": "scouting",
    "categoryId": "education",
    "subcategoryId": "volunteering",
    "fr": "Scoutisme",
    "en": "Scouting",
    "ar": "الكشافة",
    "sortOrder": 527
  },
  {
    "id": "beach-cleanup",
    "categoryId": "education",
    "subcategoryId": "volunteering",
    "fr": "Nettoyage de plages et forêts",
    "en": "Beach and forest clean-ups",
    "ar": "حملات تنظيف الشواطئ والغابات",
    "sortOrder": 528
  },
  {
    "id": "reforestation",
    "categoryId": "education",
    "subcategoryId": "volunteering",
    "fr": "Reboisement",
    "en": "Tree planting",
    "ar": "التشجير",
    "sortOrder": 529
  },
  {
    "id": "blood-drive",
    "categoryId": "education",
    "subcategoryId": "volunteering",
    "fr": "Collecte de sang",
    "en": "Blood drives",
    "ar": "حملات التبرع بالدم",
    "sortOrder": 530
  }
];

export const ACTIVITY_CATALOG_TOTAL_DOCS =
  ACTIVITY_CATEGORIES_V1.length +
  ACTIVITY_SUBCATEGORIES_V1.length +
  ACTIVITY_ITEMS_V1.length;
