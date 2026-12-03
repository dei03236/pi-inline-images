export const MAX_BYTES = 20 * 1024 * 1024;
export const MAX_PIXELS = 25_000_000;
export type ImageInfo = { mime: "image/png" | "image/jpeg"; width: number; height: number };
export type ImageRecord = ImageInfo & { version: 1; caption?: string } & (
  { state: "saved"; root: string; path: string } |
  { state: "live-only"; key: string }
);
export function inspectImage(b: Buffer): ImageInfo {
  if (b.length > MAX_BYTES) throw new Error("Image exceeds 20 MiB.");
  let width = 0, height = 0, mime: ImageInfo["mime"];
  if (b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    mime = "image/png";
    let p = 8, ended = false;
    while (p + 12 <= b.length) {
      const n = b.readUInt32BE(p), tag = b.toString("ascii", p + 4, p + 8);
      if (n > b.length - p - 12) throw new Error("Truncated PNG.");
      if (p === 8 && (tag !== "IHDR" || n !== 13)) throw new Error("Invalid PNG header.");
      if (tag === "IHDR") { if (p !== 8) throw new Error("Duplicate PNG header."); width = b.readUInt32BE(p+8); height = b.readUInt32BE(p+12); }
      if (tag === "acTL") throw new Error("APNG is unsupported; convert to a still PNG.");
      p += n + 12;
      if (tag === "IEND") { ended = true; break; }
    }
    if (!ended) throw new Error("Truncated PNG.");
  } else if (b[0] === 255 && b[1] === 216) {
    mime = "image/jpeg";
    let p = 2;
    while (p < b.length) {
      if (b[p++] !== 255) throw new Error("Invalid JPEG marker.");
      while (b[p] === 255) p++;
      const marker = b[p++];
      if (marker === undefined || marker === 218 || marker === 217) break;
      if (marker === 1 || (marker >= 208 && marker <= 215)) continue;
      if (p + 2 > b.length) throw new Error("Truncated JPEG.");
      const n = b.readUInt16BE(p);
      if (n < 2 || p + n > b.length) throw new Error("Invalid JPEG segment.");
      if ([192,193,194].includes(marker)) {
        if (n < 8) throw new Error("Invalid JPEG frame.");
        height = b.readUInt16BE(p+3); width = b.readUInt16BE(p+5);
      }
      p += n;
    }
  } else throw new Error("Use a still PNG or JPEG; other formats are unsupported.");
  if (!width || !height || width * height > MAX_PIXELS) throw new Error("Invalid dimensions or image exceeds 25 megapixels.");
  return { mime, width, height };
}
export function parseRecord(value: unknown): ImageRecord | undefined {
  if (!value || typeof value !== "object") return;
  const r = value as Record<string, unknown>;
  if (r.version !== 1 || !["image/png","image/jpeg"].includes(String(r.mime))) return;
  if (!Number.isInteger(r.width) || !Number.isInteger(r.height) ||
      Number(r.width) <= 0 || Number(r.height) <= 0 || Number(r.width)*Number(r.height)>MAX_PIXELS) return;
  if (r.caption !== undefined && (typeof r.caption !== "string" || r.caption.length > 2000)) return;
  const base = { version: 1 as const, mime: r.mime as ImageInfo["mime"], width: Number(r.width), height: Number(r.height), ...(r.caption === undefined ? {} : {caption: r.caption as string}) };
  if (r.state === "saved" && typeof r.root === "string" && typeof r.path === "string" &&
      /^__images__\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(png|jpg)$/.test(r.path) &&
      r.path.endsWith(r.mime === "image/png" ? ".png" : ".jpg"))
    return {...base, state: "saved", root: r.root, path: r.path};
  if (r.state === "live-only" && typeof r.key === "string" && /^[0-9a-f-]{36}$/.test(r.key))
    return {...base, state:"live-only", key:r.key};
}
