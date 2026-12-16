const kanaRows = {
  'う': { a: 'わ', i: 'い', e: 'え', o: 'お' },
  'く': { a: 'か', i: 'き', e: 'け', o: 'こ' },
  'ぐ': { a: 'が', i: 'ぎ', e: 'げ', o: 'ご' },
  'す': { a: 'さ', i: 'し', e: 'せ', o: 'そ' },
  'つ': { a: 'た', i: 'ち', e: 'て', o: 'と' },
  'ぬ': { a: 'な', i: 'に', e: 'ね', o: 'の' },
  'ぶ': { a: 'ば', i: 'び', e: 'べ', o: 'ぼ' },
  'む': { a: 'ま', i: 'み', e: 'め', o: 'も' },
  'る': { a: 'ら', i: 'り', e: 'れ', o: 'ろ' },
};

const godanExceptions = new Set([
  '入る', '走る', '帰る', '切る', '知る', '要る', '限る', '握る',
  '参る', '喋る', '滑る', '蹴る', '減る', '焦る', '照る', '散る',
  '混じる', '交じる', '遮る', '罵る', '捻る', '陥る', '覆る',
  'はいる', 'はしる', 'しゃべる', 'すべる', 'まいる', 'かぎる',
]);

const iRowERowKana = new Set([
  'い', 'き', 'ぎ', 'し', 'じ', 'ち', 'に', 'ひ', 'び', 'ぴ', 'み', 'り',
  'え', 'け', 'げ', 'せ', 'ぜ', 'て', 'で', 'ね', 'へ', 'べ', 'ぺ', 'め', 'れ',
]);

const japaneseWord = /^[\p{Script=Han}\p{Script=Hiragana}々ゝゞ]+$/u;
const hiraganaReading = /^[\p{Script=Hiragana}ゝゞ]+$/u;

function characters(value) {
  return Array.from(value);
}

function dropLast(value, count = 1) {
  return characters(value).slice(0, -count).join('');
}

function dropFirst(value) {
  return characters(value).slice(1).join('');
}

function same(value) {
  return [value, value];
}

function detectVerbClass(word, reading, selectedClass) {
  if (selectedClass !== 'auto') return selectedClass;
  if (reading === 'する' || reading.endsWith('する')) return 'suru';
  if (reading === 'くる' || word.endsWith('来る')) return 'kuru';
  if (godanExceptions.has(word) || godanExceptions.has(reading)) return 'godan';

  const kana = characters(reading);
  if (reading.endsWith('る') && kana.length >= 2 && iRowERowKana.has(kana.at(-2))) {
    return 'ichidan';
  }
  return 'godan';
}

function validateVerbClass(word, reading, wordClass) {
  if (wordClass === 'godan') {
    const last = characters(word).at(-1);
    if (!kanaRows[last] || !reading.endsWith(last) || word.endsWith('する') || word.endsWith('来る') || reading.endsWith('くる')) {
      throw new RangeError('For a godan verb, enter a supported dictionary form with its matching hiragana ending.');
    }
  } else if (wordClass === 'ichidan') {
    if (!word.endsWith('る') || !reading.endsWith('る') || word.endsWith('する') || word.endsWith('くる') || word.endsWith('来る')) {
      throw new RangeError('An ichidan verb must end in る; choose another verb class if needed.');
    }
  } else if (wordClass === 'suru') {
    if (word.endsWith('する') !== reading.endsWith('する')) {
      throw new RangeError('Enter a する verb or a verbal noun with its matching hiragana reading.');
    }
  } else if (wordClass === 'kuru') {
    const displayEndsInKuru = word.endsWith('くる') || word.endsWith('来る');
    if (!displayEndsInKuru || !reading.endsWith('くる')) {
      throw new RangeError('Enter くる or 来る with a hiragana reading.');
    }
  } else {
    throw new RangeError('Choose a supported verb class.');
  }
}

