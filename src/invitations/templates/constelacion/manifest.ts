import type { TemplateManifest } from "../../types";

export const manifest: TemplateManifest = {
  key: "constelacion",
  name: "Constelación",
  description: {
    es: "Nocturno: un cielo estrellado y una constelación única que une los dos nombres.",
    en: "Night sky: a field of stars and a one-of-a-kind constellation joining both names.",
    pt: "Noturno: um céu estrelado e uma constelação única que une os dois nomes.",
    it: "Notturno: un cielo stellato e una costellazione unica che unisce i due nomi.",
    zh: "夜空风格：满天繁星，一个独有的星座连接两个名字。",
  },
  // Fondo oscuro: las estrellas y los botones usan `accent`.
  palettes: [
    {
      key: "midnight",
      name: { es: "Medianoche y oro", en: "Midnight and gold", pt: "Meia-noite e ouro", it: "Mezzanotte e oro", zh: "午夜与金" },
      colors: {
        paper: "#161c42",
        ink: "#f3efe4",
        accent: "#f3d48a",
        onAccent: "#1b2149",
        soft: "#29316a",
        line: "#8c93c4",
        metal: "#6b4a12",
      },
    },
    {
      key: "plum",
      name: { es: "Ciruela y rosa", en: "Plum and rose", pt: "Ameixa e rosa", it: "Prugna e rosa", zh: "李紫与玫瑰" },
      colors: {
        paper: "#34163c",
        ink: "#f9ecf0",
        accent: "#f7b9c4",
        onAccent: "#3b1a44",
        soft: "#522a5d",
        line: "#b28cbb",
        metal: "#7c2544",
      },
    },
    {
      key: "lagoon",
      name: { es: "Laguna y menta", en: "Lagoon and mint", pt: "Lagoa e menta", it: "Laguna e menta", zh: "湖水与薄荷" },
      colors: {
        paper: "#0c3440",
        ink: "#eaf6f3",
        accent: "#a9e6cf",
        onAccent: "#0c3440",
        soft: "#174d5b",
        line: "#7fb0b8",
        metal: "#14594a",
      },
    },
  ],
};
