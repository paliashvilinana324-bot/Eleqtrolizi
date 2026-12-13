// ელექტროლიზის ექსპერიმენტების მონაცემები, სტექიომეტრია და ქვიზი

const FARADAY = 96500; // კლ/მოლ
const MOLAR_VOLUME_ML = 22400; // მლ/მოლ (ნორმალურ პირობებში)

const EXPERIMENTS = {
  jewelry: {
    id: "jewelry",
    pill: "💍 საიუველირო მოვერცხვლა",
    title: "სპილენძის ბეჭდის საიუველირო მოვერცხვლა",
    summary: "გალვანოსტეგია: AgNO₃ ხსნარში სპილენძის ბეჭედზე ვერცხლის თანაბარი ფენის დალექვა.",
    cathodeLabel: "ბეჭედი (კათოდი -)",
    anodeLabel: "ვერცხლის ფირფიტა (ანოდი +)",
    electrolyte: "AgNO₃ ხსნარი",
    bathColor: "#e0f2fe",
    bathStroke: "#0284c7",
    cathodeProd: "ვერცხლის ფენა (Ag) ბეჭედზე",
    anodeProd: "ანოდის გახსნა (Ag⁺ იონები)",
    hypo: "რა მოხდება სპილენძის ბეჭდის ზედაპირზე კათოდთან, თუ ხსნარში Ag⁺ იონები მოძრაობენ?",
    desc: "კათოდთან მიმართული Ag⁺ იონები იღებენ ელექტრონებს და აღდგებიან მეტალურ ვერცხლამდე, რომელიც თხელ, ბზინვარე ფენად ეკვრის სპილენძის ბეჭედს. პარალელურად, ვერცხლის ანოდი იჟანგება და ხსნარში Ag⁺ იონების კონცენტრაციას მუდმივს ინარჩუნებს.",
    eq: "კათოდი (-): Ag⁺ + e⁻ → Ag⁰   |   ანოდი (+): Ag⁰ - e⁻ → Ag⁺",
    needsHood: false,
    isMolten: false,
    gasCathode: false,
    gasAnode: false,
    cationText: "Ag⁺",
    anionText: "NO₃⁻",
    // სტექიომეტრია
    primaryMode: "mass", // 'mass' ან 'gas'
    chartTitle: "დალექილი ვერცხლის მასა m(t)",
    chartYLabel: "მასა m (გ)",
    cathodeSpec: { name: "Ag", type: "mass", M: 108, n: 1, color: "#0b6efd" },
    anodeSpec: { name: "Ag (გახსნილი)", type: "mass", M: 108, n: 1, color: "#64748b" }
  },

  copper: {
    id: "copper",
    pill: "🥉 სპილენძის რაფინირება",
    title: "სპილენძის ელექტროლიტური რაფინირება",
    summary: "ტექნიკური სპილენძის გასუფთავება CuSO₄ ხსნარში; ანოდური შლამის დალექვა.",
    cathodeLabel: "სუფთა Cu (კათოდი -)",
    anodeLabel: "ტექნიკური Cu (ანოდი +)",
    electrolyte: "CuSO₄ წყალხსნარი",
    bathColor: "#bae6fd",
    bathStroke: "#0369a1",
    cathodeProd: "სუფთა სპილენძი (Cu, 99.99%)",
    anodeProd: "Cu²⁺ იონები + ანოდური შლამი",
    hypo: "რატომ გამოიყენება არასუფთა სპილენძი ანოდად და სუფთა ფირფიტა — კათოდად?",
    desc: "ანოდიდან სპილენძის ატომები გასცემენ ელექტრონებს და გადადიან ხსნარში Cu²⁺ იონების სახით. ნაკლებად აქტიური მინარევები (მაგ. Au, Ag) არ იჟანგება და ფსკერზე ანოდური შლამის სახით ილექება, ხოლო კათოდზე მხოლოდ სუფთა Cu ილექება.",
    eq: "კათოდი (-): Cu²⁺ + 2e⁻ → Cu⁰   |   ანოდი (+): Cu⁰ - 2e⁻ → Cu²⁺",
    needsHood: false,
    isMolten: false,
    gasCathode: false,
    gasAnode: false,
    anodeSludge: true,
    cationText: "Cu²⁺",
    anionText: "SO₄²⁻",
    primaryMode: "mass",
    chartTitle: "კათოდზე გამოყოფილი სუფთა სპილენძი m(t)",
    chartYLabel: "მასა m (გ)",
    cathodeSpec: { name: "Cu", type: "mass", M: 64, n: 2, color: "#c2410c" },
    anodeSpec: null
  },

  cucl2: {
    id: "cucl2",
    pill: "🟢 CuCl₂ ხსნარი",
    title: "სპილენძის (II) ქლორიდის ხსნარის ელექტროლიზი",
    summary: "ინერტული ელექტროდები: კათოდზე წითელი სპილენძი, ანოდზე მომწვანო-მოყვითალო ქლორი.",
    cathodeLabel: "გრაფიტის კათოდი (-)",
    anodeLabel: "გრაფიტის ანოდი (+)",
    electrolyte: "CuCl₂ წყალხსნარი",
    bathColor: "#ccfbf1",
    bathStroke: "#0d9488",
    cathodeProd: "მეტალური სპილენძი (Cu)",
    anodeProd: "ქლორი (Cl₂ აირი)",
    hypo: "რატომ აღდგება კათოდზე Cu²⁺ იონები და არა წყალი, მაშინ როცა ანოდზე Cl₂ გამოიყოფა?",
    desc: "სპილენძი მეტალთა აქტიურობის მწკრივში წყალბადის შემდეგ დგას, ამიტომ Cu²⁺ უფრო ადვილად აღდგება, ვიდრე წყალი. ანოდზე კი Cl⁻ იონები იჟანგება მომწვანო-მოყვითალო ტოქსიკურ ქლორამდე (Cl₂).",
    eq: "კათოდი (-): Cu²⁺ + 2e⁻ → Cu⁰   |   ანოდი (+): 2Cl⁻ - 2e⁻ → Cl₂↑",
    needsHood: true,
    isMolten: false,
    gasCathode: false,
    gasAnode: true,
    anodeGasColor: "#84cc16",
    cathodeCoatingColor: "#c2410c",
    cationText: "Cu²⁺",
    anionText: "Cl⁻",
    primaryMode: "mixed",
    chartTitle: "Cu მასა (გ) და Cl₂ მოცულობა (მლ)",
    chartYLabel: "გამოსავალი",
    cathodeSpec: { name: "Cu (გ)", type: "mass", M: 64, n: 2, color: "#c2410c" },
    anodeSpec: { name: "Cl₂ (მლ)", type: "gasMl", n: 2, color: "#65a30d" }
  },

  ki: {
    id: "ki",
    pill: "🟣 KI + ინდიკატორი",
    title: "კალიუმის იოდიდის (KI) ელექტროლიზი ფენოლფთალეინით",
    summary: "ვიზუალური ინდიკაცია: კათოდთან ჟოლოსფერი OH⁻ არე + H₂↑, ანოდთან ყავისფერი იოდი I₂.",
    cathodeLabel: "ინერტული კათოდი (-)",
    anodeLabel: "ინერტული ანოდი (+)",
    electrolyte: "KI + ფენოლფთალეინი",
    bathColor: "#f8fafc",
    bathStroke: "#6366f1",
    cathodeProd: "H₂ (აირი) + OH⁻ (ჟოლოსფერი არე)",
    anodeProd: "იოდი I₂ (ყავისფერი ხსნარი)",
    hypo: "რატომ შეფერადდება ხსნარი კათოდთან ჟოლოსფრად, ხოლო ანოდთან — ყავისფრად?",
    desc: "კათოდზე K⁺-ის ნაცვლად აღდგება წყალი, გამოიყოფა წყალბადი და გროვდება OH⁻ იონები — ფენოლფთალეინი გარემოს ჟოლოსფრად ღებავს. ანოდზე I⁻ იონები იჟანგება I₂-მდე, რომელიც ხსნარს მოყავისფრო-ქარვისფერს აძლევს.",
    eq: "კათოდი (-): 2H₂O + 2e⁻ → H₂↑ + 2OH⁻   |   ანოდი (+): 2I⁻ - 2e⁻ → I₂",
    needsHood: false,
    isMolten: false,
    gasCathode: true,
    gasAnode: false,
    alkaliCathodeHalo: true,
    iodineAnodePlume: true,
    cationText: "K⁺",
    anionText: "I⁻",
    primaryMode: "mixed",
    chartTitle: "H₂ მოცულობა (მლ) და I₂ მასა (გ)",
    chartYLabel: "მლ / გ",
    cathodeSpec: { name: "H₂ (მლ)", type: "gasMl", n: 2, color: "#0b6efd" },
    anodeSpec: { name: "I₂ (გ)", type: "mass", M: 254, n: 2, color: "#92400e" }
  },

  nacl: {
    id: "nacl",
    pill: "🧪 NaCl წყალხსნარი",
    title: "NaCl-ის წყალხსნარის ელექტროლიზი (ქლორ-ტუტე პროცესი)",
    summary: "სამრეწველო პროცესი: წყალბადის, ქლორისა და ნატრიუმის ტუტის (NaOH) მიღება.",
    cathodeLabel: "ინერტული კათოდი (-)",
    anodeLabel: "ინერტული ანოდი (+)",
    electrolyte: "NaCl კონც. წყალხსნარი",
    bathColor: "#e0f2fe",
    bathStroke: "#0284c7",
    cathodeProd: "H₂ (აირი) + OH⁻ (NaOH)",
    anodeProd: "Cl₂ (მომწამვლელი აირი)",
    hypo: "რატომ გამოიყოფა კათოდთან წყალბადი და არა მეტალური ნატრიუმი წყალხსნარის ელექტროლიზისას?",
    desc: "წყალხსნარში წყლის მოლეკულები გაცილებით ადვილად აღდგება, ვიდრე აქტიური მეტალის Na⁺ იონები. ამიტომ კათოდზე გამოიყოფა H₂ და ხსნარში რჩება Na⁺ და OH⁻ (NaOH). ანოდზე კი Cl⁻ იჟანგება Cl₂ აირამდე.",
    eq: "კათოდი (-): 2H₂O + 2e⁻ → H₂↑ + 2OH⁻   |   ანოდი (+): 2Cl⁻ - 2e⁻ → Cl₂↑",
    needsHood: true,
    isMolten: false,
    gasCathode: true,
    gasAnode: true,
    alkaliCathodeHalo: true,
    anodeGasColor: "#84cc16",
    cationText: "Na⁺",
    anionText: "Cl⁻",
    primaryMode: "gas",
    chartTitle: "გამოყოფილი აირების მოცულობა V(t)",
    chartYLabel: "მოცულობა V (მლ)",
    cathodeSpec: { name: "H₂ (მლ)", type: "gasMl", n: 2, color: "#0b6efd" },
    anodeSpec: { name: "Cl₂ (მლ)", type: "gasMl", n: 2, color: "#65a30d" }
  },

  water: {
    id: "water",
    pill: "💧 წყლის ელექტროლიზი",
    title: "დამჟავებული წყლის ელექტროლიზი (ჰოფმანის მოდელი)",
    summary: "წყლის დაშლა წყალბადად და ჟანგბადად მკაცრი 2 : 1 მოცულობითი თანაფარდობით.",
    cathodeLabel: "Pt კათოდი (-)",
    anodeLabel: "Pt ანოდი (+)",
    electrolyte: "H₂O + H₂SO₄ (კატალიზური)",
    bathColor: "#eff6ff",
    bathStroke: "#2563eb",
    cathodeProd: "წყალბადი (H₂ — 2 წილი)",
    anodeProd: "ჟანგბადი (O₂ — 1 წილი)",
    hypo: "როგორი მოცულობითი თანაფარდობით გამოიყოფა წყალბადი და ჟანგბადი წყლის ელექტროლიზისას?",
    desc: "მჟავა გარემოში კათოდზე H⁺ იონები აღდგება H₂-მდე, ხოლო ანოდზე წყლის მოლეკულები იჟანგება O₂-მდე. რადგან 1 მოლ O₂-ზე 4 ელექტრონია საჭირო, ხოლო 1 მოლ H₂-ზე — 2 ელექტრონი, მოცულობითი თანაფარდობა ყოველთვის V(H₂) : V(O₂) = 2 : 1-ია.",
    eq: "კათოდი (-): 2H⁺ + 2e⁻ → H₂↑ (×2)   |   ანოდი (+): 2H₂O - 4e⁻ → O₂↑ + 4H⁺",
    needsHood: false,
    isMolten: false,
    gasCathode: true,
    gasAnode: true,
    ratio2to1: true,
    cationText: "H⁺",
    anionText: "SO₄²⁻",
    primaryMode: "gas",
    chartTitle: "აირების მოცულობა V(H₂) : V(O₂) = 2 : 1",
    chartYLabel: "მოცულობა V (მლ)",
    cathodeSpec: { name: "H₂ (მლ)", type: "gasMl", n: 2, color: "#0b6efd" },
    anodeSpec: { name: "O₂ (მლ)", type: "gasMl", n: 4, color: "#dc2626" }
  },

  alumina: {
    id: "alumina",
    pill: "✈️ ალუმინის მიღება",
    title: "ალუმინის ოქსიდის ლღობის ელექტროლიზი (Al₂O₃ კრიოლიტში)",
    summary: "ჰოლ-ერუს სამრეწველო პროცესი (~950 °C): თხევადი ალუმინის მიღება ფსკერზე.",
    cathodeLabel: "ფოლადის/გრაფიტის ფსკერი (-)",
    anodeLabel: "გრაფიტის ანოდი (+)",
    electrolyte: "Al₂O₃ + Na₃AlF₆ (~950 °C)",
    bathColor: "#ffedd5",
    bathStroke: "#ea580c",
    cathodeProd: "თხევადი ალუმინი (Al)",
    anodeProd: "ჟანგბადი / CO₂ (გრაფიტის წვა)",
    hypo: "რატომ არ შეიძლება ალუმინის მიღება მისი მარილების წყალხსნარების ელექტროლიზით?",
    desc: "წყალხსნარში Al³⁺ იონების ნაცვლად წყალი აღდგება და გამოიყოფა მხოლოდ H₂. ამიტომ ალუმინს იღებენ Al₂O₃-ის კრიოლიტში (Na₃AlF₆) გახსნილი ლღობის ელექტროლიზით ~950 °C-ზე. თხევადი Al გროვდება აბაზანის ფსკერზე.",
    eq: "კათოდი (-): Al³⁺ + 3e⁻ → Al⁰   |   ანოდი (+): 2O²⁻ - 4e⁻ → O₂↑ (გრაფიტთან → CO₂↑)",
    needsHood: true,
    isMolten: true,
    gasCathode: false,
    gasAnode: true,
    anodeGasColor: "#78716c",
    cationText: "Al³⁺",
    anionText: "O²⁻",
    primaryMode: "mass",
    chartTitle: "მიღებული ალუმინის მასა m(t)",
    chartYLabel: "მასა m (გ)",
    cathodeSpec: { name: "Al", type: "mass", M: 27, n: 3, color: "#475569" },
    anodeSpec: null
  }
};

