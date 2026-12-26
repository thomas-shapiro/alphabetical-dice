// Latin transliterations shown under each throw result (modest grey second line).
// Conventions, the same across all scripts: Latin letters with diacritics rather than IPA symbols
// (š ž č, ḥ ṭ ṣ ḍ ẓ for emphatics, ġ, ṯ ḏ, ñ, macrons for long vowels), "y" for the jot sound, j = the "j" in "jam",
// x = the "ch" in "Bach"; alef-type letters are ʔ and ayin-type letters ʕ. Per script the widely used scholarly
// romanization is followed where there is one (IAST for Indic scripts, Hepburn for kana, RR for Hangul,
// the standard Ethiopic scheme for Ge'ez). "a/b" = two widely used readings, at most two (Hebrew vav has three).
// Keyed by alphabet name (the catalogue's d.name, lower case); the letters are the die values from labels/.

const T = {};
const def = (names, pairs) => { const m = {}; for (const [k, v] of pairs) m[k] = v; for (const n of [].concat(names)) T[n] = Object.assign(T[n] || {}, m); };
const zip = (letters, values) => {
  const a = [...letters], b = values.split(' ');
  if (a.length !== b.length) console.warn('translit table length mismatch', a.length, b.length, letters.slice(0, 4));
  return a.map((c, i) => [c, b[i]]);
};
const run = (start, n) => String.fromCodePoint(...Array.from({ length: n }, (_, i) => start + i));

// ---------------------------------------------------------------- Semitic abjads (22 letters, Hebrew order)
def('hebrew', zip('אבגדהוזחטיכלמנסעפצקרשת', 'ʔ b/v g d h v/o/u z ḥ ṭ y/i k/x l m n s ʕ p/f ṣ/ts q r š/s t'));
const SEMITIC = 'ʔ b g d h w z ḥ ṭ y k l m n s ʕ p ṣ q r š t';
def('phoenician', zip(run(0x10900, 22), SEMITIC));
def('aramaic', zip(run(0x10840, 22), SEMITIC));
def('parthian', zip(run(0x10B40, 22), SEMITIC));
def('samaritan', zip(run(0x0800, 22), SEMITIC));
def('nabataean', zip(String.fromCodePoint(0x10880, 0x10882, 0x10884, 0x10885, 0x10887, 0x10888, 0x10889, 0x1088A, 0x1088B, 0x1088D, 0x1088F,
  0x10891, 0x10893, 0x10895, 0x10896, 0x10897, 0x10898, 0x10899, 0x1089A, 0x1089B, 0x1089D, 0x1089E), SEMITIC));
def('syriac', zip('ܐܒܓܕܗܘܙܚܛܝܟܠܡܢܣܥܦܨܩܪܫܬ', 'ʔ b/v g/ġ d/ḏ h w z ḥ ṭ y k/x l m n s ʕ p/f ṣ q r š t/ṯ'));
def('manichaean', zip(String.fromCodePoint(0x10AC0, 0x10AC1, 0x10AC3, 0x10AC4, 0x10AC5, 0x10AC6, 0x10AC7, 0x10AC9, 0x10ACB, 0x10ACD, 0x10ACE,
  0x10ACF, 0x10AD0, 0x10AD3, 0x10AD4, 0x10AD5, 0x10AD6, 0x10AD7, 0x10AD8, 0x10AD9, 0x10ADB, 0x10ADC, 0x10ADD, 0x10ADE, 0x10ADF, 0x10AE1, 0x10AE2, 0x10AE4),
  'ʔ b g ġ d h w z j ḥ/x ṭ y k l ḏ ṯ m n s ʕ p f č q x r š t'));
def('arabic', zip('ابتثجحخدذرزسشصضطظعغفقكلمنهوي', 'ʔ b t ṯ j ḥ x d ḏ r z s š ṣ ḍ ṭ ẓ ʕ ġ f q k l m n h w/ū y/ī'));
def('persian', zip('ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی', 'ʔ b p t s̱ j č ḥ x d ẕ r z ž s š ṣ ż ṭ ẓ ʕ ġ f q k g l m n v/u h y/i'));
def('thaana', zip('ހށނރބޅކއވމފދތލގޏސޑޒޓޔޕޖޗ', 'h ṣ n r b ḷ k ʔ v m f d t l g ñ s ḍ z ṭ y p j č'));

