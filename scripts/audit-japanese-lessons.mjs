import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'src/content/notes');
const files = (await readdir(directory)).filter(name => name.endsWith('.mdx'));
const errors = [];
const lessons = [];
const stringLiteral = '"(?:\\\\.|[^"\\\\])*"';
const wordPattern = new RegExp(`\\{\\s*furigana:\\s*(${stringLiteral}),\\s*romaji:\\s*(${stringLiteral}),\\s*english:\\s*(${stringLiteral})\\s*,?\\s*\\}`, 'gu');
const fail = (slug, message) => errors.push(`${slug}: ${message}`);

for (const filename of files) {
  const source = await readFile(path.join(directory, filename), 'utf8');
  const metadata = source.split('---')[1] ?? '';
  const category = metadata.match(/^category:\s*\[(.*)\]/m)?.[1] ?? '';
  if (!category.includes('"JAPANESE"') || !category.includes('"LEARN"')) continue;
  const slug = filename.slice(0, -4);
  const words = [...source.matchAll(wordPattern)].map(match => ({
    furigana: JSON.parse(match[1]), romaji: JSON.parse(match[2]), english: JSON.parse(match[3]),
  }));
  const unique = new Set(words.map(word => word.furigana.normalize('NFC').trim()));
  if (unique.size < 20) fail(slug, `needs at least 20 distinct vocabulary entries; found ${unique.size}`);
  if (unique.size !== words.length) fail(slug, 'duplicate vocabulary entries');
  if (words.length !== (source.match(/\bfurigana\s*:/g) ?? []).length) fail(slug, 'unrecognised vocabulary entry format');
  for (const word of words) {
    if (![word.furigana, word.romaji, word.english].every(value => value.trim())) fail(slug, 'empty vocabulary field');
    if (!/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/u.test(word.furigana)) fail(slug, `missing Japanese script: ${word.furigana}`);
    if (/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/u.test(word.romaji)) fail(slug, `unromanized reading: ${word.furigana}`);
  }
  for (const component of ['JapaneseLessonHead', 'JSentenceBlock', 'JVocabTable', 'Hint']) {
    if (!source.includes(`import ${component} from`)) fail(slug, `missing ${component} import`);
  }
  if ((source.match(/<JapaneseLessonHead\b/g) ?? []).length !== 1) fail(slug, 'needs one shared lesson head');
  if (!source.includes('### Vocabulary')) fail(slug, 'missing Vocabulary heading');
  const examples = [...source.matchAll(/<JSentenceBlock\b([\s\S]*?)\/>/g)];
  if (examples.length < 3) fail(slug, `needs several sentence examples; found ${examples.length}`);
  for (const [index, example] of examples.entries()) {
    const props = Object.fromEntries([...example[1].matchAll(/(\w+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    for (const key of ['furigana', 'romaji', 'english']) {
      if (!props[key]?.trim()) fail(slug, `example ${index + 1}: missing ${key}`);
    }
  }
  const links = [...source.matchAll(/(?:\]\(|href=")\/notes\/([^"\s)#?]+)[^)]*/g)].map(match => match[1].replace(/\/$/, ''));
  for (const target of links) if (!files.includes(`${target}.mdx`)) fail(slug, `broken lesson link: ${target}`);
  const order = Number(metadata.match(/^order:\s*([\d.]+)/m)?.[1]);
  const level = metadata.match(/^level:\s*"([^"]+)"/m)?.[1];
  if (!Number.isInteger(order) || order < 1) fail(slug, 'order must be a positive integer');
  if (!['N5', 'N4', 'N3', 'N2', 'N1'].includes(level)) fail(slug, 'missing recognised Japanese navigation level');
  lessons.push({ slug, level, order, vocabulary: words.length, examples: examples.length });
}
for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
  const levelLessons = lessons.filter(lesson => lesson.level === level);
  if (levelLessons.length === 0) continue;
  const orders = levelLessons.map(lesson => lesson.order).sort((a, b) => a - b);
  const uniqueOrders = new Set(orders);
  if (uniqueOrders.size !== orders.length) fail(level, 'duplicate order values');
  const expected = Array.from({ length: orders.length }, (_, i) => i + 1);
  if (JSON.stringify(orders) !== JSON.stringify(expected)) fail(level, 'course orders must be unique and consecutive starting from 1');
}
if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`FAIL: ${errors.length} issue(s) across ${lessons.length} Japanese lessons.`);
  process.exitCode = 1;
} else {
  console.log(`PASS: ${lessons.length} Japanese lessons; vocabulary range ${Math.min(...lessons.map(l => l.vocabulary))}–${Math.max(...lessons.map(l => l.vocabulary))}; ${lessons.reduce((n, l) => n + l.vocabulary, 0)} entries in total.`);
  console.log('PASS: example fields, components, internal lesson links, and consecutive course order.');
}
