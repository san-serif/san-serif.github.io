const regularB = new Set(['입', '잡', '씹', '업', '뽑', '좁', '접']);
const regularD = new Set(['받', '믿', '닫', '얻', '쏟']);
const regularS = new Set(['웃', '씻', '벗', '빗', '빼앗']);
const hIrregularAdjectives = new Set([
  '하얗', '빨갛', '파랗', '노랗', '까맣', '허옇', '누렇', '뻘겋', '퍼렇', '시퍼렇',
  '새까맣', '새하얗', '샛노랗', '새빨갛', '동그랗', '커다랗', '조그맣', '이렇', '저렇', '그렇', '어떻',
]);

const senseVariants = {
  걷: {
    irregular: 'to walk',
    regular: 'to carry/collect',
    replacements: [['걸', '걷']],
  },
  묻: {
    irregular: 'to ask',
    regular: 'to bury',
    replacements: [['물', '묻']],
  },
  굽: {
    irregular: 'to bake/roast',
    regular: 'to bend',
    replacements: [['구웠', '굽었'], ['구워', '굽어'], ['구운', '굽은'], ['구울', '굽을'], ['구우', '굽으']],
  },
};

function decompose(character) {
  const index = character.codePointAt(0) - 0xac00;
  return [Math.floor(index / 588), Math.floor((index % 588) / 28), index % 28];
}

function compose(cho, jung, jong) {
  return String.fromCodePoint(0xac00 + (cho * 588) + (jung * 28) + jong);
}

function withFinal(stem, jong) {
  const characters = Array.from(stem);
  const [cho, jung] = decompose(characters.at(-1));
  characters[characters.length - 1] = compose(cho, jung, jong);
  return characters.join('');
}

function isYangVowel(stem) {
  const characters = Array.from(stem);
  if (characters.length < 2) return false;
  const [, jung] = decompose(characters.at(-2));
  return jung === 0 || jung === 8;
}

function result(conjugatedWord, formName, pattern, isIrregular = false, ruleName = 'Direct Attachment') {
  return { conjugatedWord, formName, pattern, isIrregular, ruleName };
}

