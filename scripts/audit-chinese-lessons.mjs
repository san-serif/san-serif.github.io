import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'src/content/notes');
const files = (await readdir(directory)).filter(name => name.endsWith('.mdx'));
const errors = [];
const lessons = [];
const stringLiteral = '"(?:\\\\.|[^"\\\\])*"';
const wordPatternWithJyutping = new RegExp(`\\{\\s*simplified:\\s*(${stringLiteral}),\\s*traditional:\\s*(${stringLiteral}),\\s*pinyin:\\s*(${stringLiteral}),\\s*jyutping:\\s*(${stringLiteral}),\\s*english:\\s*(${stringLiteral})\\s*,?\\s*\\}`, 'gu');
const wordPatternNoJyutping = new RegExp(`\\{\\s*simplified:\\s*(${stringLiteral}),\\s*traditional:\\s*(${stringLiteral}),\\s*pinyin:\\s*(${stringLiteral}),\\s*english:\\s*(${stringLiteral})\\s*,?\\s*\\}`, 'gu');
const fail = (slug, message) => errors.push(`${slug}: ${message}`);

for (const filename of files) {
  const source = await readFile(path.join(directory, filename), 'utf8');
  const metadata = source.split('---')[1] ?? '';
  const category = metadata.match(/^category:\s*\[(.*)\]/m)?.[1] ?? '';
  if (!category.includes('"CHINESE"') || !category.includes('"LEARN"')) continue;
  const slug = filename.slice(0, -4);
  const hasJyutping = source.includes('hasJyutping={false}');
  const pattern = hasJyutping ? wordPatternNoJyutping : wordPatternWithJyutping;
  const words = [...source.matchAll(pattern)].map(match => {
    if (hasJyutping) {
      return { simplified: JSON.parse(match[1]), traditional: JSON.parse(match[2]), pinyin: JSON.parse(match[3]), english: JSON.parse(match[4]) };
    } else {
      return { simplified: JSON.parse(match[1]), traditional: JSON.parse(match[2]), pinyin: JSON.parse(match[3]), jyutping: JSON.parse(match[4]), english: JSON.parse(match[5]) };
    }
  });
  const unique = new Set(words.map(word => word.simplified.normalize('NFC').trim()));
  if (unique.size < 20) fail(slug, `needs at least 20 distinct vocabulary entries; found ${unique.size}`);
  if (unique.size !== words.length) fail(slug, 'duplicate vocabulary entries');
  if (words.length !== (source.match(/\bsimplified\s*:/g) ?? []).length) fail(slug, 'unrecognised vocabulary entry format');
  for (const word of words) {
    if (![word.simplified, word.traditional, word.pinyin, word.english].every(value => value.trim())) fail(slug, 'empty vocabulary field');
    if (!/[\u3007\u3005\u4E00-\u9FFF]/u.test(word.simplified)) fail(slug, `missing Chinese script: ${word.simplified}`);
    if (/[\u4E00-\u9FFF]/u.test(word.pinyin)) fail(slug, `unpinyinized reading: ${word.simplified}`);
  }
  for (const component of ['ChineseLessonHead', 'CSentenceBlock', 'CVocabTable', 'Hint']) {
    if (!source.includes(`import ${component} from`)) fail(slug, `missing ${component} import`);
  }
  if ((source.match(/<ChineseLessonHead\b/g) ?? []).length !== 1) fail(slug, 'needs one shared lesson head');
  if (!source.includes('### Vocabulary')) fail(slug, 'missing Vocabulary heading');
  const examples = [...source.matchAll(/<CSentenceBlock\b([\s\S]*?)\/>/g)];
  if (examples.length < 3) fail(slug, `needs several sentence examples; found ${examples.length}`);
  for (const [index, example] of examples.entries()) {
    const props = Object.fromEntries([...example[1].matchAll(/(\w+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    for (const key of ['simplified', 'traditional', 'pinyin', 'english']) {
      if (!props[key]?.trim()) fail(slug, `example ${index + 1}: missing ${key}`);
    }
  }
  const links = [...source.matchAll(/(?:\]\(|href=")\/notes\/([^"\s)#?]+)[^)]*/g)].map(match => match[1].replace(/\/$/, ''));
  for (const target of links) if (!files.includes(`${target}.mdx`)) fail(slug, `broken lesson link: ${target}`);
  const order = Number(metadata.match(/^order:\s*([\d.]+)/m)?.[1]);
  const level = metadata.match(/^level:\s*"([^"]+)"/m)?.[1];
  if (!Number.isInteger(order) || order < 1) fail(slug, 'order must be a positive integer');
  if (!['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'HSK 7–9'].includes(level)) fail(slug, 'missing recognised Chinese navigation level');
  lessons.push({ slug, level, order, vocabulary: words.length, examples: examples.length });
}
for (const level of ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6']) {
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
  console.error(`FAIL: ${errors.length} issue(s) across ${lessons.length} Chinese lessons.`);
  process.exitCode = 1;
} else {
  console.log(`PASS: ${lessons.length} Chinese lessons; vocabulary range ${Math.min(...lessons.map(l => l.vocabulary))}–${Math.max(...lessons.map(l => l.vocabulary))}; ${lessons.reduce((n, l) => n + l.vocabulary, 0)} entries in total.`);
  console.log('PASS: example fields, components, internal lesson links, and consecutive course order.');
}
