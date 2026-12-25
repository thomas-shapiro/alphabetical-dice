// Latin transliterations shown under each throw result (modest grey second line).
// Broad IPA-style values, as in the examples Խ χ, Ց tsʰ, כ k/x; Hepburn for Japanese, "ka"-style syllables
// for the Indic abugidas. "a/b" = two widely used readings (e.g. classical/modern, or two sounds of one letter).
// Keyed by alphabet name (the catalogue's d.name, lower case); letters are the die values from labels/.

const T = {};
const def = (names, pairs) => { const m = {}; for (const [k, v] of pairs) m[k] = v; for (const n of [].concat(names)) T[n] = Object.assign(T[n] || {}, m); };
const zip = (letters, values) => {
  const a = [...letters], b = values.split(' ');
  if (a.length !== b.length) console.warn('translit table length mismatch', a.length, b.length, letters.slice(0, 4));
  return a.map((c, i) => [c, b[i]]);
};

// ---------------------------------------------------------------- Semitic abjads (22 letters, Hebrew order)
def('hebrew', zip('אבגדהוזחטיכלמנסעפצקרשת', 'ʔ b/v g d h w/v/u z ħ/x t j k/x l m n s ʕ/ʔ p/f ts q r ʃ/s t'));
const SEMITIC = 'ʔ b g d h w z ħ tˤ j k l m n s ʕ p sˤ q r ʃ t';
def('phoenician', zip(String.fromCodePoint(...Array.from({ length: 22 }, (_, i) => 0x10900 + i)), SEMITIC));
def('aramaic', zip(String.fromCodePoint(...Array.from({ length: 22 }, (_, i) => 0x10840 + i)), SEMITIC));
def('parthian', zip(String.fromCodePoint(...Array.from({ length: 22 }, (_, i) => 0x10B40 + i)), SEMITIC));
def('samaritan', zip(String.fromCodePoint(...Array.from({ length: 22 }, (_, i) => 0x0800 + i)), SEMITIC));
def('nabataean', zip(String.fromCodePoint(0x10880, 0x10882, 0x10884, 0x10885, 0x10887, 0x10888, 0x10889, 0x1088A, 0x1088B, 0x1088D, 0x1088F,
  0x10891, 0x10893, 0x10895, 0x10896, 0x10897, 0x10898, 0x10899, 0x1089A, 0x1089B, 0x1089D, 0x1089E), SEMITIC));
def('syriac', zip('ܐܒܓܕܗܘܙܚܛܝܟܠܡܢܣܥܦܨܩܪܫܬ', 'ʔ b/v g/ɣ d/ð h w z ħ tˤ j k/x l m n s ʕ p/f sˤ q r ʃ t/θ'));
def('manichaean', zip(String.fromCodePoint(0x10AC0, 0x10AC1, 0x10AC3, 0x10AC4, 0x10AC5, 0x10AC6, 0x10AC7, 0x10AC9, 0x10ACB, 0x10ACD, 0x10ACE,
  0x10ACF, 0x10AD0, 0x10AD3, 0x10AD4, 0x10AD5, 0x10AD6, 0x10AD7, 0x10AD8, 0x10AD9, 0x10ADB, 0x10ADC, 0x10ADD, 0x10ADE, 0x10ADF, 0x10AE1, 0x10AE2, 0x10AE4),
  'ʔ/a b g ɣ d h w z dʒ ħ/x t j k l ð θ m n s ʕ p f tʃ q x r ʃ t'));
def('arabic', zip('ابتثجحخدذرزسشصضطظعغفقكلمنهوي', 'ʔ/aː b t θ dʒ ħ x d ð r z s ʃ sˤ dˤ tˤ ðˤ ʕ ʁ f q k l m n h w/uː j/iː'));
def('persian', zip('ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی', 'ʔ/ɒː b p t s dʒ tʃ h x d z r z ʒ s ʃ s z t z ʔ ɣ f ɢ/ɣ k g l m n v/u h j/i'));
def('thaana', zip('ހށނރބޅކއވމފދތލގޏސޑޒޓޔޕޖޗ', 'h ʂ n r b ɭ k ʔ v m f d t l g ɲ s ɖ z ʈ j p dʒ tʃ'));

