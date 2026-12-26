import type { TemplateManifest } from "../../types";

export const manifest: TemplateManifest = {
  key: "nikole",
  name: "Nikole",
  description: {
    es: "Clásico: sobre con sello de lacre, lirios dibujados y papel texturado.",
    en: "Classic: a wax-sealed envelope, hand-drawn lilies and textured paper.",
    pt: "Clássico: envelope com lacre, lírios desenhados e papel texturizado.",
    it: "Classico: busta con ceralacca, gigli disegnati e carta materica.",
    zh: "经典风格：火漆信封、手绘百合与纹理纸张。",
  },
  palettes: [
    {
      key: "bordo",
      name: { es: "Bordó", en: "Burgundy", pt: "Bordô", it: "Bordeaux", zh: "酒红" },
      colors: {
        paper: "#f0eeec",
        ink: "#6b3644",
        accent: "#7b4251",
        onAccent: "#fbeee6",
        soft: "#ecd0c8",
        line: "#b89a8d",
        metal: "#f2cf63",
      },
    },
    {
      key: "olive",
      name: { es: "Oliva", en: "Olive", pt: "Oliva", it: "Oliva", zh: "橄榄绿" },
      colors: {
        paper: "#eff0ea",
        ink: "#2f4226",
        accent: "#3a4f30",
        onAccent: "#f3f4e8",
        soft: "#d5dcc6",
        line: "#9aa688",
        metal: "#e6c766",
      },
    },
    {
      key: "night",
      name: { es: "Azul noche", en: "Night blue", pt: "Azul-noite", it: "Blu notte", zh: "夜蓝" },
      colors: {
        paper: "#eef0f3",
        ink: "#2b3a57",
        accent: "#2f4166",
        onAccent: "#eef2f8",
        soft: "#d0d9e6",
        line: "#94a3ba",
        metal: "#e8cf86",
      },
    },
  ],
};
