import type { Lang, WishSkin } from '../types';

export const QUICK_STAMPS: readonly string[] = [
  'お誕生日おめでとう！',
  '歌声が大好き',
  'みずいろ推し',
  'いつもありがとう',
  '素敵な一年になりますように',
];

export const SKIN_META: Record<
  WishSkin,
  {
    label: Record<Lang, string>;
    shortLabel: Record<Lang, string>;
    caption: Record<Lang, string>;
  }
> = {
  fluctus: {
    label: {
      ja: 'Fluctus 晴空フレーム',
      zh: 'Fluctus 晴空柔粉画框',
    },
    shortLabel: {
      ja: 'Fluctus',
      zh: 'Fluctus',
    },
    caption: {
      ja: '柔らかなピンクの細枠と青空の光',
      zh: '柔粉细框与极浅晴空微光',
    },
  },
  valigia: {
    label: {
      ja: 'la valigia 搭乗券メモ',
      zh: 'la valigia 登机牌手账',
    },
    shortLabel: {
      ja: 'la valigia',
      zh: 'la valigia',
    },
    caption: {
      ja: '暖白の紙質・淡紫テープ・0515消印',
      zh: '暖白纸质感、淡紫胶带与 0515 邮戳',
    },
  },
  page: {
    label: {
      ja: 'Page 栞ノート',
      zh: 'Page 手写书页便签',
    },
    shortLabel: {
      ja: 'Page',
      zh: 'Page',
    },
    caption: {
      ja: '素朴な罫線とセリフ番号の書簡',
      zh: '素净横线与衬线编号书页',
    },
  },
  live: {
    label: {
      ja: 'Live 記念チケット',
      zh: 'Live 纪念票根',
    },
    shortLabel: {
      ja: 'Live',
      zh: 'Live 票根',
    },
    caption: {
      ja: '深海ブルーと半円ミシン目の半券',
      zh: '深海夜空蓝与半圆虚线票根',
    },
  },
};

export interface Dictionary {
  metaTitle: string;
  navDiscography: string;
  navJournal: string;
  navWishes: string;
  previewBadge: string;
  previewReplay: string;
  previewExit: string;
  heroEyebrow: string;
  heroSubtitle: string;
  heroCountdownLine: string;
  heroMarginaliaFluctus: string;
  heroMarginaliaValigia: string;
  heroMarginaliaCelebration: string;
  unitDays: string;
  unitHours: string;
  unitMin: string;
  unitSec: string;
  celebrationEyebrow: string;
  celebrationHeadline: string;
  celebrationDate: string;
  celebrationSub: string;
  lightButton: string;
  lightButtonBusy: string;
  lightTotalLabel: string;
  lightTotalUnit: string;
  milestoneProgressNext: (target: number, remaining: number) => string;
  milestoneProgressAllDone: string;
  lightToast: (seq: number) => string;
  milestoneToast: (seq: number) => string;
  lightErrorToast: string;
  discographyEyebrow: string;
  discographyTitle: string;
  albumTracksToggleOpen: string;
  albumTracksToggleClose: string;
  albumThemeToast: (title: string) => string;
  albumTapHint: string;
  albumThemeHint: string;
  albumListenAppleMusic: string;
  dailySongEyebrow: string;
  dailySongTitle: string;
  dailySongSub: string;
  dailySongTodayTag: string;
  dailySongDrawBtn: string;
  dailySongApplyTheme: (albumTitle: string) => string;
  dailySongActiveTheme: string;
  timelineEyebrow: string;
  timelineTitle: string;
  timelineLead: string;
  timelineSpecialDateTitle: string;
  timelineSpecialDateSub: string;
  timelineSpecialDateBody: string;
  timelineSpecialCta: string;
  wishesEyebrow: string;
  wishesTitle: string;
  wishesLead: string;
  wishesCountSuffix: string;
  filterAll: string;
  randomWishBtn: string;
  writeWishBtn: string;
  loadMoreBtn: string;
  loadingText: string;
  emptyWishesTitle: string;
  emptyWishesDesc: string;
  capsuleSealedTitle: string;
  capsuleSealedDesc: string;
  capsuleUnsealedBadge: string;
  capsuleBadge: string;
  cardOpenTooltip: string;
  likeAria: string;
  writeModalTitle: string;
  writeModalSub: string;
  nicknameLabel: string;
  nicknamePlaceholder: string;
  anonymousToggleLabel: string;
  anonymousPlaceholder: string;
  anonymousName: string;
  stampsLabel: string;
  messageLabel: string;
  messagePlaceholder: string;
  skinLabel: string;
  capsuleToggleTitle: string;
  capsuleToggleDesc: string;
  capsuleDisabledAfterBirthday: string;
  submitBtn: string;
  submittingBtn: string;
  cancelBtn: string;
  validationNickname: string;
  validationMessage: string;
  submitSuccessToast: string;
  submitCapsuleSuccessToast: string;
  submitPendingToast: string;
  submitBlockedError: string;
  submitErrorToast: string;
  randomModalTitle: string;
  randomDrawAgain: string;
  randomCreateCard: string;
  randomEmptyToast: string;
  cardModalTitle: string;
  cardModalSub: string;
  cardGenerating: string;
  cardDownloadBtn: string;
  cardShareXBtn: string;
  cardShareText: (num: string) => string;
  cardCloseBtn: string;
  cardSealedNotice: string;
  footerDisclaimer: string;
  footerGuideLink: string;
  disclaimerModalTitle: string;
  disclaimerSections: DisclaimerSection[];
  footerPreviewLink: string;
  footerLocalBadge: string;
  footerLocalHint: string;
  soundOnLabel: string;
  soundOffLabel: string;
  soundPlayAria: string;
  soundPauseAria: string;
  closeAria: string;
}