// ---------------------------------------------------------------- alphabets
def('greek', zip('αβγδεζηθικλμνξοπρστυφχψω', 'a b/v g d e z ē/i th i k l m n ks o p r s t y/i ph ch ps ō'));
def('russian', zip('АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', 'a b v g d ye yo ž z i y k l m n o p r s t u f x ts č š šč ʺ ɨ ʹ e yu ya'));
def('ukrainian', [...zip('АБВДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ', 'a b v d e ye ž z ɨ i yi y k l m n o p r s t u f x ts č š šč ʹ yu ya'), ['ГҐ', 'h/g']]);
def('mongolian', zip('ᠠᠡᠢᠣᠥᠨᠩᠪᠫᠬᠭᠮᠯᠰᠱᠲᠴᠵᠶᠷ', 'a e i o/u ö/ü n ŋ b p q/x ġ/g m l s š t č j y r'));
const GEO = 'a b g d e v z tʰ i ḳ l m n o ṗ ž r s ṭ u pʰ kʰ ġ q̇ š čʰ tsʰ dz ṭs č̣ x j h';
def('georgian', zip('აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ', GEO));
def('georgian', zip('ⴀⴁⴂⴃⴄⴅⴆⴇⴈⴉⴊⴋⴌⴍⴎⴏⴐⴑⴒⴓⴔⴕⴖⴗⴘⴙⴚⴛⴜⴝⴞⴟⴠ', GEO));      // Nuskhuri: same letters, same order
def('armenian', zip('ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ',
  'a b g d e/ye z ē ə tʰ ž i l x ts k h dz ġ č m y/h n š o/vo čʰ p j ṙ s v t r tsʰ w/v pʰ kʰ ō f'));
def('korean', zip('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', 'g/k n d/t r/l m b/p s ng j ch k t p h a ya eo yeo o yo u yu eu i'));
def('ol chiki', zip('ᱚᱛᱜᱝᱞᱟᱠᱡᱢᱣᱤᱥᱦᱧᱨᱩᱪᱫᱬᱭᱮᱯᱰᱱᱲᱳᱴᱵᱶᱷ', 'ɔ t g ŋ l a k j m w i s h ñ r u č d ṇ y e p ḍ n ṛ o ṭ b v h'));
def("n'ko", zip('ߊߋߌߍߎߏߐߒߓߔߕߖߗߘߙߚߛߜߝߞߟߡߢߣߤߥߦ', 'a e i ɛ u o ɔ ŋ/n b p t j č d r rr s gb f k l m ñ n h w y'));
def('neo-tifinagh', zip('ⴰⴱⴳⴵⴷⴹⴻⴼⴽⵀⵃⵄⵅⵇⵉⵊⵍⵎⵏⵓⵔⵕⵖⵙⵚⵛⵜⵝⵞⵟⵡⵢⵣⵥ', 'a b g j d ḍ e f k h ḥ ʕ x q i ž l m n u r ṛ ġ s ṣ š t ṯ č ṭ w y z ẓ'));
const ADLAM = 'a d l m b s p ɓ r e f i o ɗ ƴ w n k y u j č h q g ñ t ŋ v x gb z kp š';         // Fula Latin spelling
def('adlam', [...zip(run(0x1E900, 34), ADLAM), ...zip(run(0x1E922, 34), ADLAM)]);         // capital and small forms
def('glagolitic', zip(run(0x2C00, 47),                                                     // Old Church Slavonic scholarly
  'a b v g d e ž dz z i i i đ k l m n o p r s t u f x ō p št ts č š ŭ ĭ ě x yu ę ę yo yę ǫ yǫ f ü y a m'));

// ---------------------------------------------------------------- Southeast Asian scripts (consonant sounds; h = aspirated)
def('thai', zip('กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ',
  'k kh kh kh kh kh ŋ č čh čh s čh y d t th th/d th n d t th th th n b p ph f ph f ph m y r l w s s s h l ʔ h'));
def('laos', zip('ກຂຄງຈຊຍດຕຖທນບປຜຝພຟມຢຣລວສຫອຮ', 'k kh kh ŋ č s ñ d t th th n b p ph f ph f m y r l w s h ʔ h'));
def('khmer', zip('កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអឥឦឧឩឪឫឬឭឮឯឰឱឳ',
  'k kh k kh ŋ č čh č čh ñ d th d th n t th t th n b ph p ph m y r l v s h l ʔ ʔe ʔei ʔo ʔu ʔəu ṛ ṝ ḷ ḹ ʔae ʔai ʔao ʔau'));
