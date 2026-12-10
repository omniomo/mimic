// Writes Mimic's pages around the app, in every language OMO's sites use (en, zh, zh-hant, ja, ko, es, fr, de, pt):
//   /, /zh/, /ja/ …                    the app's entry page in each language: index.html and <code>/index.html at the
//                                      repo root (Vite builds them; the app reads its language from the address)
//   /generators/, /<code>/generators/  the list of generators
//   /generators/<app>/ …               one page per app: a heading, one line, a button and the app's example on a phone
// plus public/sitemap.xml. Plain HTML, no script but the language menu's. Every page links to itself in the other
// languages (hreflang, and the language menu in the footer, which also sets the omo_lang cookie like every OMO site).
// English titles and descriptions are written per app; the other languages use the sentences in WORDS.
//
//   node tools/pages.mjs
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = join(ROOT, 'public')
const SITE = 'https://mimic.ooooomo.com'
const TODAY = new Date().toISOString().slice(0, 10)

// Same list, same order as every OMO site (ooooomo.com/studio/kit/locales.json) and src/i18n/index.ts.
const LOCALES = [
  { code: 'en', lang: 'en', og: 'en_US', name: 'English' },
  { code: 'zh', lang: 'zh-Hans', og: 'zh_CN', name: '简体中文' },
  { code: 'zh-hant', lang: 'zh-Hant', og: 'zh_TW', name: '繁體中文' },
  { code: 'ja', lang: 'ja', og: 'ja_JP', name: '日本語' },
  { code: 'ko', lang: 'ko', og: 'ko_KR', name: '한국어' },
  { code: 'es', lang: 'es', og: 'es_ES', name: 'Español' },
  { code: 'fr', lang: 'fr', og: 'fr_FR', name: 'Français' },
  { code: 'de', lang: 'de', og: 'de_DE', name: 'Deutsch' },
  { code: 'pt', lang: 'pt-BR', og: 'pt_BR', name: 'Português' },
]
const CODES = LOCALES.map(l => l.code)
const info = code => LOCALES.find(l => l.code === code)
// The app's own translations (for the tagline on its entry page).
const TABLES = Object.fromEntries(CODES.filter(c => c !== 'en').map(c => [c, JSON.parse(readFileSync(join(ROOT, 'src/i18n', `${c}.json`), 'utf8'))]))
const tr = (code, text) => TABLES[code]?.[text] ?? text

// Mimic's icon (public/favicon.png: the two bubbles on ink, 64 px) next to the name.
const MARK = '<img class="mark" src="/favicon.png" alt="" width="30" height="30">'

// OMO's wordmark, as in the footer of every OMO site (ooooomo.com's shared footer). currentColor.
const OMO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="502 305 282 106" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M23.147,-42C7.715333 -42 -7.716333 -42 -23.148 -42C-41.847 -42 -57.005 -26.84 -57.005 -8.14C-57.005 -2.743333 -57.005 2.653333 -57.005 8.05C-57.005 26.75 -41.847 41.9 -23.148 41.9C-7.716333 41.9 7.715333 41.9 23.147 41.9C41.846 41.9 57.005 26.75 57.005 8.05C57.005 2.653333 57.005 -2.743333 57.005 -8.14C57.005 -26.84 41.846 -42 23.147 -42ZM24.626,-24.3C24.620667 -24.3 24.615333 -24.3 24.61 -24.3C14.242 -24.3 5.837 -15.9 5.837 -5.53C5.837 -1.88 5.837 1.77 5.837 5.42C5.837 15.78 14.242 24.19 24.61 24.19C24.615333 24.19 24.620667 24.19 24.626 24.19C34.994 24.19 43.399 15.78 43.399 5.42C43.399 1.77 43.399 -1.88 43.399 -5.53C43.399 -15.9 34.994 -24.3 24.626 -24.3Z" transform="translate(571.005 360) rotate(0) scale(1 1)"/><path fill="currentColor" fill-rule="evenodd" d="M0,-42C0 -42 0 -42 0 -42C-14.635 -42 -26.5 -33.34 -26.5 -22.66C-26.5 -7.553333 -26.5 7.553333 -26.5 22.66C-26.5 33.34 -14.635 42 0 42C0 42 0 42 0 42C14.636 42 26.5 33.34 26.5 22.66C26.5 7.553333 26.5 -7.553333 26.5 -22.66C26.5 -33.34 14.636 -42 0 -42ZM7.603,-24.3C7.603 -24.3 7.603 -24.3 7.603 -24.3C4.086 -24.3 1.236 -21.45 1.236 -17.93C1.236 -6.013333 1.236 5.903333 1.236 17.82C1.236 21.34 4.086 24.19 7.603 24.19C7.603 24.19 7.603 24.19 7.603 24.19C11.119 24.19 13.969 21.34 13.969 17.82C13.969 5.903333 13.969 -6.013333 13.969 -17.93C13.969 -21.45 11.119 -24.3 7.603 -24.3Z" transform="translate(740.225 360) rotate(0) scale(1 1)"/><path fill="currentColor" fill-rule="evenodd" d="M52.565,-75.16C51.53 -67.576667 50.495 -59.993333 49.46 -52.41C49.089 -49.7 47.424 -49.4 46.865 -51.94C44.874 -59.94 42.883 -67.94 40.892 -75.94C39.808 -80.87 38.263 -84 35.794 -84C25.727667 -84 15.661333 -84 5.595 -84C2.504 -84 0 -78.42 0 -71.53C0 -49.763333 0 -27.996667 0 -6.23C0 -2.79 1.252 0 2.798 0C10.491 0 18.184 0 25.877 0C27.422 0 28.674 -2.79 28.674 -6.23C28.674 -11.15 28.674 -16.07 28.674 -20.99C28.674 -22.64 29.674 -23.16 30.003 -21.68C31.077667 -16.78 32.152333 -11.88 33.227 -6.98C34.164 -2.71 36.116 0 38.256 0C44.200667 0 50.145333 0 56.09 0C58.551 0 60.726 -3.58 61.44 -8.84C61.899 -12.2 62.358 -15.56 62.817 -18.92C63.048 -20.63 64.188 -20.26 64.188 -18.47C64.188 -14.39 64.188 -10.31 64.188 -6.23C64.188 -2.79 65.44 0 66.986 0C67.391667 0 67.797333 0 68.203 0C69.748 0 71 -2.79 71 -6.23C71 -29.036667 71 -51.843333 71 -74.65C71 -79.81 69.119 -84 66.804 -84C63.843333 -84 60.882667 -84 57.922 -84C55.46 -84 53.285 -80.42 52.572 -75.16C52.569667 -75.16 52.567333 -75.16 52.565 -75.16Z" transform="translate(635.725 402) rotate(0) scale(1 1)"/></svg>`

