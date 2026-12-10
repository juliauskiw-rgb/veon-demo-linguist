// All content facts come from veon/client.json (company.products_services, contacts, socials; C-005, C-007, C-011, C-017, C-021).
// Prices are per person for one 60-minute lesson, as published on the current site (R-UX-06: the client confirms).

export const contacts = {
  telegram: "https://t.me/Linguist_online",
  telegramHandle: "@Linguist_online",
  phoneHref: "tel:+380980951800",
  phone: "+38 (098) 095-18-00",
  email: "office@linguist.lviv.ua",
  emailHref: "mailto:office@linguist.lviv.ua",
  instagram: "https://www.instagram.com/linguistgroup/",
  instagramHandle: "@linguistgroup",
} as const;

export const FUTURE = "Розділ у розробці";

export type LangId = "en" | "es" | "ja" | "ar";
export type ColId = "solo" | "duo" | "group";

export interface Variant { id: string; name: string; price: number; note?: string; }
export interface Column { id: ColId; title: string; people: string; price: number; variants: Variant[]; }
export interface Language {
  id: LangId;
  name: string;          // Ukrainian name
  hello: string;         // greeting in the language's own script
  dir?: "rtl";
  columns: Column[];
}

export const languages: Language[] = [
  {
    id: "en", name: "Англійська", hello: "Hello",
    columns: [
      { id: "solo", title: "Один на один", people: "1 учень", price: 610, variants: [
        { id: "pro", name: "PRO", price: 800 },
        { id: "kids", name: "Для дітей", price: 380 },
        { id: "exam", name: "НМТ, IELTS, TOEFL, FCE та ін.", price: 800 },
      ] },
      { id: "duo", title: "Удвох", people: "2 учні", price: 400, variants: [
        { id: "duo-pro", name: "PRO", price: 450 },
      ] },
      { id: "group", title: "Міні-група", people: "3–4 учні", price: 375, variants: [
        { id: "group-pro", name: "PRO", price: 375 },
      ], },
    ],
  },
  {
    id: "es", name: "Іспанська", hello: "¡Hola!",
    columns: [
      { id: "solo", title: "Один на один", people: "1 учень", price: 610, variants: [] },
      { id: "duo", title: "Удвох", people: "2 учні", price: 400, variants: [] },
    ],
  },
  {
    id: "ja", name: "Японська", hello: "こんにちは",
    columns: [
      { id: "solo", title: "Один на один", people: "1 учень", price: 670, variants: [] },
      { id: "duo", title: "Удвох", people: "2 учні", price: 500, variants: [] },
    ],
  },
  {
    id: "ar", name: "Арабська", hello: "مرحبا", dir: "rtl",
    columns: [
      { id: "solo", title: "Один на один", people: "1 учень", price: 750, variants: [] },
      { id: "duo", title: "Удвох", people: "2 учні", price: 500, variants: [] },
    ],
  },
];

/** Highest price drawn on the stairs: bar height = price / PRICE_MAX. */
export const PRICE_MAX = 800;

export const goals = [
  { text: "англійська для себе", hint: "Один на один або PRO, курс і час під вас", lang: "en", col: "solo", variant: "" },
  { text: "заняття для дитини", hint: "Індивідуальні уроки англійської для дітей", lang: "en", col: "solo", variant: "kids" },
  { text: "підготовка до НМТ, IELTS, TOEFL, FCE", hint: "Окремий курс під ваш іспит", lang: "en", col: "solo", variant: "exam" },
  { text: "дешевше, разом з кимось", hint: "Удвох або в міні-групі 3–4 людини", lang: "en", col: "duo group", variant: "" },
  { text: "переклад документа", hint: "Документи, сайти й тексти, нотаріальне засвідчення", lang: "", col: "", variant: "" },
] as const;

export const levels = ["Beginner", "Elementary", "Pre-Intermediate", "Intermediate", "Upper-Intermediate", "Advanced"];

export const clubs = ["Speaking Club", "Movie Night", "Grammar Lab", "Board Games"];
