import type { TemplateManifest } from "../../types";

export const manifest: TemplateManifest = {
  key: "minimal",
  name: "Encuentro",
  description: {
    es: "Minimalista: letras grandes y dos círculos de color que se juntan.",
    en: "Minimalist: large type and two circles of color that come together.",
    pt: "Minimalista: letras grandes e dois círculos de cor que se encontram.",
    it: "Minimalista: caratteri grandi e due cerchi di colore che si uniscono.",
    zh: "极简风格：大号文字，两个彩色圆形相遇。",
  },
  // Los dos círculos usan `soft` y `metal`.
  palettes: [
    {
      key: "coral",
      name: { es: "Coral y lila", en: "Coral and lilac", pt: "Coral e lilás", it: "Corallo e lilla", zh: "珊瑚与淡紫" },
      colors: {
        paper: "#ffffff",
        ink: "#341d47",
        accent: "#341d47",
        onAccent: "#ffffff",
        soft: "#ffb29b",
        line: "#a597b3",
        metal: "#bab5f6",
      },
    },
    {
      key: "lemon",
      name: { es: "Limón y mar", en: "Lemon and sea", pt: "Limão e mar", it: "Limone e mare", zh: "柠檬与海" },
      colors: {
        paper: "#ffffff",
        ink: "#0f3747",
        accent: "#0f3747",
        onAccent: "#ffffff",
        soft: "#f8e272",
        line: "#8aa3ad",
        metal: "#91cfec",
      },
    },
    {
      key: "mint",
      name: { es: "Rosa y menta", en: "Pink and mint", pt: "Rosa e menta", it: "Rosa e menta", zh: "粉红与薄荷" },
      colors: {
        paper: "#ffffff",
        ink: "#1b3b33",
        accent: "#1b3b33",
        onAccent: "#ffffff",
        soft: "#fbb7d0",
        line: "#8fa69f",
        metal: "#9fdfc2",
      },
    },
  ],
};