// ---------------------------------------------------------------- the apps
// kind: chat | dm | ai | comments | feed (it picks the sentences in WORDS). English titles, descriptions and headings
// are written per app; zh has its own for the Chinese apps.
const APPS = [
  {
    family: 'imessage', slug: 'imessage', name: 'iMessage', kind: 'chat',
    title: 'Fake iMessage & Text Message Generator, With Video | Mimic',
    description: 'Make a fake iMessage or text conversation with blue or green bubbles, Tapbacks, replies and Read receipts. Export screenshots or video. Free, no watermark.',
    h1: 'Fake iMessage Generator',
  },
  {
    family: 'whatsapp', slug: 'whatsapp', name: 'WhatsApp', kind: 'chat',
    title: 'Fake WhatsApp Chat Generator: Screenshots & Video | Mimic',
    description: 'Make a fake WhatsApp chat with photos, voice messages, reactions, replies and blue ticks. Export screenshots, one long image or an MP4. Free, no watermark.',
    h1: 'Fake WhatsApp Chat Generator',
  },
  {
    family: 'snapchat', slug: 'snapchat', name: 'Snapchat', kind: 'chat',
    title: 'Fake Snapchat Chat Generator: Screenshots & Video | Mimic',
    description: 'Make a fake Snapchat chat with Snaps, saved messages, screenshot alerts, voice notes and calls. Export screenshots or an MP4 video. Free, no watermark.',
    h1: 'Fake Snapchat Chat Generator',
  },
  {
    family: 'telegram', slug: 'telegram', name: 'Telegram', kind: 'chat',
    title: 'Fake Telegram Chat Generator: Screenshots & Video | Mimic',
    description: 'Make a fake Telegram chat with reactions, replies, voice messages and read ticks, private or in a group. Export screenshots or an MP4. Free, no watermark.',
    h1: 'Fake Telegram Chat Generator',
  },
  {
    family: 'instagram', slug: 'instagram-dm', name: 'Instagram', kind: 'dm',
    title: 'Fake Instagram DM Generator: Screenshots & Video | Mimic',
    description: 'Make a fake Instagram DM with reactions, replies, photos and voice messages, one-on-one or in a group. Export screenshots or an MP4. Free, no watermark.',
    h1: 'Fake Instagram DM Generator',
  },
  {
    family: 'instagramComments', slug: 'instagram-comments', name: 'Instagram', kind: 'comments',
    title: 'Instagram Comment Generator: Screenshots & Video | Mimic',
    description: 'Make a fake Instagram comment section with replies, likes, pinned comments and verified badges. Export screenshots, comment cards or video. Free, no watermark.',
    h1: 'Instagram Comment Generator',
  },
  {
    family: 'youtube', slug: 'youtube-comments', name: 'YouTube', kind: 'comments',
    title: 'YouTube Comment Generator: Screenshots & Video | Mimic',
    description: 'Make a fake YouTube comment section with replies, likes, pinned comments and creator hearts. Export screenshots, comment cards or video. Free, no watermark.',
    h1: 'YouTube Comment Generator',
  },
  {
    family: 'tiktok', slug: 'tiktok-comments', name: 'TikTok', kind: 'comments',
    title: 'TikTok Comment Generator: Stickers, Cards & Video | Mimic',
    description: 'Make fake TikTok comments and “Reply to …’s comment” stickers on a transparent background, with replies, likes and creator badges. Free, no watermark.',
    h1: 'TikTok Comment Generator',
  },
  {
    family: 'discord', slug: 'discord', name: 'Discord', kind: 'chat',
    title: 'Fake Discord Message Generator: Screenshots & Video | Mimic',
    description: 'Make fake Discord messages in a channel, with replies, reactions, role colours, bots and edited messages. Export screenshots or an MP4. Free, no watermark.',
    h1: 'Fake Discord Message Generator',
  },
  {
    family: 'assistant', slug: 'ai-chat', name: 'ChatGPT, Gemini and DeepSeek', kind: 'ai',
    title: 'Fake ChatGPT, Gemini & DeepSeek Chat Generator | Mimic',
    description: 'Make a fake AI conversation in the look of ChatGPT, Gemini or DeepSeek, with thinking time, lists and code blocks. Export screenshots or an MP4. Free.',
    h1: 'Fake AI Chat Generator',
  },
  {
    family: 'wechat', slug: 'wechat', name: 'WeChat', kind: 'chat',
    title: 'Fake WeChat Chat Generator: Screenshots & Video | Mimic',
    description: 'Make a fake WeChat chat, private or in a group, with voice messages, stickers, pats, recalled messages, calls and quotes. Export screenshots or video. Free.',
    h1: 'Fake WeChat Chat Generator',
    zh: { title: '微信聊天记录生成器：截图和视频，免费无水印 | Mimic', description: '在线生成微信聊天截图和视频：私聊、群聊、语音、表情、拍一拍、撤回、引用、通话都能做。导出单屏截图、长图或 MP4 视频，免费、无水印，在浏览器里完成。' },
  },
  {
    family: 'moments', slug: 'wechat-moments', name: 'WeChat Moments', kind: 'feed',
    title: 'WeChat Moments Generator: Screenshots & Video | Mimic',
    description: 'Make a fake WeChat Moments post with photos, likes and a thread of comments and replies. Export screenshots, one long image or an MP4. Free, no watermark.',
    h1: 'WeChat Moments Generator',
    zh: { title: '朋友圈生成器：截图和视频，免费无水印 | Mimic', description: '在线生成朋友圈截图和视频：配文、图片、点赞的人、评论和回复都能做。导出截图、长图或 MP4 视频，免费、无水印，在浏览器里完成。' },
  },
  {
    family: 'bilibili', slug: 'bilibili-comments', name: 'Bilibili', kind: 'comments',
    title: 'Bilibili Comment Generator: Screenshots & Video | Mimic',
    description: 'Make a fake Bilibili comment section with replies, likes, user levels, pinned comments and the UP主’s like. Export screenshots, cards or video. Free.',
    h1: 'Bilibili Comment Generator',
    zh: { title: 'B站评论生成器：截图和视频，免费无水印 | Mimic', description: '在线生成B站评论区截图和视频：楼中楼回复、点赞、置顶、UP主觉得很赞、等级标识都能做。导出截图、评论卡片或 MP4 视频，免费、无水印。' },
  },
  {
    family: 'douyin', slug: 'douyin-comments', name: 'Douyin', kind: 'comments',
    title: 'Douyin Comment Generator: Stickers, Cards & Video | Mimic',
    description: 'Make fake Douyin comments and reply stickers on a transparent background, with replies, likes and the author badge. Export screenshots, cards or video. Free.',
    h1: 'Douyin Comment Generator',
    zh: { title: '抖音评论生成器：评论截图、回复贴纸和视频 | Mimic', description: '在线生成抖音评论区截图、透明底的“回复 … 的评论”贴纸和视频：楼中楼回复、点赞、作者赞过都能做。免费、无水印，在浏览器里完成。' },
  },
  {
    family: 'xiaohongshu', slug: 'xiaohongshu-comments', name: 'Xiaohongshu', kind: 'comments',
    title: 'Xiaohongshu Comment Generator: Screenshots & Video | Mimic',
    description: 'Make a fake Xiaohongshu (RED) note with its comments: replies, likes, pinned comments, voice comments and the author tag. Export screenshots or video. Free.',
    h1: 'Xiaohongshu Comment Generator',
    zh: { title: '小红书评论生成器：笔记评论截图和视频 | Mimic', description: '在线生成小红书笔记评论区截图和视频：笔记正文、楼中楼回复、点赞、置顶、语音评论、作者标识都能做。免费、无水印，在浏览器里完成。' },
  },
]

