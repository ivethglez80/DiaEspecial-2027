const MAX_SIDE = 1600;

/**
 * Achica la foto en el navegador antes de subirla: ahorra datos y le quita
 * la información oculta de la cámara, como la ubicación.
 */
export async function shrinkImage(file: File, { maxSide = MAX_SIDE, isTransparent = false } = {}) {
  const source = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Sin canvas");
  // JPEG no tiene transparencia: sin esto, el fondo de un PNG queda negro.
  if (!isTransparent) {
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  source.close();
  const blob = await new Promise<Blob | null>((done) =>
    canvas.toBlob(done, isTransparent ? "image/png" : "image/jpeg", 0.82),
  );
  if (!blob) throw new Error("No se pudo convertir");
  return { blob, width: canvas.width, height: canvas.height };
}