def('burmese', zip('ကခဂဃငစဆဇဈညဋဌဍဎဏတထဒဓနပဖဗဘမယရလဝသဟဠအဣဤဥဦဧဩဪ',
  'ka kha ga gha ṅa ca cha ja jha ña ṭa ṭha ḍa ḍha ṇa ta tha da dha na pa pha ba bha ma ya ra la va sa ha ḷa ʔa i ī u ū e o au'));

// ---------------------------------------------------------------- Indic abugidas (IAST / ISO 15919; consonants with their inherent a)
const INDIC_C = 'ka kha ga gha ṅa ca cha ja jha ña ṭa ṭha ḍa ḍha ṇa ta tha da dha na pa pha ba bha ma';
def('devanagari', zip('अआइईउऊऋॠऌॡएऐओऔ', 'a ā i ī u ū ṛ ṝ ḷ ḹ e ai o au'));
def('devanagari', zip('कखगघङचछजझञटठडढणतथदधनपफबभम', INDIC_C));
def('devanagari', zip('यरलवशषसह', 'ya ra la va śa ṣa sa ha'));
def('kannada', zip('ಅಆಇಈಉಊಋಎಏಐಒಓಔ', 'a ā i ī u ū ṛ e ē ai o ō au'));
def('kannada', zip('ಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮ', INDIC_C));
def('kannada', zip('ಯರಱಲಳವಶಷಸಹ', 'ya ra ṟa la ḷa va śa ṣa sa ha'));
def('sinhala', zip('අආඇඈඉඊඋඌඍඎඏඐඑඒඓඔඕඖ', 'a ā æ ǣ i ī u ū ṛ ṝ ḷ ḹ e ē ai o ō au'));
def('sinhala', zip('කඛගඝඞචඡජඣඤඥටඨඩඪණතථදධනපඵබභම', 'ka kha ga gha ṅa ca cha ja jha ña jña ṭa ṭha ḍa ḍha ṇa ta tha da dha na pa pha ba bha ma'));
def('sinhala', zip('යරලවශෂසහළෆ', 'ya ra la va śa ṣa sa ha ḷa fa'));
def('tibetan', zip('ཀཁགངཅཆཇཉཏཐདནཔཕབམཙཚཛཝཞཟའཡརལཤསཧཨ',
  'ka kha ga ṅa ča čha ja ña ta tha da na pa pha ba ma tsa tsha dza wa ža za ḥa ya ra la ša sa ha a'));

// ---------------------------------------------------------------- Japanese kana (Hepburn)
const KANA = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wi we wo/o n';
def('hiragana', zip('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわゐゑをん', KANA));
def('katakana', zip('アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヰヱヲン', KANA));

// ---------------------------------------------------------------- Ge'ez: syllables = consonant + vowel order (ä u i a e ə o, 8th = ʷa)
const GEEZ_ROWS = { 0x1200: 'h', 0x1208: 'l', 0x1210: 'ḥ', 0x1218: 'm', 0x1220: 'ś', 0x1228: 'r', 0x1230: 's', 0x1238: 'š', 0x1240: 'q', 0x1248: 'qʷ',
  0x1260: 'b', 0x1268: 'v', 0x1270: 't', 0x1278: 'č', 0x1280: 'ḫ', 0x1288: 'ḫʷ', 0x1290: 'n', 0x1298: 'ñ', 0x12A0: 'ʔ', 0x12A8: 'k', 0x12B0: 'kʷ',
  0x12C8: 'w', 0x12D0: 'ʕ', 0x12D8: 'z', 0x12E0: 'ž', 0x12E8: 'y', 0x12F0: 'd', 0x1300: 'j', 0x1308: 'g', 0x1310: 'gʷ', 0x1320: 'ṭ', 0x1328: 'č̣',
  0x1330: 'p̣', 0x1338: 'ṣ', 0x1340: 'ṣ́', 0x1348: 'f', 0x1350: 'p' };
const GEEZ_V = ['ä', 'u', 'i', 'a', 'e', 'ə', 'o', 'ʷa'];
function geez(ch) {
  const cp = ch.codePointAt(0), row = cp & ~7, c = GEEZ_ROWS[row];
  if (cp === 0x12A7) return 'ʔʷa';                               // ኧ
  if (!c) return '';
  return c.endsWith('ʷ') ? c + GEEZ_V[cp - row].replace('ʷ', '') : c + GEEZ_V[cp - row];
}

export function translit(cfg, v) {
  if (cfg.group !== 'letter' || v == null) return '';
  const key = (cfg.name || '').toLowerCase();
  if (key === "ge'ez") return geez(v);
  return T[key]?.[v] || '';
}