function primitives(word, reading, wordClass) {
  if (wordClass === 'godan') {
    const stemD = dropLast(word);
    const stemR = dropLast(reading);
    const last = characters(word).at(-1);
    const row = kanaRows[last];
    const [ta, te] = word === '行く' || reading === 'いく'
      ? ['った', 'って']
      : last === 'う' || last === 'つ' || last === 'る'
        ? ['った', 'って']
        : last === 'む' || last === 'ぶ' || last === 'ぬ'
          ? ['んだ', 'んで']
          : last === 'く'
            ? ['いた', 'いて']
            : last === 'ぐ'
              ? ['いだ', 'いで']
              : ['した', 'して'];

    return {
      stemD,
      stemR,
      dictD: word,
      dictR: reading,
      nai: same(`${row.a}ない`),
      ta: same(ta),
      te: same(te),
      polite: same(`${row.i}ます`),
      politePast: same(`${row.i}ました`),
      politeNegative: same(`${row.i}ません`),
      politeNegativePast: same(`${row.i}ませんでした`),
      conditional: same(`${row.e}ば`),
    };
  }

  if (wordClass === 'ichidan') {
    return {
      stemD: dropLast(word),
      stemR: dropLast(reading),
      dictD: word,
      dictR: reading,
      nai: same('ない'),
      ta: same('た'),
      te: same('て'),
      polite: same('ます'),
      politePast: same('ました'),
      politeNegative: same('ません'),
      politeNegativePast: same('ませんでした'),
      conditional: same('れば'),
    };
  }

  if (wordClass === 'suru') {
    const stemD = word.endsWith('する') ? dropLast(word, 2) : word;
    const stemR = reading.endsWith('する') ? dropLast(reading, 2) : reading;
    return {
      stemD,
      stemR,
      dictD: `${stemD}する`,
      dictR: `${stemR}する`,
      nai: same('しない'),
      ta: same('した'),
      te: same('して'),
      polite: same('します'),
      politePast: same('しました'),
      politeNegative: same('しません'),
      politeNegativePast: same('しませんでした'),
      conditional: same('すれば'),
    };
  }

  const usesKanji = word.endsWith('来る');
  const stemD = dropLast(word, 2);
  const stemR = dropLast(reading, 2);
  const kuru = (display, kana) => usesKanji ? [`来${display}`, kana] : [kana, kana];
  return {
    stemD,
    stemR,
    dictD: `${stemD}${usesKanji ? '来る' : 'くる'}`,
    dictR: `${stemR}くる`,
    nai: kuru('ない', 'こない'),
    ta: kuru('た', 'きた'),
    te: kuru('て', 'きて'),
    polite: kuru('ます', 'きます'),
    politePast: kuru('ました', 'きました'),
    politeNegative: kuru('ません', 'きません'),
    politeNegativePast: kuru('ませんでした', 'きませんでした'),
    conditional: kuru('れば', 'くれば'),
  };
}

function negativePast(negative) {
  return negative.map((ending) => `${dropLast(ending, 2)}なかった`);
}

function result(title, text, reading) {
  return { title, text, reading };
}