// Names that change with the language (the rest are brands and stay as they are).
const NAMES = {
  wechat: { zh: '微信', 'zh-hant': '微信', ko: '위챗' },
  bilibili: { zh: 'B站', 'zh-hant': 'B站', ja: 'bilibili', ko: '빌리빌리' },
  douyin: { zh: '抖音', 'zh-hant': '抖音', ko: '더우인' },
  xiaohongshu: { zh: '小红书', 'zh-hant': '小紅書', ja: '小紅書', ko: '샤오홍슈' },
}
// Whole labels for the apps that aren't "<name>" or "<name> comments".
const LABELS = {
  'instagram-dm': { en: 'Instagram DM', zh: 'Instagram 私信', 'zh-hant': 'Instagram 私訊', ja: 'Instagram DM', ko: 'Instagram DM', es: 'DM de Instagram', fr: 'DM Instagram', de: 'Instagram-DM', pt: 'DM do Instagram' },
  'ai-chat': { en: 'AI chat', zh: 'AI 对话', 'zh-hant': 'AI 對話', ja: 'AI チャット', ko: 'AI 채팅', es: 'chat de IA', fr: 'discussion IA', de: 'KI-Chat', pt: 'chat de IA' },
  'wechat-moments': { en: 'WeChat Moments', zh: '朋友圈', 'zh-hant': '朋友圈', ja: 'WeChat モーメンツ', ko: '위챗 모멘트', es: 'momentos de WeChat', fr: 'moments WeChat', de: 'WeChat-Momente', pt: 'momentos do WeChat' },
}

