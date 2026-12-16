import {
  ambiguousPinyinBaseKeys,
  ambiguousPinyinToneKeys,
  pinyinJyutpingPairs,
  untonedUniquePinyinKeys,
} from '../../data/tools/pinyin-jyutping-pairs.js';

const toneMarks = new Map([
  ['\u0304', 1],
  ['\u0301', 2],
  ['\u030c', 3],
  ['\u0300', 4],
]);

export function getJyutpingSyllables(value) {
  if (typeof value !== 'string' || !value.trim()) return [];

  return value.trim().split(/\s+/u).map((syllable) => {
    const match = syllable.match(/^(.+?)([1-6])$/u);
    return match
      ? { base: match[1], tone: match[2] }
      : { base: syllable, tone: null };
  });
}

function parseSyllable(value) {
  const numericTone = value.match(/([0-5])$/u);
  const token = (numericTone ? value.slice(0, -1) : value).replace(/u:/giu, 'ü');
  let base = '';
  let markedTone;

  for (const character of token.toLowerCase().normalize('NFD')) {
    const tone = toneMarks.get(character);
    if (tone) {
      if (markedTone && markedTone !== tone) return null;
      markedTone = tone;
    } else if (character === '\u0308') {
      if (!base.endsWith('u')) return null;
      base = `${base.slice(0, -1)}v`;
    } else if (/\p{M}/u.test(character)) {
      return null;
    } else if (/^[a-z]$/u.test(character)) {
      base += character;
    } else {
      return null;
    }
  }

  if (!base || (numericTone && markedTone && Number(numericTone[1]) !== markedTone)) return null;
  const numberTone = numericTone ? Number(numericTone[1]) : undefined;
  const tone = numberTone ?? markedTone ?? 5;
  return {
    base,
    tone: tone === 0 ? 5 : tone,
    hasTone: numberTone !== undefined || markedTone !== undefined,
  };
}

function parsePinyin(value) {
  const syllables = value.trim().split(/\s+/u).map(parseSyllable);
  if (!syllables.length || syllables.some((syllable) => !syllable)) return null;

  return {
    toneKey: syllables.map(({ base, tone }) => `${base}${tone}`).join(' '),
    baseKey: syllables.map(({ base }) => base).join(''),
    hasTone: syllables.some(({ hasTone }) => hasTone),
  };
}

function aliasKey(value) {
  return value.normalize('NFD').trim().toLowerCase().replace(/\s+/gu, ' ');
}

function indexPairs() {
  const byTone = new Map();
  const byBase = new Map();
  const aliases = new Map();

  for (const pair of pinyinJyutpingPairs) {
    const normalized = parsePinyin(pair.pinyin);
    if (!normalized) continue;

    for (const [index, key] of [[byTone, normalized.toneKey], [byBase, normalized.baseKey]]) {
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(pair);
    }

    for (const alias of pair.aliases ?? []) {
      aliases.set(aliasKey(alias), normalized.toneKey);
    }
  }

  return { byTone, byBase, aliases };
}

const pairIndex = indexPairs();

function noMatch() {
  return {
    status: 'no-match',
    message: 'No verified pair for that Pinyin in this small supported set.',
  };
}

function ambiguous() {
  return {
    status: 'ambiguous',
    message: 'That Pinyin can match more than one Cantonese reading. Add tones or try a more specific supported phrase.',
  };
}

function matchPairs(pairs) {
  if (!pairs?.length) return noMatch();
  const readings = new Set(pairs.map((pair) => pair.jyutping));
  if (readings.size !== 1) return ambiguous();
  return { status: 'converted', ...pairs[0] };
}

export function convertPinyinToJyutping(input) {
  const pinyin = typeof input === 'string' ? input.trim() : '';
  if (!pinyin) {
    return { status: 'invalid', message: 'Enter a Pinyin word or short phrase.' };
  }

  const alias = pairIndex.aliases.get(aliasKey(pinyin));
  if (alias) return matchPairs(pairIndex.byTone.get(alias));

  const normalized = parsePinyin(pinyin);
  if (!normalized) {
    return { status: 'invalid', message: 'Use Pinyin syllables with tone marks or tone numbers, separated by spaces.' };
  }
  if (ambiguousPinyinToneKeys.has(normalized.toneKey)) return ambiguous();

  if (normalized.hasTone) return matchPairs(pairIndex.byTone.get(normalized.toneKey));
  if (ambiguousPinyinBaseKeys.has(normalized.baseKey)) return ambiguous();

  const pairs = pairIndex.byBase.get(normalized.baseKey);
  if (pairs && !untonedUniquePinyinKeys.has(normalized.baseKey)) return ambiguous();
  return matchPairs(pairs);
}