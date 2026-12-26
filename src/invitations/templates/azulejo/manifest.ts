import type { TemplateManifest } from "../../types";

export const manifest: TemplateManifest = {
  key: "azulejo",
  name: "Azulejo",
  description: {
    es: "Mediterráneo: un patio de cerámica pintada que se abre en dos, con arcos y colores vivos.",
    en: "Mediterranean: a painted-tile courtyard that opens in two, with arches and bright colors.",
    pt: "Mediterrâneo: um pátio de azulejos pintados que se abre em dois, com arcos e cores vivas.",
    it: "Mediterraneo: un cortile di maioliche dipinte che si apre in due, con archi e colori vivaci.",
    zh: "地中海风格：手绘瓷砖庭院向两侧打开，拱门与明亮色彩。",
  },
  // La cerámica usa `accent`, `metal` y `soft` sobre `paper`.
  palettes: [
    {
      key: "cobalt",
      name: { es: "Cobalto y limón", en: "Cobalt and lemon", pt: "Cobalto e limão", it: "Cobalto e limone", zh: "钴蓝与柠檬" },
      colors: {
        paper: "#f8fafc",
        ink: "#17305f",
        accent: "#1e4c9f",
        onAccent: "#ffffff",
        soft: "#c9dcf2",
        line: "#768eb5",
        metal: "#f7c53b",
      },
    },
    {
      key: "patio",
      name: { es: "Verde y naranja", en: "Green and orange", pt: "Verde e laranja", it: "Verde e arancio", zh: "绿与橙" },
      colors: {
        paper: "#fafcf9",
        ink: "#123f35",
        accent: "#17604f",
        onAccent: "#ffffff",
        soft: "#cfe6d3",
        line: "#6f9487",
        metal: "#ffa552",
      },
    },
    {
      key: "granada",
      name: { es: "Granada y celeste", en: "Pomegranate and sky", pt: "Romã e celeste", it: "Melograno e celeste", zh: "石榴红与天蓝" },
      colors: {
        paper: "#fdfafb",
        ink: "#5b1830",
        accent: "#99213f",
        onAccent: "#ffffff",
        soft: "#f7ced3",
        line: "#b07b8a",
        metal: "#a5dcef",
      },
    },
  ],
};