// ---------------------------------------------------------------- words
// One heading, one line and one button per page. l: the app's label in that language; n: its name.
const WORDS = {
  en: {
    comments: n => `${n} comments`,
    h1: { chat: l => `Fake ${l} chat generator`, other: l => `${l} generator` },
    lede: {
      chat: l => `Type a conversation and get ${l} screenshots or a video.`,
      ai: () => 'Type a conversation and get it in the look of ChatGPT, Gemini or DeepSeek, as screenshots or a video.',
      comments: (l, n) => `Type the comments and get ${n}’s comment section as screenshots or a video.`,
      feed: l => `Write a post and its comments and get ${l} screenshots or a video.`,
    },
    suffix: 'Screenshots & Video', free: 'Free, no watermark, nothing uploaded.',
    cta: 'Make one', open: 'Open Mimic', generators: 'Generators',
    feedback: 'Feedback', made: 'Made by OMO', tools: 'More tools from OMO', notAffiliated: 'Mimic isn’t affiliated with the apps it draws.',
    indexTitle: 'Fake Chat & Comment Generators: 15 Apps, With Video | Mimic',
    indexDescription: 'Free generators for fake chats and comment sections: iMessage, WhatsApp, Snapchat, Telegram, Instagram, YouTube, TikTok, Discord, ChatGPT, WeChat and more.',
    homeTitle: 'Mimic: Free Fake Chat & Comment Generator, With Video',
    homeDescription: 'Make fake iMessage, WhatsApp, WeChat, TikTok and YouTube chats and comment sections, as screenshots or video. Free, no watermark, runs in your browser.',
  },
  zh: {
    comments: n => `${n}评论`,
    h1: { chat: l => `${l}聊天记录生成器`, other: l => `${l}生成器` },
    lede: {
      chat: l => `把对话打进去，导出${l}样子的截图或视频。`,
      ai: () => '把对话打进去，导出 ChatGPT、Gemini 或 DeepSeek 样子的截图或视频。',
      comments: (l, n) => `把评论打进去，导出${n}评论区的截图或视频。`,
      feed: l => `写一条${l}和下面的评论，导出截图或视频。`,
    },
    suffix: '截图和视频', free: '免费、无水印，什么都不上传。',
    cta: '开始做', open: '打开 Mimic', generators: '生成器',
    feedback: '反馈', made: 'OMO 出品', tools: 'OMO 的更多小工具', notAffiliated: 'Mimic 与它画出的各个 App 没有关系。',
    indexTitle: '聊天记录和评论区生成器：微信、朋友圈、抖音、B站、小红书 | Mimic',
    indexDescription: '免费在线生成微信聊天记录、朋友圈、抖音评论、B站评论、小红书评论的截图和视频，不用注册，没有水印，在浏览器里完成。',
    homeTitle: 'Mimic：免费的聊天记录和评论区生成器，能导出视频',
    homeDescription: '在线生成微信、朋友圈、抖音、B站、小红书、iMessage、WhatsApp 的聊天记录和评论区截图或视频。免费、无水印，在浏览器里完成。',
  },
  'zh-hant': {
    comments: n => `${n}留言`,
    h1: { chat: l => `${l}聊天記錄產生器`, other: l => `${l}產生器` },
    lede: {
      chat: l => `把對話打進去，匯出${l}樣子的截圖或影片。`,
      ai: () => '把對話打進去，匯出 ChatGPT、Gemini 或 DeepSeek 樣子的截圖或影片。',
      comments: (l, n) => `把留言打進去，匯出${n}留言區的截圖或影片。`,
      feed: l => `寫一則${l}和底下的留言，匯出截圖或影片。`,
    },
    suffix: '截圖和影片', free: '免費、無浮水印，什麼都不上傳。',
    cta: '開始製作', open: '打開 Mimic', generators: '產生器',
    feedback: '意見回饋', made: 'OMO 出品', tools: 'OMO 的更多小工具', notAffiliated: 'Mimic 與它畫出的各個 App 沒有關係。',
    indexTitle: '假聊天和留言產生器：15 個 App，也能做影片 | Mimic',
    indexDescription: '免費產生 iMessage、WhatsApp、Instagram、YouTube、TikTok、Discord、微信等的假聊天和留言截圖與影片，不用註冊、沒有浮水印。',
    homeTitle: 'Mimic：免費的假聊天和留言產生器，能匯出影片',
    homeDescription: '線上產生 iMessage、WhatsApp、Instagram、YouTube、微信等聊天和留言的截圖或影片。免費、無浮水印，在瀏覽器裡完成。',
  },
  ja: {
    comments: n => `${n}コメント`,
    h1: { chat: l => `${l}トーク画面メーカー`, other: l => `${l}メーカー` },
    lede: {
      chat: l => `会話を入力して、${l}風のスクリーンショットや動画にできます。`,
      ai: () => '会話を入力して、ChatGPT・Gemini・DeepSeek 風のスクリーンショットや動画にできます。',
      comments: (l, n) => `コメントを入力して、${n}のコメント欄をスクリーンショットや動画にできます。`,
      feed: l => `投稿とコメントを書いて、${l}風のスクリーンショットや動画にできます。`,
    },
    suffix: 'スクショと動画', free: '無料・透かしなし・アップロードなし。',
    cta: '作ってみる', open: 'Mimic を開く', generators: 'ジェネレーター',
    feedback: 'フィードバック', made: 'Made by OMO', tools: 'OMO のほかのツール', notAffiliated: 'Mimic は、描いているアプリとは関係ありません。',
    indexTitle: 'チャット画面・コメント欄メーカー：15 アプリ、動画にも | Mimic',
    indexDescription: 'iMessage、WhatsApp、Instagram、YouTube、TikTok、Discord、WeChat などのチャット画面やコメント欄を無料で作れます。動画にも対応。',
    homeTitle: 'Mimic：無料のチャット画面・コメント欄メーカー、動画にも',
    homeDescription: 'iMessage、WhatsApp、Instagram、YouTube、TikTok などのチャットやコメント欄を、スクリーンショットや動画で作れます。無料・透かしなし・ブラウザで完結。',
  },
  ko: {
    comments: n => `${n} 댓글`,
    h1: { chat: l => `${l} 가짜 채팅 생성기`, other: l => `${l} 생성기` },
    lede: {
      chat: l => `대화를 입력하면 ${l} 화면의 스크린샷이나 영상으로 만들어 줘요.`,
      ai: () => '대화를 입력하면 ChatGPT, Gemini, DeepSeek 화면의 스크린샷이나 영상으로 만들어 줘요.',
      comments: (l, n) => `댓글을 입력하면 ${n} 댓글 창을 스크린샷이나 영상으로 만들어 줘요.`,
      feed: l => `게시물과 댓글을 쓰면 ${l} 화면의 스크린샷이나 영상으로 만들어 줘요.`,
    },
    suffix: '스크린샷과 영상', free: '무료, 워터마크 없음, 업로드 없음.',
    cta: '만들기', open: 'Mimic 열기', generators: '생성기',
    feedback: '피드백', made: 'Made by OMO', tools: 'OMO의 다른 도구', notAffiliated: 'Mimic은 화면을 그리는 앱들과 관련이 없어요.',
    indexTitle: '가짜 채팅·댓글 생성기: 15개 앱, 영상까지 | Mimic',
    indexDescription: 'iMessage, WhatsApp, Instagram, YouTube, TikTok, Discord, 위챗 등의 가짜 채팅과 댓글 창을 무료로 만들어요. 영상도 돼요.',
    homeTitle: 'Mimic: 무료 가짜 채팅·댓글 생성기, 영상까지',
    homeDescription: 'iMessage, WhatsApp, Instagram, YouTube, TikTok 등의 채팅과 댓글 창을 스크린샷이나 영상으로 만들어요. 무료, 워터마크 없음, 브라우저에서 바로.',
  },
  es: {
    comments: n => `Comentarios de ${n}`,
    h1: { chat: l => `Generador de chats falsos de ${l}`, other: l => `Generador de ${lower(l)}` },
    lede: {
      chat: l => `Escribe la conversación y obtén capturas o un vídeo de ${l}.`,
      ai: () => 'Escribe la conversación y obtenla con el aspecto de ChatGPT, Gemini o DeepSeek, en capturas o en vídeo.',
      comments: (l, n) => `Escribe los comentarios y obtén la sección de comentarios de ${n} en capturas o en vídeo.`,
      feed: l => `Escribe la publicación y sus comentarios y obtén capturas o un vídeo de ${l}.`,
    },
    suffix: 'capturas y vídeo', free: 'Gratis, sin marca de agua, no se sube nada.',
    cta: 'Crear', open: 'Abrir Mimic', generators: 'Generadores',
    feedback: 'Comentarios', made: 'Hecho por OMO', tools: 'Más herramientas de OMO', notAffiliated: 'Mimic no tiene relación con las apps que dibuja.',
    indexTitle: 'Generadores de chats y comentarios falsos: 15 apps, con vídeo | Mimic',
    indexDescription: 'Generadores gratis de chats y comentarios falsos: iMessage, WhatsApp, Snapchat, Telegram, Instagram, YouTube, TikTok, Discord, ChatGPT, WeChat y más.',
    homeTitle: 'Mimic: generador gratis de chats y comentarios falsos, con vídeo',
    homeDescription: 'Crea chats y secciones de comentarios falsos de iMessage, WhatsApp, Instagram, YouTube y TikTok, en capturas o en vídeo. Gratis, sin marca de agua, en tu navegador.',
  },
  fr: {
    comments: n => `Commentaires ${n}`,
    h1: { chat: l => `Générateur de faux chats ${l}`, other: l => `Générateur de ${lower(l)}` },
    lede: {
      chat: l => `Tapez la conversation et récupérez des captures ou une vidéo ${l}.`,
      ai: () => 'Tapez la conversation et récupérez-la à la façon de ChatGPT, Gemini ou DeepSeek, en captures ou en vidéo.',
      comments: (l, n) => `Tapez les commentaires et récupérez l’espace commentaires ${n} en captures ou en vidéo.`,
      feed: l => `Écrivez la publication et ses commentaires, et récupérez des captures ou une vidéo ${l}.`,
    },
    suffix: 'captures et vidéo', free: 'Gratuit, sans filigrane, rien n’est envoyé.',
    cta: 'Créer', open: 'Ouvrir Mimic', generators: 'Générateurs',
    feedback: 'Avis', made: 'Fait par OMO', tools: 'Plus d’outils d’OMO', notAffiliated: 'Mimic n’est pas affilié aux apps qu’il dessine.',
    indexTitle: 'Générateurs de faux chats et commentaires : 15 apps, avec vidéo | Mimic',
    indexDescription: 'Générateurs gratuits de faux chats et commentaires : iMessage, WhatsApp, Snapchat, Telegram, Instagram, YouTube, TikTok, Discord, ChatGPT, WeChat et plus.',
    homeTitle: 'Mimic : générateur gratuit de faux chats et commentaires, avec vidéo',
    homeDescription: 'Créez de faux chats et espaces commentaires iMessage, WhatsApp, Instagram, YouTube et TikTok, en captures ou en vidéo. Gratuit, sans filigrane, dans votre navigateur.',
  },
  de: {
    comments: n => `${n}-Kommentare`,
    h1: { chat: l => `Fake-${l}-Chat-Generator`, other: l => `${l.replace(/-Kommentare$/, '-Kommentar')}-Generator` },
    lede: {
      chat: l => `Tippe das Gespräch ein und bekomm ${l}-Screenshots oder ein Video.`,
      ai: () => 'Tippe das Gespräch ein und bekomm es im Look von ChatGPT, Gemini oder DeepSeek, als Screenshots oder Video.',
      comments: (l, n) => `Tippe die Kommentare ein und bekomm den ${n}-Kommentarbereich als Screenshots oder Video.`,
      feed: l => `Schreib den Beitrag und die Kommentare und bekomm ${l}-Screenshots oder ein Video.`,
    },
    suffix: 'Screenshots & Video', free: 'Kostenlos, ohne Wasserzeichen, nichts wird hochgeladen.',
    cta: 'Loslegen', open: 'Mimic öffnen', generators: 'Generatoren',
    feedback: 'Feedback', made: 'Von OMO', tools: 'Mehr Tools von OMO', notAffiliated: 'Mimic hat nichts mit den Apps zu tun, die es nachzeichnet.',
    indexTitle: 'Fake-Chat- und Kommentar-Generatoren: 15 Apps, mit Video | Mimic',
    indexDescription: 'Kostenlose Generatoren für Fake-Chats und Kommentarbereiche: iMessage, WhatsApp, Snapchat, Telegram, Instagram, YouTube, TikTok, Discord, ChatGPT, WeChat und mehr.',
    homeTitle: 'Mimic: kostenloser Fake-Chat- und Kommentar-Generator, mit Video',
    homeDescription: 'Erstelle Fake-Chats und Kommentarbereiche von iMessage, WhatsApp, Instagram, YouTube und TikTok als Screenshot oder Video. Kostenlos, ohne Wasserzeichen, im Browser.',
  },
  pt: {
    comments: n => `Comentários do ${n}`,
    h1: { chat: l => `Gerador de conversas falsas do ${l}`, other: l => `Gerador de ${lower(l)}` },
    lede: {
      chat: l => `Digite a conversa e baixe capturas de tela ou um vídeo no estilo do ${l}.`,
      ai: () => 'Digite a conversa e baixe no estilo do ChatGPT, Gemini ou DeepSeek, em capturas de tela ou vídeo.',
      comments: (l, n) => `Digite os comentários e baixe a seção de comentários do ${n} em capturas de tela ou vídeo.`,
      feed: l => `Escreva a publicação e os comentários e baixe capturas de tela ou um vídeo no estilo dos ${l}.`,
    },
    suffix: 'capturas e vídeo', free: 'Grátis, sem marca d’água, nada é enviado.',
    cta: 'Criar', open: 'Abrir o Mimic', generators: 'Geradores',
    feedback: 'Feedback', made: 'Feito pela OMO', tools: 'Mais ferramentas da OMO', notAffiliated: 'O Mimic não tem relação com os apps que desenha.',
    indexTitle: 'Geradores de conversas e comentários falsos: 15 apps, com vídeo | Mimic',
    indexDescription: 'Geradores grátis de conversas e comentários falsos: iMessage, WhatsApp, Snapchat, Telegram, Instagram, YouTube, TikTok, Discord, ChatGPT, WeChat e mais.',
    homeTitle: 'Mimic: gerador grátis de conversas e comentários falsos, com vídeo',
    homeDescription: 'Crie conversas e seções de comentários falsas do iMessage, WhatsApp, Instagram, YouTube e TikTok, em capturas de tela ou vídeo. Grátis, sem marca d’água, no seu navegador.',
  },
}

