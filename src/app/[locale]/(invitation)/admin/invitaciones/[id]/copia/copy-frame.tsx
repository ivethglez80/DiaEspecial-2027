"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { primaryButton } from "@/components/styles";

const WIDTH = 480;
/** Un PDF no admite páginas más altas (14.400 puntos). Si no entra, sigue en otra. */
const MAX_HEIGHT = 19_000;

/** Abre todo, espera las imágenes y arma una sola página del alto justo. */
export function CopyFrame({ children }: { children: ReactNode }) {
  const t = useTranslations("Admin.copy");
  const frame = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let isCurrent = true;
    const prepare = async () => {
      for (const details of element.querySelectorAll("details")) details.open = true;
      const images = [...element.querySelectorAll("img")];
      for (const image of images) image.loading = "eager";
      // Si una imagen ya no está, la copia sale igual.
      await Promise.allSettled([document.fonts.ready, ...images.map((image) => image.decode())]);
      if (isCurrent) setHeight(Math.min(Math.ceil(element.getBoundingClientRect().height), MAX_HEIGHT));
    };
    void prepare();
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <>
      {height !== null && <style>{`@page { size: ${WIDTH}px ${height}px; margin: 0; }`}</style>}
      <div className="mx-auto max-w-[480px] space-y-3 px-6 py-6 print:hidden">
        <button type="button" disabled={height === null} onClick={() => window.print()} className={primaryButton}>
          {height === null ? t("loading") : t("save")}
        </button>
        <p>{t("help")}</p>
      </div>
      <div ref={frame} className="inv-copy">
        {children}
      </div>
    </>
  );
}
