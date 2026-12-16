import assert from 'node:assert/strict';
import test from 'node:test';
import { getJapaneseQuickConjugations } from '../src/components/tools/japanese-conjugator.js';

const forms = (word, options) => getJapaneseQuickConjugations(word, options).groups;
const texts = (group) => group.rows.map(row => row.text);

// Goldens were captured from both native JapaneseConjugator.swift copies.
test('matches common TokeiTango godan and ichidan verb forms', () => {
  const godan = forms('書く', { reading: 'かく' });
  assert.deepEqual(texts(godan[0]), ['書いた', '書いて', '書かない', '書かなかった']);
  assert.deepEqual(texts(godan[1]), ['書きます', '書きました', '書きません', '書きませんでした']);

  const ichidan = forms('食べる', { reading: 'たべる' });
  assert.deepEqual(texts(ichidan[0]), ['食べた', '食べて', '食べない', '食べなかった']);
  assert.deepEqual(texts(ichidan[1]), ['食べます', '食べました', '食べません', '食べませんでした']);
});

test('matches the app’s 行く, する, and くる verb handling', () => {
  const iku = forms('行く', { reading: 'いく' });
  assert.deepEqual(texts(iku[0]), ['行った', '行って', '行かない', '行かなかった']);

  const suru = forms('勉強する', { reading: 'べんきょうする' });
  assert.deepEqual(texts(suru[0]), ['勉強した', '勉強して', '勉強しない', '勉強しなかった']);
  assert.deepEqual(texts(suru[1]), ['勉強します', '勉強しました', '勉強しません', '勉強しませんでした']);

  const kuru = forms('来る', { reading: 'くる' });
  assert.deepEqual(texts(kuru[0]), ['来た', '来て', '来ない', '来なかった']);
  assert.deepEqual(texts(kuru[1]), ['来ます', '来ました', '来ません', '来ませんでした']);
});

test('matches i-adjective and na-adjective patterns, including corrected polite い', () => {
  const iAdjective = forms('高い', { reading: 'たかい', partOfSpeech: 'i-adjective' });
  assert.deepEqual(texts(iAdjective[0]), ['高かった', '高くて', '高くない', '高くなかった', '高ければ']);
  assert.deepEqual(texts(iAdjective[1]), ['高いです', '高かったです', '高くないです', '高くなかったです']);

  const ii = forms('いい', { partOfSpeech: 'i-adjective' });
  assert.deepEqual(texts(ii[0]), ['よかった', 'よくて', 'よくない', 'よくなかった', 'よければ']);
  assert.equal(ii[1].rows[0].text, 'いいです');

  const naAdjective = forms('静か', { reading: 'しずか', partOfSpeech: 'na-adjective' });
  assert.deepEqual(texts(naAdjective[0]), ['静かだった', '静かで', '静かじゃない', '静かじゃなかった', '静かなら']);
  assert.deepEqual(texts(naAdjective[1]), ['静かです', '静かでした', '静かじゃないです', '静かじゃなかったです']);
});

test('matches TokeiTango’s tag-based る-verb exceptions and supports manual classes', () => {
  const kiru = getJapaneseQuickConjugations('切る', { reading: 'きる' });
  const kiruRows = kiru.groups[0].rows;
  assert.equal(kiru.wordClass, 'Godan (五段)');
  assert.equal(kiruRows.find(row => row.title === 'Plain negative').text, '切らない');

  const kiruIchidan = getJapaneseQuickConjugations('着る', { reading: 'きる' });
  assert.equal(kiruIchidan.wordClass, 'Ichidan (一段)');
  assert.equal(kiruIchidan.groups[0].rows.find(row => row.title === 'Plain negative').text, '着ない');

  const verbalNoun = getJapaneseQuickConjugations('勉強', {
    reading: 'べんきょう',
    verbClass: 'suru',
  });
  assert.equal(verbalNoun.groups[0].rows[0].text, '勉強した');
});

test('uses the corrected irregular negative for ある in common forms', () => {
  const aru = getJapaneseQuickConjugations('ある');
  assert.deepEqual(texts(aru.groups[0]), ['あった', 'あって', 'ない', 'なかった']);
  assert.deepEqual(texts(aru.groups[1]), ['あります', 'ありました', 'ありません', 'ありませんでした']);
});

test('normalizes valid input and rejects unsupported forms or missing readings', () => {
  assert.deepEqual(
    texts(forms(' 食べる ', { reading: 'たべる' })[0]),
    ['食べた', '食べて', '食べない', '食べなかった'],
  );

  for (const [word, options] of [
    ['taberu', {}],
    ['食べる', {}],
    ['食べる', { reading: 'タベル' }],
    ['高', { reading: 'たか', partOfSpeech: 'i-adjective' }],
    ['静かだ', { reading: 'しずかだ', partOfSpeech: 'na-adjective' }],
    ['食べる', { reading: 'たべる', verbClass: 'unlisted' }],
    ['食べる', { reading: 'たべる', partOfSpeech: 'noun' }],
  ]) {
    assert.throws(() => getJapaneseQuickConjugations(word, options), RangeError, word);
  }
});