// ---------------------------------------------------------------- alphabets
def('greek', zip('αβγδεζηθικλμνξοπρστυφχψω', 'a b/v g/ɣ d/ð e dz/z ɛː/i tʰ/θ i k l m n ks o p r s t y/i pʰ/f kʰ/x ps ɔː/o'));
def('russian', zip('АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', 'a b v g d je jo ʐ z i j k l m n o p r s t u f x ts tɕ ʂ ɕː ʺ ɨ ʲ e ju ja'));
def('ukrainian', [...zip('АБВДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ', 'a b ʋ d ɛ jɛ ʒ z ɪ i ji j k l m n ɔ p r s t u f x ts tʃ ʃ ʃtʃ ʲ ju ja'), ['ГҐ', 'ɦ/g']]);
def('mongolian', zip('ᠠᠡᠢᠣᠥᠨᠩᠪᠫᠬᠭᠮᠯᠰᠱᠲᠴᠵᠶᠷ', 'a e i o/u ö/ü n ŋ b p x ɣ/g m l s ʃ t tʃ dʒ j r'));
const GEO = 'a b g d ɛ v z tʰ i kʼ l m n ɔ pʼ ʒ r s tʼ u pʰ kʰ ɣ qʼ ʃ tʃʰ tsʰ dz tsʼ tʃʼ χ dʒ h';
def('georgian', zip('აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ', GEO));
def('georgian', zip('ⴀⴁⴂⴃⴄⴅⴆⴇⴈⴉⴊⴋⴌⴍⴎⴏⴐⴑⴒⴓⴔⴕⴖⴗⴘⴙⴚⴛⴜⴝⴞⴟⴠ', GEO));      // Nuskhuri: same letters, same order
def('armenian', zip('ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ',
  'ɑ b g d ɛ/jɛ z ɛ ə tʰ ʒ i l χ ts k h dz ʁ tʃ m j n ʃ o/vo tʃʰ p dʒ r s v t ɾ tsʰ w/v pʰ kʰ o f'));
def('korean', zip('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', 'k/g n t/d r/l m p/b s ŋ tɕ/dʑ tɕʰ kʰ tʰ pʰ h a ja ʌ jʌ o jo u ju ɯ i'));
def('ol chiki', zip('ᱚᱛᱜᱝᱞᱟᱠᱡᱢᱣᱤᱥᱦᱧᱨᱩᱪᱫᱬᱭᱮᱯᱰᱱᱲᱳᱴᱵᱶᱷ', 'ɔ t g ŋ l a k dʒ m w i s h ɲ r u tʃ d ɳ j e p ɖ n ɽ o ʈ b ʋ ʰ'));
def("n'ko", zip('ߊߋߌߍߎߏߐߒߓߔߕߖߗߘߙߚߛߜߝߞߟߡߢߣߤߥߦ', 'a e i ɛ u o ɔ ŋ b p t dʒ tʃ d r ɾ s gb f k l m ɲ n h w j'));
def('neo-tifinagh', zip('ⴰⴱⴳⴵⴷⴹⴻⴼⴽⵀⵃⵄⵅⵇⵉⵊⵍⵎⵏⵓⵔⵕⵖⵙⵚⵛⵜⵝⵞⵟⵡⵢⵣⵥ', 'a b g dʒ d dˤ ə f k h ħ ʕ χ q i ʒ l m n u r rˤ ʁ s sˤ ʃ t θ tʃ tˤ w j z zˤ'));

// ---------------------------------------------------------------- Southeast Asian scripts (consonant sounds)
def('thai', zip('กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ',
  'k kʰ kʰ kʰ kʰ kʰ ŋ tɕ tɕʰ tɕʰ s tɕʰ j d t tʰ tʰ/d tʰ n d t tʰ tʰ tʰ n b p pʰ f pʰ f pʰ m j r l w s s s h l ʔ h'));
def('laos', zip('ກຂຄງຈຊຍດຕຖທນບປຜຝພຟມຢຣລວສຫອຮ', 'k kʰ kʰ ŋ tɕ s ɲ d t tʰ tʰ n b p pʰ f pʰ f m j r l w s h ʔ h'));
def('khmer', zip('កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអឥឦឧឩឪឫឬឭឮឯឰឱឳ',
  'k kʰ k kʰ ŋ c cʰ c cʰ ɲ ɗ tʰ ɗ tʰ n t tʰ t tʰ n ɓ pʰ p pʰ m j r l ʋ s h l ʔ ʔe ʔəj ʔo ʔu ʔəw rɨ rɨː lɨ lɨː ʔae ʔaj ʔao ʔaw'));
def('burmese', zip('ကခဂဃငစဆဇဈညဋဌဍဎဏတထဒဓနပဖဗဘမယရလဝသဟဠအဣဤဥဦဧဩဪ',
  'ka kʰa ga gʱa ŋa sa sʰa za zʱa ɲa ʈa ʈʰa ɖa ɖʱa ɳa ta tʰa da dʱa na pa pʰa ba bʱa ma ja ja/ra la wa θa ha ɭa ʔa ʔi ʔiː ʔu ʔuː ʔe ʔɔ ʔɔː'));