function applyHarmonicSocket(word, isPast, suffix, formName, pattern) {
  let stem = word.endsWith('다') ? word.slice(0, -1) : word;
  if (!stem) return null;

  if (stem.endsWith('하')) {
    const base = stem.slice(0, -1);
    return result(`${base}${isPast ? '했' : '해'}${suffix}`, formName, pattern, true, '하다 Irregular');
  }

  if (stem.endsWith('되')) {
    const base = stem.slice(0, -1);
    return result(`${base}${isPast ? '됐' : '돼'}${suffix}`, formName, pattern, true, '되다 Contraction');
  }

  const characters = Array.from(stem);
  const lastCharacter = characters.at(-1);
  let [cho, jung, jong] = decompose(lastCharacter);
  const isYang = jung === 0 || jung === 8;
  const previousVowelIsYang = isYangVowel(stem);
  let isIrregular = false;
  let ruleName = 'Vowel Harmony (모음 조화)';
  let forceNoContraction = false;

  if (hIrregularAdjectives.has(stem) && jong === 27) {
    let fusedJung;
    if (['그렇', '이렇', '저렇', '어떻'].includes(stem)) {
      fusedJung = 1;
    } else {
      fusedJung = new Map([[0, 1], [2, 3], [4, 5], [6, 7]]).get(jung) ?? 1;
    }
    const fused = compose(cho, fusedJung, isPast ? 20 : 0);
    return result(`${characters.slice(0, -1).join('')}${fused}${suffix}`, formName, pattern, true, 'ㅎ Irregular (ㅎ 불규칙)');
  }

  if (jong === 17 && !regularB.has(lastCharacter)) {
    const base = `${characters.slice(0, -1).join('')}${compose(cho, jung, 0)}`;
    const ending = base === '도' || base === '고'
      ? (isPast ? '왔' : '와')
      : (isPast ? '웠' : '워');
    return result(`${base}${ending}${suffix}`, formName, pattern, true, 'ㅂ Irregular (ㅂ 불규칙)');
  }

  if (jong === 7 && !regularD.has(lastCharacter)) {
    isIrregular = true;
    ruleName = 'ㄷ Irregular (ㄷ 불규칙)';
    jong = 8;
    stem = withFinal(stem, jong);
  }

  if (jong === 19 && !regularS.has(lastCharacter)) {
    isIrregular = true;
    ruleName = 'ㅅ Irregular (ㅅ 불규칙)';
    jong = 0;
    stem = withFinal(stem, jong);
    forceNoContraction = true;
  }

  if (stem.endsWith('르') && ['이르', '푸르'].includes(stem)) {
    return result(`${stem}${isPast ? '렀' : '러'}${suffix}`, formName, pattern, true, '러 Irregular');
  }

  if (lastCharacter === '르' && characters.length > 1) {
    const previousCharacter = characters.at(-2);
    const [previousCho, previousJung] = decompose(previousCharacter);
    const newPrevious = compose(previousCho, previousJung, 8);
    const baseStem = `${characters.slice(0, -2).join('')}${newPrevious}`;
    const appendCharacter = previousVowelIsYang
      ? (isPast ? '랐' : '라')
      : (isPast ? '렀' : '러');
    return result(`${baseStem}${appendCharacter}${suffix}`, formName, pattern, true, '르 Irregular (르 불규칙)');
  }

  if (jung === 18 && jong === 0) {
    const newJung = previousVowelIsYang ? 0 : 4;
    const newSyllable = compose(cho, newJung, isPast ? 20 : 0);
    return result(`${characters.slice(0, -1).join('')}${newSyllable}${suffix}`, formName, pattern, true, 'ㅡ Irregular (ㅡ 탈락)');
  }

  const suffixVowel = isYang ? (isPast ? '았' : '아') : (isPast ? '었' : '어');
  if (jong !== 0 || forceNoContraction) {
    return result(`${stem}${suffixVowel}${suffix}`, formName, pattern, isIrregular, ruleName);
  }

  let newJung = jung;
  let didContract = true;
  if (jung === 0 || jung === 4) newJung = jung;
  else if (jung === 8) newJung = 9;
  else if (jung === 13) newJung = 14;
  else if (jung === 20) newJung = 6;
  else if (jung !== 1 && jung !== 5) didContract = false;

  if (didContract) {
    const finalSyllable = compose(cho, newJung, isPast ? 20 : 0);
    return result(`${characters.slice(0, -1).join('')}${finalSyllable}${suffix}`, formName, pattern, false, 'Vowel Contraction (모음 축약)');
  }

  return result(`${stem}${suffixVowel}${suffix}`, formName, pattern);
}

function applyModifierSocket(word, injectJong, suffixAfterInjection, formName, pattern) {
  let stem = word.endsWith('다') ? word.slice(0, -1) : word;
  if (!stem) return null;

  const characters = Array.from(stem);
  const lastCharacter = characters.at(-1);
  const [cho, jung, originalJong] = decompose(lastCharacter);
  let jong = originalJong;
  let forceBridge = false;

  if (jong === 27 && hIrregularAdjectives.has(stem)) {
    const newSyllable = compose(cho, jung, injectJong);
    return result(`${characters.slice(0, -1).join('')}${newSyllable}${suffixAfterInjection}`, formName, pattern, true, 'ㅎ Irregular (ㅎ 불규칙)');
  }

  if (jong === 17 && !regularB.has(lastCharacter)) {
    const base = `${characters.slice(0, -1).join('')}${compose(cho, jung, 0)}`;
    const uSyllable = compose(11, 13, injectJong);
    return result(`${base}${uSyllable}${suffixAfterInjection}`, formName, pattern, true, 'ㅂ Irregular (ㅂ 불규칙)');
  }

  if (jong === 7 && !regularD.has(lastCharacter)) {
    jong = 8;
    stem = withFinal(stem, jong);
    forceBridge = true;
  }

  if (jong === 19 && !regularS.has(lastCharacter)) {
    jong = 0;
    stem = withFinal(stem, jong);
    forceBridge = true;
  }

  if (jong === 8 && !forceBridge) {
    const newSyllable = compose(cho, jung, injectJong);
    return result(`${characters.slice(0, -1).join('')}${newSyllable}${suffixAfterInjection}`, formName, pattern, true, 'ㄹ Batchim Exception');
  }

  if (jong !== 0 || forceBridge) {
    return result(`${stem}${compose(11, 18, injectJong)}${suffixAfterInjection}`, formName, pattern);
  }

  const newSyllable = compose(cho, jung, injectJong);
  return result(`${characters.slice(0, -1).join('')}${newSyllable}${suffixAfterInjection}`, formName, pattern, false, 'Bottom Consonant Injection');
}

