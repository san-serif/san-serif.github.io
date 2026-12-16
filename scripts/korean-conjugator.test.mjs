import assert from 'node:assert/strict';
import test from 'node:test';
import { getKoreanBasicConjugations } from '../src/components/tools/korean-conjugator.js';

// Goldens were captured from Sajeon's KoreanConjugator.getBasicTenses in ../Sajeon-Source.
const words = (word, options) => getKoreanBasicConjugations(word, options).map(form => form.conjugatedWord);

test('matches Sajeon basic regular forms at all three politeness levels', () => {
  assert.deepEqual(words('먹다'), ['먹었어요', '먹어요', '먹을 거예요', '먹을게요']);
  assert.deepEqual(words('가다', { politeness: 'casual' }), ['갔어', '가', '갈 거야', '갈게']);
  assert.deepEqual(words('먹다', { politeness: 'formal' }), ['먹었습니다', '먹습니다', '먹겠습니다', '먹을 것입니다']);
});

test('matches Sajeon outputs for ㅂ, ㄷ, and ㅅ irregular verbs', () => {
  assert.deepEqual(words('돕다'), ['도왔어요', '도와요', '도울 거예요', '도울게요']);
  assert.deepEqual(words('듣다'), ['들었어요', '들어요', '들을 거예요', '들을게요']);
  assert.deepEqual(words('짓다'), ['지었어요', '지어요', '지을 거예요', '지을게요']);
});

test('preserves Sajeon-listed regular exceptions to common irregular patterns', () => {
  assert.deepEqual(words('받다'), ['받았어요', '받아요', '받을 거예요', '받을게요']);
  assert.deepEqual(words('입다'), ['입었어요', '입어요', '입을 거예요', '입을게요']);
  assert.deepEqual(words('웃다'), ['웃었어요', '웃어요', '웃을 거예요', '웃을게요']);
});

test('matches Sajeon adjective forms and excludes verb-only promises', () => {
  assert.deepEqual(
    words('하얗다', { partOfSpeech: 'adjective' }),
    ['하얬어요', '하얘요', '하얄 거예요'],
  );
  assert.deepEqual(
    words('예쁘다', { partOfSpeech: 'adjective', politeness: 'formal' }),
    ['예뻤습니다', '예쁩니다', '예쁘겠습니다', '예쁠 것입니다'],
  );
});

test('exposes both Sajeon lexical variants when a headword has multiple senses', () => {
  const forms = getKoreanBasicConjugations('걷다');
  assert.deepEqual(forms.map(form => form.conjugatedWord), [
    '걸었어요', '걷었어요', '걸어요', '걷어요',
    '걸을 거예요', '걷을 거예요', '걸을게요', '걷을게요',
  ]);
  assert.equal(forms[0].senseLabel, 'to walk');
  assert.equal(forms[1].senseLabel, 'to carry/collect');
  assert.equal(forms[1].ruleName, 'Lexical variant');
});

test('normalizes and trims valid Hangul dictionary forms', () => {
  assert.deepEqual(words('  먹다  '), words('먹다'));
});

test('rejects unsupported input shapes and options', () => {
  for (const input of ['', '먹', '먹어요', 'eat다', '먹 다', 'ㅋㅋ다']) {
    assert.throws(() => getKoreanBasicConjugations(input), RangeError, input);
  }
  assert.throws(() => getKoreanBasicConjugations('먹다', { partOfSpeech: 'noun' }), RangeError);
  assert.throws(() => getKoreanBasicConjugations('먹다', { politeness: 'honorific' }), RangeError);
});