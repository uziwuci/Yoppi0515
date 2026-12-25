import type { Lang, ThemeMode } from '../types';

export interface AlbumTrack {
  no: string;
  title: string;
  highlight?: boolean;
}

export interface AlbumData {
  id: ThemeMode;
  editionLabel: Record<Lang, string>;
  title: string;
  year: string;
  releaseDate: string;
  catalogNo: string;
  label: string;
  coverSrc: string;
  accentHex: string;
  frameHex: string;
  conceptTitle: Record<Lang, string>;
  conceptBody: Record<Lang, string>;
  tracks: AlbumTrack[];
}

/**
 * 专辑展柜独立数据文件 / Discography editable data module
 * 后续如需增改专辑文案、发行日期或代表曲目，直接修改本数组即可。
 */
export const ALBUMS: AlbumData[] = [
  {
    id: 'valigia',
    editionLabel: {
      ja: '1st Album · 2023',
      zh: '1st Album · 2023',
    },
    title: 'la valigia',
    year: '2023',
    releaseDate: '2023.03.08',
    catalogNo: 'TECI-1797',
    label: 'Imperial Records',
    coverSrc: '/images/la-valigia.jpg',
    accentHex: '#3D6E8F',
    frameHex: '#D6CCE8',
    conceptTitle: {
      ja: '旅と記憶を詰め込んだトランク',
      zh: '装满旅途与记忆的旅行箱',
    },
    conceptBody: {
      ja: 'タイトルはイタリア語で「旅行鞄」。ポラロイドの花束やラベンダー色のテープ、搭乗券のように、これまで出会った景色と歌声をひと綴りに収めた1stアルバム。',
      zh: '标题在意大利语中意为「旅行箱」。像拍立得花束、淡紫纸胶带与登机牌一样，将一路收集的风景、情绪与歌声细心折入箱中的首张专辑。',
    },
    tracks: [
      { no: '01', title: 'Sunday' },
      { no: '02', title: 'あやめ色の夏に', highlight: true },
      { no: '03', title: 'moshi moshi' },
      { no: '04', title: 'Mandala' },
      { no: '05', title: 'My Tale' },
      { no: '06', title: 'ツギハギ' },
      { no: '07', title: 'Sweetly Lullaby' },
      { no: '08', title: 'STEP&CLAP' },
      { no: '09', title: '透明人間', highlight: true },
      { no: '10', title: 'Page', highlight: true },
    ],
  },
  {
    id: 'fluctus',
    editionLabel: {
      ja: '2nd Album · 2025',
      zh: '2nd Album · 2025',
    },
    title: 'Fluctus',
    year: '2025',
    releaseDate: '2025.04.30',
    catalogNo: 'TECI-1839',
    label: 'Imperial Records',
    coverSrc: '/images/fluctus.jpg',
    accentHex: '#147FA8',
    frameHex: '#F6D5D8',
    conceptTitle: {
      ja: '澄み渡る空と風、揺らめく波紋',
      zh: '晴空微风与流动的波纹',
    },
    conceptBody: {
      ja: 'ラテン語で「波・うねり」を意味する2ndアルバム。抜けるような青空の下を駆ける風とみずいろのリボンのように、軽やかに広がり続ける表現の現在地。',
      zh: '源自拉丁语「波纹与起伏」的第二张专辑。如同晴空下迎风扬起的水蓝丝带与白色老爷车，记录下轻盈而笃定、不断向外荡开的音乐风景。',
    },
    tracks: [
      { no: '01', title: 'Grown Up' },
      { no: '02', title: 'ルーガルー' },
      { no: '03', title: 'メイド・バイ・ユー' },
      { no: '04', title: '結び目I Wish' },
      { no: '05', title: '空飛ぶペンギン' },
      { no: '06', title: '終点のない列車' },
      { no: '07', title: 'イツカ' },
      { no: '08', title: 'オクビョウヒーロー' },
      { no: '09', title: '帰ろうよ' },
      { no: '10', title: 'Flowery', highlight: true },
    ],
  },
];