function applyInjectorSocket(word, injectJong, suffixAfterInjection, bridge, formName, pattern) {
  const stem = word.endsWith('다') ? word.slice(0, -1) : word;
  if (!stem) return null;

  const characters = Array.from(stem);
  const lastCharacter = characters.at(-1);
  const [cho, jung, jong] = decompose(lastCharacter);

  if (jong === 8) {
    const newSyllable = compose(cho, jung, injectJong);
    return result(`${characters.slice(0, -1).join('')}${newSyllable}${suffixAfterInjection}`, formName, pattern, true, 'ㄹ Drop (ㄹ 탈락)');
  }

  if (jong === 0) {
    const newSyllable = compose(cho, jung, injectJong);
    return result(`${characters.slice(0, -1).join('')}${newSyllable}${suffixAfterInjection}`, formName, pattern, false, 'Bottom Consonant Injection');
  }

  return result(`${stem}${bridge}`, formName, pattern, false, 'Consonant Bridge Used');
}

function applyDirectSocket(word, suffix, formName, pattern) {
  const stem = word.endsWith('다') ? word.slice(0, -1) : word;
  if (!stem) return null;
  return result(`${stem}${suffix}`, formName, pattern);
}

function addSenseVariants(word, results) {
  const lemma = word.endsWith('다') ? word.slice(0, -1) : word;
  const variants = senseVariants[lemma];
  if (!variants) return results;

  return results.flatMap((form) => {
    const replacement = variants.replacements.find(([from]) => form.conjugatedWord.startsWith(from));
    if (!replacement) return [form];

    const [from, to] = replacement;
    const alternate = `${to}${Array.from(form.conjugatedWord).slice(Array.from(from).length).join('')}`;
    return [
      { ...form, senseLabel: variants.irregular },
      { ...form, conjugatedWord: alternate, isIrregular: false, ruleName: 'Lexical variant', senseLabel: variants.regular },
    ];
  });
}

export function getKoreanBasicConjugations(input, { partOfSpeech = 'verb', politeness = 'standard' } = {}) {
  const word = typeof input === 'string' ? input.normalize('NFC').trim() : '';
  const characters = Array.from(word);
  if (
    characters.length < 2 ||
    characters.at(-1) !== '다' ||
    characters.some((character) => {
      const codePoint = character.codePointAt(0);
      return codePoint < 0xac00 || codePoint > 0xd7a3;
    })
  ) {
    throw new RangeError('Enter one Korean dictionary-form verb or adjective ending in 다.');
  }
  if (partOfSpeech !== 'verb' && partOfSpeech !== 'adjective') {
    throw new RangeError('Choose verb or adjective.');
  }
  if (!['casual', 'standard', 'formal'].includes(politeness)) {
    throw new RangeError('Choose casual, standard, or formal speech.');
  }

  const isVerb = partOfSpeech === 'verb';
  let forms = [];
  const add = (form) => {
    if (form) forms.push(form);
  };

  if (politeness === 'casual') {
    add(applyHarmonicSocket(word, true, '어', 'past', '~았/었어'));
    add(applyHarmonicSocket(word, false, '', 'present', '~아/어'));
    add(applyModifierSocket(word, 8, ' 거야', 'future', '~(으)ㄹ 거야'));
    if (isVerb) add(applyModifierSocket(word, 8, '게', "promise / I'll", '~(으)ㄹ게'));
  } else if (politeness === 'standard') {
    add(applyHarmonicSocket(word, true, '어요', 'past', '~았/었어요'));
    add(applyHarmonicSocket(word, false, '요', 'present', '~아/어요'));
    add(applyModifierSocket(word, 8, ' 거예요', 'future', '~(으)ㄹ 거예요'));
    if (isVerb) add(applyModifierSocket(word, 8, '게요', "promise / I'll", '~(으)ㄹ게'));
  } else {
    add(applyHarmonicSocket(word, true, '습니다', 'past', '~았/었습니다'));
    add(applyInjectorSocket(word, 17, '니다', '습니다', 'present', '~ㅂ/습니다'));
    add(applyDirectSocket(word, '겠습니다', 'future', '~겠습니다'));
    add(applyModifierSocket(word, 8, ' 것입니다', 'future (formal prediction)', '~(으)ㄹ 것이다'));
  }

  return addSenseVariants(word, forms);
}