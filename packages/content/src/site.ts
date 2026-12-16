import type { Profile } from './types';

/**
 * Public profile data. Only information that is already public may live here
 * (source: the public GitHub profile README and repository descriptions).
 */
export const profile: Profile = {
  name: 'Abduroziq',
  fullName: 'Jabborov Abduroziq',
  email: 'hello@abduroziq.uz',
  role: { en: 'Product Engineer', uz: 'Product Engineer' },
  tagline: 'Think beyond limits.',
  location: {
    city: { en: 'Tashkent', uz: 'Toshkent' },
    country: { en: 'Uzbekistan', uz: "O'zbekiston" },
    lat: 41.2995,
    lon: 69.2401,
    timeZone: 'Asia/Tashkent',
  },
  sentence: {
    en: [
      { kind: 'text', value: "I'm Abduroziq" },
      { kind: 'capsule' },
      { kind: 'text', value: ', a product engineer' },
      // The no-break space keeps "of it" together, so the line never ends on a lone "it".
      {
        kind: 'text',
        value: ' who designs a product and builds every layer of\u00a0it.',
        quiet: true,
      },
    ],
    uz: [
      { kind: 'text', value: 'Men Abduroziq' },
      { kind: 'capsule' },
      { kind: 'text', value: ', product engineerman:' },
      {
        kind: 'text',
        value: " mahsulotni loyihalayman va uning har bir qatlamini o'zim quraman.",
        quiet: true,
      },
    ],
  },
  summary: {
    en: 'I design products and build every layer of them.',
    uz: 'Mahsulotlarni loyihalayman va ularning har bir qatlamini quraman.',
  },
  aboutPost: 'site-with-agents',
  about: {
    en: [
      [
        { text: "I'm a " },
        { text: 'product engineer from Tashkent', strong: true },
        { text: '. I ' },
        { text: 'design a product and build every layer of it', strong: true },
        {
          text: ': interfaces, web apps, backends, infrastructure, Telegram bots and, lately, iOS. Right now I run the engineering of ',
        },
        { text: 'Payzone', strong: true },
        { text: ' and build ' },
        { text: 'TAVRYN', strong: true },
        {
          text: ', a calm planner for iOS, in SwiftUI. I am open to interesting product collaborations.',
        },
      ],
      [
        { text: 'I ' },
        { text: 'use AI agents actively', strong: true },
        { text: ', but ' },
        { text: 'I am not a vibe coder', strong: true },
        { text: '. ' },
        { text: 'I decide, they build', strong: true },
        { text: ': the architecture, the plan and the yes before each release are mine. ' },
        { text: 'Whether a screen is good and the motion feels right, ' },
        { text: 'I still judge myself', strong: true },
        { text: '.' },
      ],
      [
        { text: 'Here I write in ' },
        { text: 'English and Uzbek', strong: true },
        {
          text: ' about how this work actually goes: what broke, where the agents got it wrong, what I would do differently. If you are a developer in Uzbekistan, ',
        },
        { text: 'this is written for you first', strong: true },
        { text: '.' },
      ],
    ],
    uz: [
      [
        { text: 'Men toshkentlik ' },
        { text: 'product engineerman', strong: true },
        { text: '. ' },
        { text: 'Mahsulotni loyihalayman va uning har bir qatlamini quraman', strong: true },
        {
          text: ": interfeys, veb-ilovalar, backend, infratuzilma, Telegram botlar va so'nggi paytda iOS. Hozir ",
        },
        { text: 'Payzone', strong: true },
        { text: "'ning muhandislik ishini yuritaman va iOS uchun sokin rejalashtirgich " },
        { text: 'TAVRYN', strong: true },
        { text: "'ni SwiftUI'da quryapman. Qiziqarli mahsulotlar ustida hamkorlikka ochiqman." },
      ],
      [
        { text: 'AI agentlardan faol foydalanaman', strong: true },
        { text: ', lekin ' },
        { text: 'vibe coder emasman', strong: true },
        { text: '. ' },
        { text: 'Men hal qilaman, ular quradi', strong: true },
        { text: ': arxitektura, reja va har bir relizdan oldingi “ha” menda. ' },
        { text: "Ekran yaxshi chiqdimi, harakat to'g'ri seziladimi, " },
        { text: "buni hali ham o'zim baholayman", strong: true },
        { text: '.' },
      ],
      [
        { text: 'Bu yerda ' },
        { text: "o'zbek va ingliz tillarida", strong: true },
        {
          text: " bu ish aslida qanday ketayotgani haqida yozaman: nima buzildi, agentlar qayerda adashdi, qayta qilsam nimani boshqacha qilardim. Agar siz o'zbek dasturchisi bo'lsangiz, ",
        },
        { text: 'bu yozuvlar avvalo siz uchun', strong: true },
        { text: '.' },
      ],
    ],
  },
  facts: [
    {
      id: 'role',
      label: { en: 'Role', uz: 'Kasb' },
      value: { en: 'Product Engineer', uz: 'Product Engineer' },
    },
    {
      id: 'based',
      label: { en: 'Based in', uz: 'Joylashuv' },
      value: { en: 'Tashkent, Uzbekistan', uz: "Toshkent, O'zbekiston" },
    },
    {
      id: 'focus',
      label: { en: 'Focus', uz: "Yo'nalish" },
      value: {
        en: 'Product design, web, backend, iOS',
        uz: 'Mahsulot dizayni, veb, backend, iOS',
      },
    },
    {
      id: 'stack',
      label: { en: 'Stack', uz: 'Texnologiyalar' },
      value: {
        en: 'Next.js, FastAPI, NestJS, Kubernetes, SwiftUI, Claude Code',
        uz: 'Next.js, FastAPI, NestJS, Kubernetes, SwiftUI, Claude Code',
      },
    },
    {
      id: 'now',
      label: { en: 'Now', uz: 'Hozir' },
      value: { en: 'Payzone, TAVRYN', uz: 'Payzone, TAVRYN' },
    },
  ],
  agentTag: 'AI agent',
  desk: {
    stickyNote: 'Think beyond limits.',
    polaroidCaption: 'Tashkent, UZ',
    pialaNote: { en: 'click to refill', uz: 'bosing, choy quyiladi' },
  },
  socials: [
    { id: 'github', label: 'GitHub', handle: 'blogchik', href: 'https://github.com/blogchik' },
    {
      id: 'telegram',
      label: 'Telegram',
      handle: 'JabborovAbduroziq',
      href: 'https://t.me/JabborovAbduroziq',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'jabborovabduroziq',
      href: 'https://linkedin.com/in/jabborovabduroziq',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: 'jabborov.abduroziq',
      href: 'https://instagram.com/jabborov.abduroziq',
    },
  ],
};
