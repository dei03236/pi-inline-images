import { constants } from "node:fs";
import { open, lstat, realpath, mkdir, link, unlink } from "node:fs/promises";
import { resolve, join, isAbsolute } from "node:path";
import { randomUUID } from "node:crypto";
import { MAX_BYTES, inspectImage, parseRecord, type ImageRecord } from "./image-contract.js";
export async function readImage(path: string) {
  const f = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = await f.stat();
    if (!stat.isFile() || stat.size > MAX_BYTES) throw new Error("Not a regular image file or exceeds 20 MiB.");
    const data = Buffer.alloc(Math.min(stat.size + 1, MAX_BYTES + 1));
    let n = 0;
    while (n < data.length) { const r = await f.read(data,n,data.length-n,null); if (!r.bytesRead) break; n += r.bytesRead; }
    const bytes = data.subarray(0,n);
    return {bytes, info: inspectImage(bytes)};
  } finally { await f.close(); }
}
async function imageDirectory(root: string) {
  if (!isAbsolute(root)) throw new Error("Invalid originating folder.");
  const dir = join(root,"__images__");
  if ((await lstat(dir)).isSymbolicLink() || resolve(await realpath(dir)) !== join(await realpath(root),"__images__"))
    throw new Error("Linked image directory is unsupported.");
  return dir;
}
export async function saveImage(root: string, bytes: Buffer, caption?: string): Promise<ImageRecord> {
  const info = inspectImage(bytes);
  if (!isAbsolute(root)) throw new Error("Invalid originating folder.");
  await mkdir(join(root,"__images__"),{recursive:true});
  const dir = await imageDirectory(root);
  const name = randomUUID() + (info.mime === "image/png" ? ".png" : ".jpg");
  const temp = join(dir,"." + randomUUID() + ".tmp"), target = join(dir,name);
  const f = await open(temp,"wx");
  try {
    try { await f.writeFile(bytes); await f.sync(); } finally { await f.close(); }
    await link(temp,target);
  } finally { await unlink(temp).catch(()=>{}); }
  return {...info,version:1,state:"saved",root,path:"__images__/"+name,...(caption ? {caption}: {})};
}
export async function restoreImage(value: unknown) {
  const r = parseRecord(value);
  if (!r || r.state !== "saved") throw new Error("Saved image reference is invalid or unavailable.");
  const dir = await imageDirectory(r.root), target = join(dir,r.path.slice("__images__/".length));
  const before = await lstat(target);
  if (!before.isFile() || before.isSymbolicLink() || resolve(await realpath(target)) !== target)
    throw new Error("Unsafe saved image reference.");
  const result = await readImage(target);
  if (result.info.mime !== r.mime || result.info.width !== r.width || result.info.height !== r.height)
    throw new Error("Saved image no longer matches its reference.");
  return result;
}