// ---------------------------------------------------------------- words, put together
const CJK = new Set(['zh', 'zh-hant', 'ja'])
// A space between Chinese or Japanese and Latin letters ("iMessage 聊天记录生成器"), but "B站" stays whole.
const spaced = (s, code) => !CJK.has(code) ? s : s
  .replaceAll('B站', '\u0001')
  .replace(/([\u3040-\u30ff\u3400-\u9fff\uff00-\uffef])([A-Za-z0-9])/g, '$1 $2')
  .replace(/([A-Za-z0-9])([\u3040-\u30ff\u3400-\u9fff])/g, '$1 $2')
  .replaceAll('\u0001', 'B站')
const lower = s => s.replace(/^(Comentarios|Commentaires|Comentários)/, m => m.toLowerCase())
const capital = s => s.charAt(0).toUpperCase() + s.slice(1)
const nameOf = (app, code) => NAMES[app.family]?.[code] ?? app.name
const labelOf = (app, code) => LABELS[app.slug]?.[code] ?? (app.kind === 'comments' ? WORDS[code].comments(nameOf(app, code)) : nameOf(app, code))
/** What the app is called in lists ("YouTube comments", "Chat de IA"). */
const listName = (app, code) => spaced(LABELS[app.slug] ? capital(labelOf(app, code)) : labelOf(app, code), code)
function h1Of(app, code) {
  if (code === 'en') return app.h1
  const w = WORDS[code]
  return spaced(app.kind === 'chat' ? w.h1.chat(labelOf(app, code)) : w.h1.other(labelOf(app, code)), code)
}
function ledeOf(app, code) {
  const w = WORDS[code]
  const say = w.lede[app.kind === 'dm' ? 'chat' : app.kind]
  return spaced(say(labelOf(app, code), nameOf(app, code)), code)
}
function metaOf(app, code) {
  const own = code === 'en' ? app : code === 'zh' ? app.zh : undefined
  if (own) return { title: own.title, description: own.description }
  const w = WORDS[code]
  const sep = code === 'fr' ? ' : ' : CJK.has(code) ? '：' : ': '
  return { title: `${h1Of(app, code)}${sep}${w.suffix} | Mimic`, description: `${ledeOf(app, code)} ${w.free}` }
}
// Chinese apps first for Chinese readers.
const CHINESE = ['wechat', 'moments', 'bilibili', 'douyin', 'xiaohongshu']
const ordered = code => (code === 'zh' || code === 'zh-hant')
  ? [...APPS.filter(a => CHINESE.includes(a.family)), ...APPS.filter(a => !CHINESE.includes(a.family))]
  : APPS

