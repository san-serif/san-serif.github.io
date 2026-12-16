import assert from 'node:assert/strict';
import test from 'node:test';
import { convertPinyinToJyutping, getJyutpingSyllables } from '../src/components/tools/pinyin-to-jyutping.js';
import { pinyinJyutpingPairs } from '../src/data/tools/pinyin-jyutping-pairs.js';

test('converts source-verified Pinyin with tone marks and tone numbers', () => {
  for (const pinyin of ['nǐ hǎo', 'ni3 hao3', 'ni hao']) {
    const result = convertPinyinToJyutping(pinyin);
    assert.equal(result.status, 'converted');
    assert.equal(result.jyutping, 'nei5 hou2');
  }

  assert.equal(convertPinyinToJyutping('xiè xie').jyutping, 'ze6 ze6');
  assert.equal(convertPinyinToJyutping('xie4 xie5').jyutping, 'ze6 ze6');
});

test('splits Jyutping tone numbers for raised-tone display', () => {
  assert.deepEqual(getJyutpingSyllables('nei5 hou2'), [
    { base: 'nei', tone: '5' },
    { base: 'hou', tone: '2' },
  ]);
  assert.deepEqual(getJyutpingSyllables('nei hou'), [
    { base: 'nei', tone: null },
    { base: 'hou', tone: null },
  ]);
});

test('accepts explicit aliases used in the curated Chinese lesson', () => {
  assert.equal(convertPinyinToJyutping('xièxie').jyutping, 'ze6 ze6');
  assert.equal(convertPinyinToJyutping('zǎoshang hǎo').jyutping, 'zou2 soeng6 hou2');
  assert.equal(convertPinyinToJyutping('bú kèqi').jyutping, 'bat1 haak3 hei3');
});

test('reports ambiguous Pinyin rather than choosing an unverified reading', () => {
  for (const pinyin of ['bei jing', 'xie xie', 'zài jiàn', 'shi4', 'shi']) {
    assert.equal(convertPinyinToJyutping(pinyin).status, 'ambiguous', pinyin);
  }
  assert.equal(convertPinyinToJyutping('běi jīng').jyutping, 'bak1 ging1');
});

test('reports unknown and malformed input clearly', () => {
  assert.equal(convertPinyinToJyutping('wǒ hǎo').status, 'no-match');
  assert.equal(convertPinyinToJyutping('你好').status, 'invalid');
  assert.equal(convertPinyinToJyutping('').status, 'invalid');
});

test('keeps the explicit paired dataset small and free of duplicate source records', () => {
  assert.equal(pinyinJyutpingPairs.length, 23);
  assert.equal(new Set(pinyinJyutpingPairs.map(pair => pair.sourceId)).size, 23);
});