export interface DisclaimerSection {
  heading: string;
  body: string;
}

export const COPY: Record<Lang, Dictionary> = {
  ja: {
    metaTitle: '05.15 — 青山吉能 2027 生誕祭',
    navDiscography: 'DISCOGRAPHY',
    navJournal: 'JOURNAL',
    navWishes: 'MESSAGES',
    previewBadge: '05.15 サプライズプレビュー中',
    previewReplay: '5秒リプレイ',
    previewExit: '通常のカウントダウンへ戻る',
    heroEyebrow: 'A SPECIAL SITE FOR YOSHINO AOYAMA',
    heroSubtitle: '青山吉能 2027 生誕祭',
    heroCountdownLine: '2027.05.15 00:00',
    heroMarginaliaFluctus: '晴空と風、揺らめくみずいろの波紋',
    heroMarginaliaValigia: '旅の記憶を、一通の手紙に折り畳む',
    heroMarginaliaCelebration: '五月十五日、光あふれる祝いの夜',
    unitDays: 'DAYS',
    unitHours: 'HOURS',
    unitMin: 'MIN',
    unitSec: 'SEC',
    celebrationEyebrow: 'MAY 15, 2027 · 00:00',
    celebrationHeadline: 'Happy Birthday, Yoshino Aoyama',
    celebrationDate: '2027.05.15',
    celebrationSub: '新しい一年も、澄んだ青空と優しい光に包まれますように。',
    lightButton: 'みずいろの光を灯す',
    lightButtonBusy: '点灯中',
    lightTotalLabel: 'これまでに灯された光',
    lightTotalUnit: '本',
    milestoneProgressNext: (target, remaining) =>
      `次の節目 ${target.toLocaleString()} まであと ${remaining.toLocaleString()} 本`,
    milestoneProgressAllDone: 'すべての節目のみずいろの光が灯りました',
    lightToast: (seq) => `${seq}本目のみずいろの光が灯りました`,
    milestoneToast: (seq) => `節目の${seq}本目のみずいろの光が灯りました`,
    lightErrorToast: '通信が不安定です。少し時間をおいてお試しください。',
    discographyEyebrow: 'DISCOGRAPHY',
    discographyTitle: 'アルバム',
    albumTracksToggleOpen: '収録曲・ライナーを見る',
    albumTracksToggleClose: '折りたたむ',
    albumThemeToast: (title) => `画面の雰囲気を《${title}》に切り替えました`,
    albumTapHint: 'ジャケットをタップしてレコードを開閉・雰囲気を切替',
    albumThemeHint: 'ジャケットをタップしてテーマ切替',
    albumListenAppleMusic: 'Apple Music で聴く',
    dailySongEyebrow: 'DAILY NOTE · SILENT EDITION',
    dailySongTitle: '今日のみずいろ一曲',
    dailySongSub: '日付ごとに切り替わる小さなライナーノーツ。ボタンを押して別の曲もしおりのようにめくれます。',
    dailySongTodayTag: 'TODAY',
    dailySongDrawBtn: 'もう一曲めくる',
    dailySongApplyTheme: (albumTitle) => `《${albumTitle}》の空気へ`,
    dailySongActiveTheme: '適用中の雰囲気',
    timelineEyebrow: 'JOURNEY ARCHIVE',
    timelineTitle: '音楽の旅路と、次の記念日',
    timelineLead: 'ふたつのアルバムから、2027年5月15日という節目の日へ。',
    timelineSpecialDateTitle: '05.15 Birthday',
    timelineSpecialDateSub: 'Special Countdown',
    timelineSpecialDateBody: '祝福の言葉を寄せ、05.15 零時にタイムカプセルを同時に開く特別な一日。',
    timelineSpecialCta: '祝福を書きに行く',
    wishesEyebrow: 'MESSAGES & TIME CAPSULE',
    wishesTitle: 'メッセージ',
    wishesLead: 'お祝いメッセージや、2027.05.15に開封されるタイムカプセルを残せます。',
    wishesCountSuffix: '通のメッセージ',
    filterAll: 'すべて',
    randomWishBtn: 'ランダムで1枚めくる',
    writeWishBtn: 'メッセージを書く',
    loadMoreBtn: 'もっと見る',
    loadingText: '読み込み中',
    emptyWishesTitle: '最初のメッセージを待っています',
    emptyWishesDesc: '最初のお祝いの言葉やタイムカプセルを残してみませんか。',
    capsuleSealedTitle: '05.15 タイムカプセル',
    capsuleSealedDesc: '2027.05.15 00:00 自動開封',
    capsuleUnsealedBadge: '05.15 開封済',
    capsuleBadge: 'SEALED',
    cardOpenTooltip: '記念カードを作成',
    likeAria: 'このメッセージに共鳴する',
    writeModalTitle: '祝福のメッセージを寄せる',
    writeModalSub: '送信後に、あなた専用のシリアルナンバー入り記念カードを作成できます。',
    nicknameLabel: 'お名前（任意）',
    nicknamePlaceholder: '空欄のままでも匿名で送れます',
    anonymousToggleLabel: '匿名で送る',
    anonymousPlaceholder: '匿名で送信されます',
    anonymousName: '匿名',
    stampsLabel: 'ワンタップ日本語スタンプ',
    messageLabel: 'メッセージ（200文字以内）',
    messagePlaceholder: '青山吉能さんへ伝えたい言葉をどうぞ',
    skinLabel: 'カードデザインを選ぶ',
    capsuleToggleTitle: '05.15 タイムカプセルとして封印する',
    capsuleToggleDesc: '2027.05.15 00:00 まで本文を非公開にし、零時に自動開封します。',
    capsuleDisabledAfterBirthday: '現在は開封時刻を過ぎているため、通常の祝福として即時公開されます。',
    submitBtn: 'メッセージを届ける',
    submittingBtn: '送信中',
    cancelBtn: 'キャンセル',
    validationNickname: 'お名前は20文字以内で入力してください。',
    validationMessage: 'メッセージは1〜200文字で入力してください。',
    submitSuccessToast: '祝福のメッセージを届けました',
    submitCapsuleSuccessToast: '05.15 タイムカプセルに封印しました',
    submitPendingToast: 'メッセージを受け付けました。確認後に公開されます',
    submitBlockedError: '送信できない内容が含まれています。修正してからもう一度お試しください',
    submitErrorToast: '送信に失敗しました。内容をご確認のうえ再度お試しください。',
    randomModalTitle: '届いた祝福を1枚めくる',
    randomDrawAgain: 'もう1枚めくる',
    randomCreateCard: '記念カードを作成',
    randomEmptyToast: '現在閲覧できる開封済みメッセージがありません',
    cardModalTitle: '専用記念カード',
    cardModalSub: '高解像度PNGとして保存し、そのままXへシェアできます。',
    cardGenerating: '描画中',
    cardDownloadBtn: 'PNG画像を保存',
    cardShareXBtn: 'タグ付きでXにシェア',
    cardShareText: (num) =>
      `青山吉能 2027 生誕祭に祝福を寄せました（NO.${num}）\n#青山吉能生誕祭2027\nhttps://yoppi0515.eu.cc`,
    cardCloseBtn: '閉じる',
    cardSealedNotice: 'このタイムカプセルは05.15まで非公開です。あなたの送信直後のプレビューには控えとして本文が表示されます。',
    footerDisclaimer: '本サイトは個人による非公式ファンサイトです。関係者各位とは一切関係ございません。',
    footerGuideLink: '免責事項・ご利用案内',
    disclaimerModalTitle: '免責事項・ご利用案内',
    disclaimerSections: [
      {
        heading: '1. 非公式・非営利について',
        body: '当サイトは、青山吉能さんの2027年のお誕生日をお祝いするために個人ファンが制作・運営している非公式・非営利のファンサイトです。青山吉能さんご本人、所属事務所、レコード会社、その他関係各所とは一切関係ございません。当サイトに関するお問い合わせを公式窓口や関係各所へ行うことはお控えください。',
      },
      {
        heading: '2. 著作権・外部コンテンツについて',
        body: '当サイトに掲載している楽曲情報やジャケット画像の一部は、Apple iTunes API 等の公式サービスを通じて取得・リンクしており、著作権・肖像権等の権利を侵害する意図は一切ございません。掲載されている名称・楽曲・画像等の権利はすべて各権利所有者に帰属します。権利者様・関係各所より修正や削除のご要請があった場合は、確認次第速やかに対応いたします。',
      },
      {
        heading: '3. お祝いメッセージの投稿について',
        body: '皆さまが安心して楽しくお祝いできる場を守るため、青山吉能さんご本人・関係各所・第三者に対する誹謗中傷、攻撃的な表現、個人情報、スパム・宣伝行為、その他公序良俗に反する投稿は固くお断りいたします。該当する投稿が見受けられた場合は、予告なく非公開または削除することがございますのであらかじめご了承ください。',
      },
      {
        heading: '4. プライバシー・免責事項',
        body: '当サイトは会員登録不要・匿名でご利用いただけます。サイト運営およびスパム対策のため、個人を特定しない範囲でアクセス傾向等を処理しておりますが、第三者への提供や営利利用は一切行いません。また、個人の趣味の範囲で運営しているため、情報の完全性や継続的な稼働を保証するものではなく、当サイトや外部リンクのご利用により生じたトラブル等について運営者は一切の責任を負いかねます。',
      },
    ],
    footerPreviewLink: '05.15 零時演出プレビュー',
    footerLocalBadge: 'Local Preview',
    footerLocalHint: 'ローカルデモ保存で動作中',
    soundOnLabel: 'BGM ON',
    soundOffLabel: 'BGM OFF',
    soundPlayAria: 'BGMを再生する',
    soundPauseAria: 'BGMを停止する',
    closeAria: '閉じる',
  },
  zh: {
    metaTitle: '05.15 — 青山吉能 2027 生誕祭',
    navDiscography: 'DISCOGRAPHY',
    navJournal: 'JOURNAL',
    navWishes: 'MESSAGES',
    previewBadge: '05.15 彩蛋预览模式',
    previewReplay: '重播 5 秒',
    previewExit: '返回正常倒计时',
    heroEyebrow: 'A SPECIAL SITE FOR YOSHINO AOYAMA',
    heroSubtitle: '青山吉能 2027 生誕祭',
    heroCountdownLine: '2027.05.15 00:00',
    heroMarginaliaFluctus: '晴空微风与流动的水蓝波纹',
    heroMarginaliaValigia: '把旅途与记忆细心折进手账',
    heroMarginaliaCelebration: '五月十五日零点，愿星光落满晴空',
    unitDays: 'DAYS',
    unitHours: 'HOURS',
    unitMin: 'MIN',
    unitSec: 'SEC',
    celebrationEyebrow: 'MAY 15, 2027 · 00:00',
    celebrationHeadline: 'Happy Birthday, Yoshino Aoyama',
    celebrationDate: '2027.05.15',
    celebrationSub: '愿新的一岁，依然被澄澈的晴空与温柔的水蓝微光照亮。',
    lightButton: '点亮一束水蓝星光',
    lightButtonBusy: '点亮中',
    lightTotalLabel: '全站已累计点亮',
    lightTotalUnit: '束',
    milestoneProgressNext: (target, remaining) =>
      `距下一里程碑 ${target.toLocaleString()} 还差 ${remaining.toLocaleString()} 束`,
    milestoneProgressAllDone: '已点亮全部阶段里程碑星光',
    lightToast: (seq) => `第 ${seq} 束水蓝星光已点亮`,
    milestoneToast: (seq) => `已达成里程碑：第 ${seq} 束水蓝星光已点亮`,
    lightErrorToast: '网络波动，请稍后再试一次。',
    discographyEyebrow: 'DISCOGRAPHY',
    discographyTitle: '专辑',
    albumTracksToggleOpen: '展开导语与曲目',
    albumTracksToggleClose: '收起详情',
    albumThemeToast: (title) => `已切换为《${title}》视觉氛围`,
    albumTapHint: '点击封面展开黑胶并切换整站氛围',
    albumThemeHint: '点击封面切换主题',
    albumListenAppleMusic: '在 Apple Music 收听',
    dailySongEyebrow: 'DAILY NOTE · SILENT EDITION',
    dailySongTitle: '今日水色一曲',
    dailySongSub: '随日期每日更新的精选曲目短签，无声翻阅，也可随时抽一张属于此刻的灵感签。',
    dailySongTodayTag: 'TODAY',
    dailySongDrawBtn: '再抽一张灵感签',
    dailySongApplyTheme: (albumTitle) => `切换至《${albumTitle}》氛围`,
    dailySongActiveTheme: '当前氛围',
    timelineEyebrow: 'JOURNEY ARCHIVE',
    timelineTitle: '音乐旅途与下一个纪念日',
    timelineLead: '从两张风格迥异的专辑出发，一同走向 2027 年 5 月 15 日。',
    timelineSpecialDateTitle: '05.15 Birthday',
    timelineSpecialDateSub: 'Special Countdown',
    timelineSpecialDateBody: '点亮水蓝星光，并在 2027.05.15 00:00 同步拆封封存的祝福胶囊。',
    timelineSpecialCta: '去写下生日祝福',
    wishesEyebrow: 'MESSAGES & TIME CAPSULE',
    wishesTitle: '祝福墙',
    wishesLead: '写下祝福，或封存至 2027.05.15 开启的时间胶囊。',
    wishesCountSuffix: '封祝福',
    filterAll: '全部',
    randomWishBtn: '随机翻阅一张祝福',
    writeWishBtn: '写下祝福',
    loadMoreBtn: '加载更多',
    loadingText: '读取中',
    emptyWishesTitle: '静候第一封祝福',
    emptyWishesDesc: '写下第一句生日祝愿，或封存进时间胶囊。',
    capsuleSealedTitle: '05.15 时间胶囊',
    capsuleSealedDesc: '将于 2027.05.15 00:00 自动拆封',
    capsuleUnsealedBadge: '05.15 已拆封',
    capsuleBadge: 'SEALED',
    cardOpenTooltip: '生成纪念卡',
    likeAria: '共鸣这条祝福',
    writeModalTitle: '写下生日祝福',
    writeModalSub: '提交后即可一键生成带专属编号的高清竖版纪念卡。',
    nicknameLabel: '昵称（选填）',
    nicknamePlaceholder: '留空将以匿名发布',
    anonymousToggleLabel: '匿名发送',
    anonymousPlaceholder: '将以匿名发送',
    anonymousName: '匿名',
    stampsLabel: '社恐友好 · 一键日语快捷印章',
    messageLabel: '祝福内容（200字以内）',
    messagePlaceholder: '写下你想对青山吉能说的话',
    skinLabel: '选择祝福卡片皮肤',
    capsuleToggleTitle: '封存为 05.15 时间胶囊',
    capsuleToggleDesc: '开启后在 2027.05.15 00:00 之前以信封样式隐藏正文，到点自动拆封。',
    capsuleDisabledAfterBirthday: '当前已过 05.15 零点，提交的祝福将直接公开展示。',
    submitBtn: '投递祝福',
    submittingBtn: '投递中',
    cancelBtn: '取消',
    validationNickname: '昵称请控制在 20 字以内。',
    validationMessage: '请输入 1 到 200 字以内的祝福内容。',
    submitSuccessToast: '祝福已成功寄出',
    submitCapsuleSuccessToast: '已封存进 05.15 时间胶囊',
    submitPendingToast: '祝福已收到，审核通过后将展示在页面上',
    submitBlockedError: '包含无法提交的内容，请修改后重试',
    submitErrorToast: '提交失败，请检查输入内容后重试。',
    randomModalTitle: '随机翻阅一张祝福',
    randomDrawAgain: '再翻阅一张',
    randomCreateCard: '生成纪念卡',
    randomEmptyToast: '当前暂无可翻阅的已公开祝福',
    cardModalTitle: '专属编号纪念卡',
    cardModalSub: '纯本地高清渲染，可保存 PNG 或直接带话题分享至 X。',
    cardGenerating: '绘制中',
    cardDownloadBtn: '保存 PNG 纪念卡',
    cardShareXBtn: '带 Tag 分享到 X',
    cardShareText: (num) =>
      `已在青山吉能 2027 生誕祭寄出祝福（NO.${num}）\n#青山吉能生誕祭2027\nhttps://yoppi0515.eu.cc`,
    cardCloseBtn: '关闭',
    cardSealedNotice: '该条时间胶囊在墙上将保持封存状态至 05.15 零点；你当前的纪念卡预览已保留完整正文以便留念。',
    footerDisclaimer: '本站为粉丝个人制作的非官方应援站，与官方及所属事务所无关。',
    footerGuideLink: '免责声明与使用说明',
    disclaimerModalTitle: '免责声明与使用说明',
    disclaimerSections: [
      {
        heading: '1. 非官方与非营利声明',
        body: '本站是由个人粉丝为庆祝青山吉能 2027 年生日而制作并运营的非官方、非营利应援网站，与青山吉能本人、所属事务所、唱片公司及其他相关官方机构均无任何关联。请勿就本站相关事宜向官方渠道或相关机构进行咨询。',
      },
      {
        heading: '2. 版权与外部内容说明',
        body: '本站展示的部分音乐曲目与专辑封面通过 Apple iTunes API 等官方服务动态获取或提供外链跳转，无任何侵犯著作权或肖像权之意图。所有涉及的名称、音乐作品及视觉素材的权利均归各自原权利人所有。如权利方或相关机构提出修改或移除要求，站长将在确认后第一时间配合处理。',
      },
      {
        heading: '3. 祝福留言约定',
        body: '为共同守护温暖、安心的庆生氛围，严禁发布任何针对青山吉能本人、相关人士或第三方的诽谤中伤、恶意攻击、泄露个人隐私、垃圾广告以及违反公序良俗的内容。如发现上述违规投稿，站长可能会在不事先通知的情况下予以隐藏或删除，敬请理解。',
      },
      {
        heading: '4. 隐私与免责说明',
        body: '本站无需注册，支持匿名使用。为维护站点正常运行及防范恶意刷屏，仅在不识别个人身份的前提下处理基础访问统计数据，绝不用于商业用途或向第三方提供。本站系个人基于兴趣维护，不保证服务或第三方接口永不中断，因使用本站或外部链接产生的任何问题与损失，站长概不负责。',
      },
    ],
    footerPreviewLink: '预览 05.15 零点彩蛋',
    footerLocalBadge: 'Local Preview',
    footerLocalHint: '当前运行于本地演示数据模式',
    soundOnLabel: 'BGM ON',
    soundOffLabel: 'BGM OFF',
    soundPlayAria: '开启背景音乐',
    soundPauseAria: '关闭背景音乐',
    closeAria: '关闭',
  },
};

export const ANONYMOUS_NICKNAME_SENTINEL = '__ANONYMOUS__';

export function isWishAnonymous(wish: {
  nickname?: string;
  is_anonymous?: boolean;
}): boolean {
  if (wish.is_anonymous) return true;
  const trimmed = (wish.nickname ?? '').trim();
  return trimmed.length === 0 || trimmed === ANONYMOUS_NICKNAME_SENTINEL;
}

export function resolveWishAuthor(
  wish: { nickname?: string; is_anonymous?: boolean },
  lang: Lang,
): string {
  return isWishAnonymous(wish) ? COPY[lang].anonymousName : wish.nickname!.trim();
}
