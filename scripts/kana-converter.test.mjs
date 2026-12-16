import assert from 'node:assert/strict';
import test from 'node:test';
import { convertKana } from '../src/components/tools/kana-converter.js';

test('converts hiragana while preserving kanji and punctuation', () => {
  assert.equal(
    convertKana('きょうはいい天気です。カタカナもあります。', 'katakana'),
    'キョウハイイ天気デス。カタカナモアリマス。',
  );
});

test('converts katakana, including small kana, and leaves long-vowel marks in place', () => {
  assert.equal(convertKana('テスト、ヴォイスー。', 'hiragana'), 'てすと、ゔぉいすー。');
});

test('converts kana iteration marks and preserves other characters', () => {
  assert.equal(convertKana('こゝろ コヾ', 'katakana'), 'コヽロ コヾ');
  assert.equal(convertKana('コヽロ コヾ', 'hiragana'), 'こゝろ こゞ');
});

test('romanizes hiragana and katakana with Hepburn forms and macrons', () => {
  assert.equal(
    convertKana('きょうはいい天気です。カタカナもあります。', 'romaji'),
    'kyōhaī天気desu。katakanamoarimasu。',
  );
  assert.equal(convertKana('まっちゃしんようコーヒー', 'romaji'), "matchashin'yōkōhī");
  assert.equal(convertKana('きゃふぁヴァ', 'romaji'), 'kyafava');
});

test('romanizes voiced iteration marks and preserves kanji and other characters', () => {
  assert.equal(convertKana('すゞきの猫 カタカナ', 'romaji'), 'suzukino猫 katakana');
});

test('leaves half-width katakana, romaji, numbers, and empty text unchanged', () => {
  assert.equal(convertKana('ｶﾀｶﾅ kana 123', 'hiragana'), 'ｶﾀｶﾅ kana 123');
  assert.equal(convertKana('', 'katakana'), '');
});

test('rejects unsupported conversion targets', () => {
  assert.throws(() => convertKana('かな', 'pinyin'), RangeError);
});