// ---------------------------------------------------------------- Indic abugidas (consonants with their inherent a)
const INDIC_C = 'ka kʰa ga gʱa ŋa tʃa tʃʰa dʒa dʒʱa ɲa ʈa ʈʰa ɖa ɖʱa ɳa ta tʰa da dʱa na pa pʰa ba bʱa ma';
def('devanagari', zip('अआइईउऊऋॠऌॡएऐओऔ', 'a aː i iː u uː r̩ r̩ː l̩ l̩ː eː ai oː au'));
def('devanagari', zip('कखगघङचछजझञटठडढणतथदधनपफबभम', INDIC_C));
def('devanagari', zip('यरलवशषसह', 'ja ra la ʋa ʃa ʂa sa ɦa'));
def('kannada', zip('ಅಆಇಈಉಊಋಎಏಐಒಓಔ', 'a aː i iː u uː r̩ e eː ai o oː au'));
def('kannada', zip('ಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮ', INDIC_C));
def('kannada', zip('ಯರಱಲಳವಶಷಸಹ', 'ja ra ṟa la ɭa ʋa ʃa ʂa sa ha'));
def('sinhala', zip('අආඇඈඉඊඋඌඍඎඏඐඑඒඓඔඕඖ', 'a aː æ æː i iː u uː r̩ r̩ː l̩ l̩ː e eː ai o oː au'));
def('sinhala', zip('කඛගඝඞචඡජඣඤඥටඨඩඪණතථදධනපඵබභම', 'ka kʰa ga gʱa ŋa tʃa tʃʰa dʒa dʒʱa ɲa gɲa ʈa ʈʰa ɖa ɖʱa ɳa ta tʰa da dʱa na pa pʰa ba bʱa ma'));
def('sinhala', zip('යරලවශෂසහළෆ', 'ja ra la ʋa ʃa ʂa sa ha ɭa fa'));
def('tibetan', zip('ཀཁགངཅཆཇཉཏཐདནཔཕབམཙཚཛཝཞཟའཡརལཤསཧཨ',
  'ka kʰa ga ŋa tɕa tɕʰa dʑa ɲa ta tʰa da na pa pʰa ba ma tsa tsʰa dza wa ʑa za ɦa ja ra la ɕa sa ha a'));

// ---------------------------------------------------------------- Japanese kana (Hepburn)
const KANA = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wi we wo/o n';
def('hiragana', zip('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわゐゑをん', KANA));
def('katakana', zip('アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヰヱヲン', KANA));

// ---------------------------------------------------------------- Ge'ez: syllables = consonant + vowel order (ä u i a e ə o, 8th = ʷa)
const GEEZ_ROWS = { 0x1200: 'h', 0x1208: 'l', 0x1210: 'ħ', 0x1218: 'm', 0x1220: 'ɬ', 0x1228: 'r', 0x1230: 's', 0x1238: 'ʃ', 0x1240: 'kʼ', 0x1248: 'kʼʷ',
  0x1260: 'b', 0x1268: 'v', 0x1270: 't', 0x1278: 'tʃ', 0x1280: 'x', 0x1288: 'xʷ', 0x1290: 'n', 0x1298: 'ɲ', 0x12A0: 'ʔ', 0x12A8: 'k', 0x12B0: 'kʷ',
  0x12C8: 'w', 0x12D0: 'ʕ', 0x12D8: 'z', 0x12E0: 'ʒ', 0x12E8: 'j', 0x12F0: 'd', 0x1300: 'dʒ', 0x1308: 'g', 0x1310: 'gʷ', 0x1320: 'tʼ', 0x1328: 'tʃʼ',
  0x1330: 'pʼ', 0x1338: 'sʼ', 0x1340: 'ɬʼ', 0x1348: 'f', 0x1350: 'p' };
const GEEZ_V = ['ä', 'u', 'i', 'a', 'e', 'ə', 'o', 'ʷa'];
function geez(ch) {
  const cp = ch.codePointAt(0), row = cp & ~7, c = GEEZ_ROWS[row];
  if (cp === 0x12A7) return 'ä';                                 // ኧ
  if (!c) return '';
  return c.endsWith('ʷ') ? c + GEEZ_V[cp - row].replace('ʷ', '') : c + GEEZ_V[cp - row];
}

export function translit(cfg, v) {
  if (cfg.group !== 'letter' || v == null) return '';
  const key = (cfg.name || '').toLowerCase();
  if (key === "ge'ez") return geez(v);
  return T[key]?.[v] || '';
}