// ---------------------------------------------------------------- addresses
const prefix = code => (code === 'en' ? '' : `/${code}`)
const home = code => `${prefix(code)}/`
const genPath = (code, slug) => `${prefix(code)}/generators/${slug ? `${slug}/` : ''}`
const abs = p => `${SITE}${p}`

// ---------------------------------------------------------------- html
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
// Chinese headings break before 生成器 / 產生器, never mid-word (generators.css sets keep-all on :lang(zh) h1).
const heading = (text, code) => (code === 'zh' || code === 'zh-hant') ? esc(text).replace(/(?=生成器|產生器)/g, '<wbr>') : esc(text)
const ld = data => `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`
const COOKIE = code => `document.cookie='omo_lang=${code};domain=ooooomo.com;path=/;max-age=31536000;samesite=lax'`

function alternates(pathFor) {
  return LOCALES.map(l => `<link rel="alternate" hreflang="${l.lang}" href="${abs(pathFor(l.code))}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${abs(pathFor('en'))}">`
}

function head({ code, title, description, path, pathFor }) {
  return `<!doctype html>
<html lang="${info(code).lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(path)}">
${alternates(pathFor)}
<link rel="icon" type="image/png" sizes="64x64" href="/favicon.png">
<link rel="apple-touch-icon" href="/icon-512.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mimic">
<meta property="og:locale" content="${info(code).og}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/og.png">
<link rel="stylesheet" href="/generators.css?v=5">`
}

/** OMO Tools in the same language: the corner button and the OMO mark both go there. */
const toolsHome = code => `https://tools.ooooomo.com${code === 'en' ? '/' : `/${code}/`}`
const GRID = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>'

function top(code) {
  return `<header class="top">
<a class="brand" href="${home(code)}">${MARK}<span>Mimic</span></a>
<span class="top-end"><a class="tools" href="${toolsHome(code)}" title="${esc(WORDS[code].tools)}" aria-label="${esc(WORDS[code].tools)}">${GRID}</a>
<a class="pill" href="${home(code)}">${esc(WORDS[code].open)}</a></span>
</header>`
}

/** The language menu, as on every OMO site: the same page in each language. */
function languages(code, pathFor) {
  return `<details class="lang"><summary><svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"></circle><ellipse cx="12" cy="12" rx="4" ry="9"></ellipse><path d="M3 12h18"></path></svg><span>${esc(info(code).name)}</span></summary><div class="lang-menu">${
    LOCALES.map(l => `<a href="${pathFor(l.code)}" hreflang="${l.lang}" lang="${l.lang}" onclick="${COOKIE(l.code)}"${l.code === code ? ' aria-current="true"' : ''}>${esc(l.name)}</a>`).join('')
  }</div></details>`
}
const LANG_SCRIPT = `<script>addEventListener('pointerdown',e=>{for(const d of document.querySelectorAll('details.lang[open]'))if(!d.contains(e.target))d.open=false});addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of document.querySelectorAll('details.lang[open]'))d.open=false})</script>`

function foot(code, pathFor) {
  const w = WORDS[code]
  return `<footer class="foot">
<div class="foot-row">
<a class="omo" href="${toolsHome(code)}" aria-label="${esc(w.made)}">${OMO}</a>
<a href="https://github.com/omniomo/mimic">GitHub</a>
<a href="https://github.com/omniomo/mimic/issues">${esc(w.feedback)}</a>
<span class="grow"></span>
${languages(code, pathFor)}
<span translate="no">© 2026 OMO Lab</span>
</div>
<p class="quiet">${esc(w.notAffiliated)}</p>
</footer>
${LANG_SCRIPT}`
}

function appPage(app, code) {
  const w = WORDS[code]
  const h1 = h1Of(app, code)
  const { title, description } = metaOf(app, code)
  const pathFor = c => genPath(c, app.slug)
  const data = [
    {
      '@context': 'https://schema.org', '@type': 'WebPage', name: h1, description, url: abs(pathFor(code)), inLanguage: info(code).lang,
      isPartOf: { '@type': 'WebSite', name: 'Mimic', url: `${SITE}/` },
      about: { '@id': `${SITE}/#app` },
      primaryImageOfPage: `${SITE}/examples/${app.family}.webp`,
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Mimic', item: abs(home(code)) },
        { '@type': 'ListItem', position: 2, name: w.generators, item: abs(genPath(code)) },
        { '@type': 'ListItem', position: 3, name: h1, item: abs(pathFor(code)) },
      ],
    },
  ]
  const others = ordered(code).filter(a => a !== app)
  return `${head({ code, title, description, path: pathFor(code), pathFor })}
${data.map(ld).join('\n')}
</head>
<body>
${top(code)}
<main>
<section class="hero">
<div class="hero-words">
<h1>${heading(h1, code)}</h1>
<p class="lede">${esc(ledeOf(app, code))}</p>
<a class="pill pill--big" href="${home(code)}?make=${app.family}">${esc(w.cta)}</a>
</div>
<figure class="phone"><img src="/examples/${app.family}.webp" alt="${esc(listName(app, code))}" width="540" height="1169"></figure>
</section>
<nav class="more" aria-label="${esc(w.generators)}"><a href="${genPath(code)}">${esc(w.generators)}</a>${others.map(a => `<a href="${genPath(code, a.slug)}">${esc(listName(a, code))}</a>`).join('')}</nav>
</main>
${foot(code, pathFor)}
</body>
</html>
`
}

