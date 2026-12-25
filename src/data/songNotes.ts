import type { Lang, ThemeMode } from '../types';

export interface SongNoteItem {
  id: string;
  trackNo: string;
  title: string;
  album: ThemeMode;
  albumTitle: string;
  catalogNo: string;
  coverSrc: string;
  mood: Record<Lang, string>;
  note: Record<Lang, string>;
}

/**
 * 精选无声曲目灵感签数据（12 首官方专辑收录曲）
 * 如需增删推荐曲目或调整文案，直接编辑此数组即可。
 */
export const SONG_NOTES: SongNoteItem[] = [
  {
    id: 'fluctus-flowery',
    trackNo: 'TR.10',
    title: 'Flowery',
    album: 'fluctus',
    albumTitle: 'Fluctus',
    catalogNo: 'TECI-1839',
    coverSrc: '/images/fluctus.jpg',
    mood: { ja: '晴れわたる余韻', zh: '晴朗绽放' },
    note: {
      ja: '物語の終わりにそっと風を吹き込むように、前へ進む足取りを明るく照らしてくれる一曲。',
      zh: '如同为整张专辑推开一扇面向晴空的窗，把温柔又笃定的风吹向接下来的每一天。',
    },
  },
  {
    id: 'valigia-page',
    trackNo: 'TR.10',
    title: 'Page',
    album: 'valigia',
    albumTitle: 'la valigia',
    catalogNo: 'TECI-1797',
    coverSrc: '/images/la-valigia.jpg',
    mood: { ja: '栞をはさむ朝', zh: '清透启程' },
    note: {
      ja: '新しいノートの1ページ目を開くような透明感。静かな朝にそっと心を整えたいときに。',
      zh: '像翻开全新笔记本的第一页那样澄澈，适合在安静的清晨轻轻阅读与出发。',
    },
  },
  {
    id: 'valigia-ayame',
    trackNo: 'TR.02',
    title: 'あやめ色の夏に',
    album: 'valigia',
    albumTitle: 'la valigia',
    catalogNo: 'TECI-1797',
    coverSrc: '/images/la-valigia.jpg',
    mood: { ja: '薄紫の夕凪', zh: '鸢尾色的夏' },
    note: {
      ja: '記憶の奥にしまった夏の匂いと淡い紫色が、歌のひと言ごとに静かにほどけていく。',
      zh: '把收藏在记忆角落里的夏日晚风与淡紫色光影，伴随着每一句呼吸缓缓展开。',
    },
  },
  {
    id: 'fluctus-kaerouyo',
    trackNo: 'TR.09',
    title: '帰ろうよ',
    album: 'fluctus',
    albumTitle: 'Fluctus',
    catalogNo: 'TECI-1839',
    coverSrc: '/images/fluctus.jpg',
    mood: { ja: '帰り道の灯り', zh: '归途暖意' },
    note: {
      ja: '少し疲れた夕暮れに寄り添い、「大丈夫、ゆっくり帰ろう」と包み込んでくれる温もり。',
      zh: '在略显疲惫的傍晚轻轻陪在你身旁，像一盏早早为你亮起的回家路灯。',
    },
  },
  {
    id: 'valigia-toumei',
    trackNo: 'TR.09',
    title: '透明人間',
    album: 'valigia',
    albumTitle: 'la valigia',
    catalogNo: 'TECI-1797',
    coverSrc: '/images/la-valigia.jpg',
    mood: { ja: '夜風の独り言', zh: '夜风轻盈' },
    note: {
      ja: '言葉になりにくい繊細な揺らぎを、澄んだ声でそっとすくい上げてくれる大切な楽曲。',
      zh: '用极轻盈而坦诚的声线，接住那些难以言说、却又格外真实的细腻情绪。',
    },
  },
  {
    id: 'fluctus-penguin',
    trackNo: 'TR.05',
    title: '空飛ぶペンギン',
    album: 'fluctus',
    albumTitle: 'Fluctus',
    catalogNo: 'TECI-1839',
    coverSrc: '/images/fluctus.jpg',
    mood: { ja: '自由な想像力', zh: '自由翱翔' },
    note: {
      ja: 'ありふれた景色を少しだけ違う角度から眺めてみたくなる、軽やかで遊び心のある一曲。',
      zh: '带点可爱又倔强的想象力，让人忍不住想换个角度重新仰望头顶这片天空。',
    },
  },
  {
    id: 'valigia-sunday',
    trackNo: 'TR.01',
    title: 'Sunday',
    album: 'valigia',
    albumTitle: 'la valigia',
    catalogNo: 'TECI-1797',
    coverSrc: '/images/la-valigia.jpg',
    mood: { ja: '穏やかな休日', zh: '慵懒晨光' },
    note: {
      ja: '少し遅く起きた日曜日の窓辺。旅鞄を開ける前のわくわくした空気がそのまま響いている。',
      zh: '像周日自然醒时洒进窗棂的阳光，装满启程之前那种轻松又期待的空气感。',
    },
  },
  {
    id: 'fluctus-musubime',
    trackNo: 'TR.04',
    title: '結び目I Wish',
    album: 'fluctus',
    albumTitle: 'Fluctus',
    catalogNo: 'TECI-1839',
    coverSrc: '/images/fluctus.jpg',
    mood: { ja: '願いの結び目', zh: '羁绊祈愿' },
    note: {
      ja: '離れていても同じ空を見上げていればつながっている——そんな優しい約束を感じる歌。',
      zh: '哪怕隔着不同的城市与时区，只要仰望同一片晴空，心意便能悄悄打成一个结。',
    },
  },
  {
    id: 'valigia-sweetly',
    trackNo: 'TR.07',
    title: 'Sweetly Lullaby',
    album: 'valigia',
    albumTitle: 'la valigia',
    catalogNo: 'TECI-1797',
    coverSrc: '/images/la-valigia.jpg',
    mood: { ja: '静かな夜に', zh: '晚安安抚' },
    note: {
      ja: '今日一日の思考をそっと手放せる、柔らかい布に包まれるような穏やかな子守唄。',
      zh: '像把白天的思绪轻轻折叠放好，在温和的字里行间慢慢安静下来。',
    },
  },
  {
    id: 'fluctus-itsuka',
    trackNo: 'TR.07',
    title: 'イツカ',
    album: 'fluctus',
    albumTitle: 'Fluctus',
    catalogNo: 'TECI-1839',
    coverSrc: '/images/fluctus.jpg',
    mood: { ja: '未来への手紙', zh: '释怀微光' },
    note: {
      ja: '過ぎ去った時間もこれからの日々も、まるごと肯定しながら歩いていく静かな強さ。',
      zh: '既有对过往时光的温柔回望，也有向着「某一天」继续走去的清澈笃定。',
    },
  },
  {
    id: 'valigia-step',
    trackNo: 'TR.08',
    title: 'STEP&CLAP',
    album: 'valigia',
    albumTitle: 'la valigia',
    catalogNo: 'TECI-1797',
    coverSrc: '/images/la-valigia.jpg',
    mood: { ja: '弾むリズム', zh: '轻快跃动' },
    note: {
      ja: '思わず足取りが軽くなる、会場の一体感をそのまま閉じ込めたような鮮やかなナンバー。',
      zh: '让人不由自主轻快起拍子的旋律，像是把 Live 现场的明朗笑声装进了口袋。',
    },
  },
  {
    id: 'fluctus-train',
    trackNo: 'TR.06',
    title: '終点のない列車',
    album: 'fluctus',
    albumTitle: 'Fluctus',
    catalogNo: 'TECI-1839',
    coverSrc: '/images/fluctus.jpg',
    mood: { ja: '車窓の風景', zh: '旅途思念' },
    note: {
      ja: '移ろう景色を眺めながら、まだ見ぬ次の駅へと想いを馳せる静かなロードソング。',
      zh: '靠在窗边看光影缓缓掠过，提醒我们最好的风景永远在下一站等待相遇。',
    },
  },
];

/**
 * Deterministic JST calendar-day index so every visitor sees the same Song of the Day initially.
 */
export function getDailySongIndex(): number {
  const nowJst = new Date(Date.now() + 9 * 3600 * 1000);
  const key = `${nowJst.getUTCFullYear()}-${nowJst.getUTCMonth() + 1}-${nowJst.getUTCDate()}`;
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % SONG_NOTES.length;
}
