/**
 * Shrinks a phone photo before upload so pages stay fast on mobile data:
 * longest side 900px, WebP (or JPEG where WebP isn't supported), about 60–120 KB.
 */
export async function compressPhoto(file: File, maxSide = 900, quality = 0.78): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("শুধু ছবি দেওয়া যাবে।");
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const toBlob = (type: string) => new Promise<Blob | null>((res) => canvas.toBlob(res, type, quality));
  const webp = await toBlob("image/webp");
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await toBlob("image/jpeg");
  if (!jpeg) throw new Error("ছবি ছোট করা গেল না।");
  return jpeg;
}