function indexPage(code) {
  const w = WORDS[code]
  const pathFor = c => genPath(c)
  const apps = ordered(code)
  const data = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: w.generators, description: w.indexDescription, url: abs(pathFor(code)), inLanguage: info(code).lang,
    isPartOf: { '@type': 'WebSite', name: 'Mimic', url: `${SITE}/` },
    hasPart: apps.map(a => ({ '@type': 'WebPage', name: h1Of(a, code), url: abs(genPath(code, a.slug)) })),
  }
  return `${head({ code, title: w.indexTitle, description: w.indexDescription, path: pathFor(code), pathFor })}
${ld(data)}
</head>
<body>
${top(code)}
<main>
<h1 class="index-title">${esc(w.generators)}</h1>
<ul class="grid">${apps.map(a => `<li><a href="${genPath(code, a.slug)}" title="${esc(h1Of(a, code))}"><img src="/examples/${a.family}.webp" alt="" width="540" height="1169" loading="lazy"><span>${esc(listName(a, code))}</span></a></li>`).join('')}</ul>
</main>
${foot(code, pathFor)}
</body>
</html>
`
}

/** The app's entry page in one language. Vite builds it (vite.config.ts lists every one); the app reads the language from the address. */
function homePage(code) {
  const w = WORDS[code]
  const tagline = tr(code, 'Chat and comment screenshots for your videos')
  const app = {
    '@context': 'https://schema.org', '@type': 'WebApplication', '@id': `${SITE}/#app`, name: 'Mimic', url: abs(home(code)),
    description: w.homeDescription, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: LOCALES.map(l => l.lang), image: `${SITE}/og.png`, sameAs: ['https://github.com/omniomo/mimic'],
    license: 'https://opensource.org/licenses/MIT', publisher: { '@id': 'https://ooooomo.com/#organization' },
  }
  return `<!doctype html>
<html lang="${info(code).lang}">
  <head>
    <!-- Written by tools/pages.mjs: edit it there. -->
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#ffffff" />
    <title>${esc(w.homeTitle)}</title>
    <meta name="description" content="${esc(w.homeDescription)}" />
    <link rel="canonical" href="${abs(home(code))}" />
${alternates(home).split('\n').map(x => `    ${x.replace('>', ' />')}`).join('\n')}
    <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png" />
    <link rel="apple-touch-icon" href="/icon-512.png" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Mimic" />
    <meta property="og:locale" content="${info(code).og}" />
    <meta property="og:url" content="${abs(home(code))}" />
    <meta property="og:title" content="${esc(w.homeTitle)}" />
    <meta property="og:description" content="${esc(w.homeDescription)}" />
    <meta property="og:image" content="${SITE}/og.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(`Mimic: ${tagline}`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${SITE}/og.png" />
    <script type="application/ld+json">${JSON.stringify(app).replaceAll('<', '\\u003c')}</script>
  </head>
  <body>
    <!-- What the gallery's first line says, so the page reads before the app starts (and to crawlers that do not run it). React replaces it. -->
    <div id="root"><div class="gallery"><div class="g-header g-boot"><h1 class="g-mark">Mimic</h1><p class="g-tagline">${esc(tagline)}</p></div></div></div>
    <noscript>
      <div class="g-noscript">
        <p>${esc(w.homeDescription)}</p>
        <p><a href="${genPath(code)}">${esc(w.generators)}</a> · <a href="https://github.com/omniomo/mimic">GitHub</a> · <a href="${toolsHome(code)}">${esc(w.made)}</a></p>
      </div>
    </noscript>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
}

// ---------------------------------------------------------------- write
const write = (base, rel, html) => { const f = join(base, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html) }
const pages = []
for (const code of CODES) {
  write(ROOT, code === 'en' ? 'index.html' : `${code}/index.html`, homePage(code)); pages.push(abs(home(code)))
  write(PUBLIC, `${genPath(code).slice(1)}index.html`, indexPage(code)); pages.push(abs(genPath(code)))
  for (const app of APPS) { write(PUBLIC, `${genPath(code, app.slug).slice(1)}index.html`, appPage(app, code)); pages.push(abs(genPath(code, app.slug))) }
}
writeFileSync(join(PUBLIC, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(loc => `  <url><loc>${loc}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`)
console.log(`wrote ${pages.length} pages (${CODES.length} languages) and public/sitemap.xml`)
