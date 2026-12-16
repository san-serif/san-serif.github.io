const HIRAGANA_START = 0x3041;
const HIRAGANA_END = 0x3096;
const KATAKANA_START = 0x30a1;
const KATAKANA_END = 0x30f6;
const SCRIPT_OFFSET = 0x60;

const kanaToRomaji = new Map(Object.entries({
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', ゐ: 'wi', ゑ: 'we', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ゔ: 'vu', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゕ: 'ka', ゖ: 'ke', ゎ: 'wa',
}));

const kanaDigraphs = new Map(Object.entries({
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  ぢゃ: 'ja', ぢゅ: 'ju', ぢょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
  うぃ: 'wi', うぇ: 'we', うぉ: 'wo',
  しぇ: 'she', じぇ: 'je', ちぇ: 'che',
  てぃ: 'ti', でぃ: 'di', とぅ: 'tu', どぅ: 'du',
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo',
  ゔぁ: 'va', ゔぃ: 'vi', ゔぇ: 've', ゔぉ: 'vo',
}));

const voicedKana = new Map([
  ['う', 'ゔ'], ['か', 'が'], ['き', 'ぎ'], ['く', 'ぐ'], ['け', 'げ'], ['こ', 'ご'],
  ['さ', 'ざ'], ['し', 'じ'], ['す', 'ず'], ['せ', 'ぜ'], ['そ', 'ぞ'],
  ['た', 'だ'], ['ち', 'ぢ'], ['つ', 'づ'], ['て', 'で'], ['と', 'ど'],
  ['は', 'ば'], ['ひ', 'び'], ['ふ', 'ぶ'], ['へ', 'べ'], ['ほ', 'ぼ'],
]);

const macrons = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

function moraAt(characters, index) {
  const pair = `${characters[index]}${characters[index + 1] ?? ''}`;
  if (kanaDigraphs.has(pair)) return { romaji: kanaDigraphs.get(pair), length: 2 };
  const romaji = kanaToRomaji.get(characters[index]);
  return romaji ? { romaji, length: 1 } : null;
}

function appendRomaji(output, romaji) {
  if (/^[aiueo]$/u.test(romaji)) {
    const previous = Array.from(output).at(-1);
    if (previous === romaji || (previous === 'o' && romaji === 'u')) {
      return `${Array.from(output).slice(0, -1).join('')}${macrons[previous]}`;
    }
  }
  return output + romaji;
}

function toRomaji(text) {
  const characters = Array.from(convertKana(text.normalize('NFC'), 'hiragana'));
  let output = '';
  let smallTsuCount = 0;
  let previousKana = '';

  for (let index = 0; index < characters.length; index += 1) {
    const character = characters[index];
    if (character === 'っ') {
      smallTsuCount += 1;
      continue;
    }
    if (character === 'ー') {
      const previous = Array.from(output).at(-1);
      output = macrons[previous]
        ? `${Array.from(output).slice(0, -1).join('')}${macrons[previous]}`
        : output + character;
      continue;
    }
    if (character === 'ゝ' || character === 'ゞ') {
      const repeatedKana = character === 'ゞ' ? voicedKana.get(previousKana) ?? previousKana : previousKana;
      const repeated = kanaToRomaji.get(repeatedKana);
      if (repeated) {
        output = appendRomaji(output, repeated);
        previousKana = repeatedKana;
      } else {
        output += character;
        previousKana = '';
      }
      continue;
    }

    const mora = moraAt(characters, index);
    if (!mora) {
      output += character;
      previousKana = '';
      smallTsuCount = 0;
      continue;
    }

    let romaji = mora.romaji;
    if (character === 'ん') {
      const next = moraAt(characters, index + 1)?.romaji ?? '';
      if (/^(?:[aiueo]|y)/u.test(next)) romaji = "n'";
    }
    if (smallTsuCount) {
      const onset = romaji.startsWith('ch') ? 't' : romaji[0];
      if (/^[bcdfghjklmnpqrstvwxyz]$/u.test(onset)) {
        output += onset.repeat(smallTsuCount);
      } else {
        output += 'っ'.repeat(smallTsuCount);
      }
      smallTsuCount = 0;
    }

    output = appendRomaji(output, romaji);
    previousKana = characters[index + mora.length - 1];
    index += mora.length - 1;
  }

  if (smallTsuCount) output += 'っ'.repeat(smallTsuCount);
  return output;
}

export function convertKana(text, target) {
  if (target === 'romaji') return toRomaji(text);
  if (target !== 'hiragana' && target !== 'katakana') throw new RangeError('Target must be hiragana, katakana, or romaji.');

  return Array.from(text, character => {
    const codePoint = character.codePointAt(0);
    const isHiragana = (codePoint >= HIRAGANA_START && codePoint <= HIRAGANA_END) || (codePoint >= 0x309d && codePoint <= 0x309e);
    const isKatakana = (codePoint >= KATAKANA_START && codePoint <= KATAKANA_END) || (codePoint >= 0x30fd && codePoint <= 0x30fe);

    if (target === 'katakana' && isHiragana) return String.fromCodePoint(codePoint + SCRIPT_OFFSET);
    if (target === 'hiragana' && isKatakana) return String.fromCodePoint(codePoint - SCRIPT_OFFSET);
    return character;
  }).join('');
}