export function getJapaneseQuickConjugations(input, {
  reading: requestedReading = '',
  partOfSpeech = 'verb',
  verbClass: selectedVerbClass = 'auto',
} = {}) {
  const word = typeof input === 'string' ? input.normalize('NFC').trim() : '';
  if (!word || !japaneseWord.test(word)) {
    throw new RangeError('Enter a Japanese dictionary form in hiragana or kanji with hiragana endings.');
  }

  const readingInput = typeof requestedReading === 'string'
    ? requestedReading.normalize('NFC').trim()
    : '';
  if (readingInput && !hiraganaReading.test(readingInput)) {
    throw new RangeError('Enter the reading in hiragana.');
  }

  const hasKanji = /\p{Script=Han}/u.test(word);
  if (hasKanji && !readingInput) {
    throw new RangeError('Add the hiragana reading when the dictionary form contains kanji.');
  }
  if (!hasKanji && readingInput && readingInput !== word) {
    throw new RangeError('For a kana-only word, leave the reading blank or enter the same hiragana.');
  }
  const reading = readingInput || word;

  if (partOfSpeech === 'verb') {
    const wordClass = detectVerbClass(word, reading, selectedVerbClass);
    validateVerbClass(word, reading, wordClass);
    const p = primitives(word, reading, wordClass);
    const isAru = wordClass === 'godan' && (word === 'ある' || word === '有る' || reading === 'ある');

    const row = (title, ending, prefix = '') => {
      const isAruNegative = isAru && ending[0].startsWith('らな') && ending[1].startsWith('らな');
      const stemD = isAruNegative ? '' : p.stemD;
      const stemR = isAruNegative ? '' : p.stemR;
      const endingD = isAruNegative ? dropFirst(ending[0]) : ending[0];
      const endingR = isAruNegative ? dropFirst(ending[1]) : ending[1];
      return result(title, `${prefix}${stemD}${endingD}`, `${prefix}${stemR}${endingR}`);
    };
    const rowAtStem = (title, stem, ending) => result(title, `${stem[0]}${ending[0]}`, `${stem[1]}${ending[1]}`);

    const plainRows = [
      row('Plain past', p.ta),
      row('Te form', p.te),
      row('Plain negative', p.nai),
      row('Plain negative past', negativePast(p.nai)),
    ];
    const politeRows = [
      rowAtStem('Polite present', [p.stemD, p.stemR], p.polite),
      rowAtStem('Polite past', [p.stemD, p.stemR], p.politePast),
      rowAtStem('Polite negative', [p.stemD, p.stemR], p.politeNegative),
      rowAtStem('Polite negative past', [p.stemD, p.stemR], p.politeNegativePast),
    ];

    const classNames = {
      godan: 'Godan (五段)',
      ichidan: 'Ichidan (一段)',
      suru: 'する verb',
      kuru: 'くる verb',
    };
    return {
      wordClass: classNames[wordClass],
      groups: [
        { name: 'Plain forms', rows: plainRows },
        { name: 'Polite forms', rows: politeRows },
      ],
    };
  }

  if (partOfSpeech === 'i-adjective') {
    if (!word.endsWith('い')) throw new RangeError('Enter an い-adjective dictionary form ending in い.');
    const isIi = reading === 'いい' || word === 'いい';
    const p = {
      stemD: isIi ? 'よ' : dropLast(word),
      stemR: isIi ? 'よ' : dropLast(reading),
      dictD: word,
      dictR: reading,
      nai: same('くない'),
      ta: same('かった'),
      te: same('くて'),
      conditional: same('ければ'),
    };
    const plainRows = [
      result('Plain past', `${p.stemD}${p.ta[0]}`, `${p.stemR}${p.ta[1]}`),
      result('Te form', `${p.stemD}${p.te[0]}`, `${p.stemR}${p.te[1]}`),
      result('Plain negative', `${p.stemD}${p.nai[0]}`, `${p.stemR}${p.nai[1]}`),
      result('Plain negative past', `${p.stemD}${negativePast(p.nai)[0]}`, `${p.stemR}${negativePast(p.nai)[1]}`),
      result('Conditional', `${p.stemD}${p.conditional[0]}`, `${p.stemR}${p.conditional[1]}`),
    ];
    const politeRows = [
      result('Polite present', `${p.dictD}です`, `${p.dictR}です`),
      result('Polite past', `${p.stemD}かったです`, `${p.stemR}かったです`),
      result('Polite negative', `${p.stemD}くないです`, `${p.stemR}くないです`),
      result('Polite negative past', `${p.stemD}くなかったです`, `${p.stemR}くなかったです`),
    ];
    return { wordClass: 'い-adjective', groups: [{ name: 'Plain forms', rows: plainRows }, { name: 'Polite forms', rows: politeRows }] };
  }

  if (partOfSpeech === 'na-adjective') {
    if (word.endsWith('だ') || word.endsWith('です')) {
      throw new RangeError('Enter the な-adjective headword without だ or です.');
    }
    const p = {
      stemD: word,
      stemR: reading,
      dictD: word,
      dictR: reading,
      nai: same('じゃない'),
      ta: same('だった'),
      te: same('で'),
      conditional: same('なら'),
    };
    const plainRows = [
      result('Plain past', `${p.stemD}${p.ta[0]}`, `${p.stemR}${p.ta[1]}`),
      result('Te form', `${p.stemD}${p.te[0]}`, `${p.stemR}${p.te[1]}`),
      result('Plain negative', `${p.stemD}${p.nai[0]}`, `${p.stemR}${p.nai[1]}`),
      result('Plain negative past', `${p.stemD}${negativePast(p.nai)[0]}`, `${p.stemR}${negativePast(p.nai)[1]}`),
      result('Conditional', `${p.stemD}${p.conditional[0]}`, `${p.stemR}${p.conditional[1]}`),
    ];
    const politeRows = [
      result('Polite present', `${p.stemD}です`, `${p.stemR}です`),
      result('Polite past', `${p.stemD}でした`, `${p.stemR}でした`),
      result('Polite negative', `${p.stemD}じゃないです`, `${p.stemR}じゃないです`),
      result('Polite negative past', `${p.stemD}じゃなかったです`, `${p.stemR}じゃなかったです`),
    ];
    return { wordClass: 'な-adjective', groups: [{ name: 'Plain forms', rows: plainRows }, { name: 'Polite forms', rows: politeRows }] };
  }

  throw new RangeError('Choose verb, い-adjective, or な-adjective.');
}