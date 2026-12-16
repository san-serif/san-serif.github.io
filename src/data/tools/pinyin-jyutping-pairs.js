// This small data selection combines CC-CEDICT Pinyin with direct CC-Canto readings.
// Source credits and share-alike terms are documented on the tool page and in docs/pinyin-to-jyutping-data.md.
export const pinyinJyutpingPairs = [
  { sourceId: 2388, simplified: '不客气', traditional: '不客氣', pinyin: 'bù kè qi', jyutping: 'bat1 haak3 hei3', aliases: ['bù kèqi', 'bú kèqi'] },
  { sourceId: 3273, simplified: '中国', traditional: '中國', pinyin: 'Zhōng guó', jyutping: 'zung1 gwok3' },
  { sourceId: 6067, simplified: '今天', traditional: '今天', pinyin: 'jīn tiān', jyutping: 'gam1 tin1' },
  { sourceId: 7473, simplified: '你好', traditional: '你好', pinyin: 'nǐ hǎo', jyutping: 'nei5 hou2' },
  { sourceId: 16126, simplified: '北京', traditional: '北京', pinyin: 'Běi jīng', jyutping: 'bak1 ging1' },
  { sourceId: 21245, simplified: '咖啡', traditional: '咖啡', pinyin: 'kā fēi', jyutping: 'gaa3 fe1' },
  { sourceId: 22510, simplified: '喜欢', traditional: '喜歡', pinyin: 'xǐ huan', jyutping: 'hei2 fun1' },
  { sourceId: 30872, simplified: '妈妈', traditional: '媽媽', pinyin: 'mā ma', jyutping: 'maa1 maa1' },
  { sourceId: 31618, simplified: '学生', traditional: '學生', pinyin: 'xué sheng', jyutping: 'hok6 saang1' },
  { sourceId: 33988, simplified: '对不起', traditional: '對不起', pinyin: 'duì bu qǐ', jyutping: 'deoi3 bat1 hei2' },
  { sourceId: 38562, simplified: '广州', traditional: '廣州', pinyin: 'Guǎng zhōu', jyutping: 'gwong2 zau1' },
  { sourceId: 52520, simplified: '早上', traditional: '早上', pinyin: 'zǎo shang', jyutping: 'zou2 soeng6' },
  { sourceId: 52521, simplified: '早上好', traditional: '早上好', pinyin: 'zǎo shang hǎo', jyutping: 'zou2 soeng6 hou2', aliases: ['zǎoshang hǎo'] },
  { sourceId: 52753, simplified: '明天', traditional: '明天', pinyin: 'míng tiān', jyutping: 'ming4 tin1' },
  { sourceId: 53377, simplified: '晚上', traditional: '晚上', pinyin: 'wǎn shang', jyutping: 'maan5 soeng6' },
  { sourceId: 53378, simplified: '晚上好', traditional: '晚上好', pinyin: 'wǎn shàng hǎo', jyutping: 'maan5 soeng6 hou2' },
  { sourceId: 55006, simplified: '朋友', traditional: '朋友', pinyin: 'péng you', jyutping: 'pang4 jau5' },
  { sourceId: 63019, simplified: '没关系', traditional: '沒關係', pinyin: 'méi guān xi', jyutping: 'mut6 gwaan1 hai6' },
  { sourceId: 71092, simplified: '爸爸', traditional: '爸爸', pinyin: 'bà ba', jyutping: 'baa1 baa1' },
  { sourceId: 88255, simplified: '老师', traditional: '老師', pinyin: 'lǎo shī', jyutping: 'lou5 si1' },
  { sourceId: 101261, simplified: '请问', traditional: '請問', pinyin: 'qǐng wèn', jyutping: 'cing2 man6' },
  { sourceId: 101618, simplified: '谢谢', traditional: '謝謝', pinyin: 'xiè xie', jyutping: 'ze6 ze6', aliases: ['xièxie'] },
  { sourceId: 119962, simplified: '香港', traditional: '香港', pinyin: 'Xiāng gǎng', jyutping: 'hoeng1 gong2' },
];

export const untonedUniquePinyinKeys = new Set([
  'bukeqi', 'zhongguo', 'jintian', 'nihao', 'kafei', 'xihuan', 'xuesheng', 'duibuqi',
  'zaoshang', 'zaoshanghao', 'mingtian', 'wanshanghao', 'pengyou', 'meiguanxi', 'qingwen', 'xianggang',
]);

export const ambiguousPinyinToneKeys = new Set(['shi4', 'zai4 jian4']);
export const ambiguousPinyinBaseKeys = new Set(['shi', 'zaijian']);