// სტექიომეტრიული გამოთვლის დამხმარე ფუნქცია
function computeSpecOutput(spec, chargeCoulombs) {
  if (!spec || chargeCoulombs <= 0) return 0;
  const molesE = chargeCoulombs / FARADAY;
  const molesProd = molesE / spec.n;
  if (spec.type === "mass") {
    return molesProd * spec.M; // გრამი
  }
  if (spec.type === "gasMl") {
    return molesProd * MOLAR_VOLUME_ML; // მლ ნ.პ.-ზე
  }
  if (spec.type === "gasLiters") {
    return (molesProd * MOLAR_VOLUME_ML) / 1000; // ლიტრი ნ.პ.-ზე
  }
  return 0;
}

function formatSpecOutput(spec, value) {
  if (!spec) return "—";
  if (spec.type === "mass") {
    if (value < 0.1 && value > 0) {
      return `${(value * 1000).toFixed(1)} მგ (${value.toFixed(4)} გ)`;
    }
    return `${value.toFixed(3)} გ`;
  }
  if (spec.type === "gasMl") {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(2)} ლ (${value.toFixed(0)} მლ)`;
    }
    return `${value.toFixed(1)} მლ`;
  }
  if (spec.type === "gasLiters") {
    return `${(value * 1000).toFixed(1)} მლ`;
  }
  return `${value.toFixed(2)}`;
}

// სტანდარტული აღდგენის პოტენციალები (თეორიის გრაფიკისთვის)
const REDUCTION_SERIES = [
  { label: "K⁺ / K", e0: -2.93, group: "წყალხსნარში არ აღდგება (გამოიყოფა H₂)" },
  { label: "Na⁺ / Na", e0: -2.71, group: "წყალხსნარში არ აღდგება (გამოიყოფა H₂)" },
  { label: "Al³⁺ / Al", e0: -1.66, group: "წყალხსნარში არ აღდგება (გამოიყოფა H₂)" },
  { label: "Zn²⁺ / Zn", e0: -0.76, group: "კონკურენცია წყალთან (Zn + H₂)" },
  { label: "2H⁺ / H₂", e0: 0.00, group: "საორიენტაციო ზღვარი (0.00 V)" },
  { label: "Cu²⁺ / Cu", e0: 0.34, group: "ადვილად აღდგება კათოდზე" },
  { label: "Ag⁺ / Ag", e0: 0.80, group: "უპირატესად აღდგება (მოვერცხვლა)" },
  { label: "Au³⁺ / Au", e0: 1.50, group: "ყველაზე ადვილად აღდგება (მოოქროვება)" }
];

// გაფართოებული 8-კითხვიანი ქვიზი
const QUIZ_QUESTIONS = [
  {
    q: "რა პროცესი მიმდინარეობს კათოდზე (-) ელექტროლიზის დროს?",
    options: ["ჟანგვა", "აღდგენა (ელექტრონების მიერთება)", "მხოლოდ აირის გამოყოფა", "ელექტროლიტის გაცივება"],
    correct: 1,
    tip: "კათოდი უარყოფითი პოლუსია, საიდანაც ელექტრონები შემოდის და კათიონები აღდგებიან."
  },
  {
    q: "სპილენძის ბეჭდის მოვერცხვლისას (AgNO₃ ხსნარში) რა როლი აქვს ბეჭედს?",
    options: ["კათოდის (-) როლი", "ანოდის (+) როლი", "გამწოვი კარადის როლი", "ელექტროლიტის როლი"],
    correct: 0,
    tip: "დადებითი Ag⁺ იონები მიიზიდება უარყოფითი კათოდისკენ (ბეჭდისკენ) და იქ ილექება ვერცხლად."
  },
  {
    q: "რა მოხდება, თუ დენის ძალას (I) გავაორმაგებთ იმავე დროის განმავლობაში?",
    options: [
      "გამოყოფილი ნივთიერების მასა გაორმაგდება",
      "მასა განახევრდება",
      "ელექტროლიზი შეწყდება",
      "მუხტი შემცირდება"
    ],
    correct: 0,
    tip: "ფარადეის პირველი კანონით m = k · I · t, ამიტომ მასა პირდაპირპროპორციულია დენის ძალისა."
  },
  {
    q: "რატომ არის აუცილებელი გამწოვი კარადა NaCl-ის და CuCl₂-ის ხსნარების ელექტროლიზისას?",
    options: [
      "რადგან ანოდზე გამოიყოფა ტოქსიკური ქლორის (Cl₂) აირი",
      "რადგან წყალი ადუღდება",
      "რადგან ელექტროდი დნება",
      "რადგან დენი იკარგება"
    ],
    correct: 0,
    tip: "ქლორი მომწამვლელი აირია, ამიტომ ლაბორატორიაში ასეთი ცდები აუცილებლად გამწოვ კარადაში ტარდება."
  },
  {
    q: "როგორი მოცულობითი თანაფარდობით გამოიყოფა H₂ და O₂ წყლის ელექტროლიზისას?",
    options: [
      "V(H₂) : V(O₂) = 1 : 2",
      "V(H₂) : V(O₂) = 1 : 1",
      "V(H₂) : V(O₂) = 2 : 1",
      "V(H₂) : V(O₂) = 3 : 1"
    ],
    correct: 2,
    tip: "2H₂O → 2H₂↑ + O₂↑ განტოლების შესაბამისად, წყალბადის მოცულობა 2-ჯერ მეტია ჟანგბადისაზე."
  },
  {
    q: "რატომ შეფერადდება KI-ის ხსნარი ფენოლფთალეინით კათოდთან ჟოლოსფრად?",
    options: [
      "კათოდზე იოდის წარმოქმნის გამო",
      "წყლის აღდგენისას OH⁻ იონების დაგროვების გამო",
      "ტემპერატურის მატების გამო",
      "K⁺ იონების დალექვის გამო"
    ],
    correct: 1,
    tip: "2H₂O + 2e⁻ → H₂↑ + 2OH⁻ რეაქცია კათოდთან ტუტე გარემოს ქმნის, რაზეც ფენოლფთალეინი ჟოლოსფრდება."
  },
  {
    q: "სპილენძის ელექტროლიტური რაფინირებისას სად რჩება კეთილშობილი მეტალების (Au, Ag) მინარევები?",
    options: [
      "ილექება ანოდურ შლამში ფსკერზე",
      "გადადის კათოდზე სპილენძთან ერთად",
      "აორთქლდება აირის სახით",
      "წყალთან შედის რეაქციაში"
    ],
    correct: 0,
    tip: "უფრო პასიური მეტალები ანოდზე არ იჟანგება და ანოდის დაშლისას ფსკერზე შლამად ილექება."
  },
  {
    q: "რატომ იღებენ ალუმინს Al₂O₃-ის კრიოლიტში გახსნილი ლღობიდან და არა წყალხსნარიდან?",
    options: [
      "რადგან წყალხსნარში კათოდზე Al³⁺-ის ნაცვლად წყალი აღდგება (H₂↑)",
      "რადგან Al₂O₃ იაფია",
      "რადგან წყალხსნარში ალუმინი დნება",
      "რადგან ლღობაში დენი არ გადის"
    ],
    correct: 0,
    tip: "ალუმინი აქტიური მეტალია (E⁰ = -1.66 V), ამიტომ წყალხსნარიდან კათოდზე მისი გამოყოფა შეუძლებელია."
  }
];
