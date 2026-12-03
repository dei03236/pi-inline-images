import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { open, lstat } from "node:fs/promises";
import { join } from "node:path";
const run = promisify(execFile);
const rule = "/__images__/";
export async function ensureImageIgnore(root: string): Promise<string | undefined> {
  const git = async (args: string[]) => run("git",["-C",root,...args],{timeout:3000,maxBuffer:65536,windowsHide:true});
  try { await git(["rev-parse","--show-toplevel"]); } catch { return; }
  try {
    try { await git(["check-ignore","-q","--","__images__/pi-inline-images-probe.png"]); return; } catch {}
    const path = join(root,".gitignore");
    let exists = true;
    try { if ((await lstat(path)).isSymbolicLink()) throw new Error("linked ignore file"); }
    catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") exists = false; else throw e; }
    const f = await open(path, exists ? "r+" : "wx");
    try {
      const before = await f.stat();
      if (!before.isFile() || before.size > 1024*1024) throw new Error("unsafe ignore file");
      const bytes = Buffer.alloc(before.size);
      let offset = 0;
      while (offset < bytes.length) {
        const {bytesRead} = await f.read(bytes,offset,bytes.length-offset,offset);
        if (!bytesRead) throw new Error("ignore file changed");
        offset += bytesRead;
      }
      if (bytes.includes(0)) throw new Error("unsupported ignore encoding");
      const current = await lstat(path), after = await f.stat();
      if (current.isSymbolicLink() || current.ino !== before.ino || current.dev !== before.dev ||
          after.size !== before.size || after.mtimeMs !== before.mtimeMs)
        throw new Error("ignore file changed");
      const newline = bytes.includes(Buffer.from("\r\n")) ? "\r\n" : process.platform === "win32" ? "\r\n" : "\n";
      const prefix = bytes.length && bytes[bytes.length-1] !== 10 ? newline : "";
      const addition = Buffer.from(prefix+rule+newline);
      // Positioned write preserves existing bytes. Best effort only: no promise
      // against another writer replacing/truncating the file after the check.
      let written = 0;
      while (written < addition.length) {
        const r = await f.write(addition,written,addition.length-written,before.size+written);
        if (!r.bytesWritten) throw new Error("ignore write failed");
        written += r.bytesWritten;
      }
    } finally { await f.close(); }
    await git(["check-ignore","-q","--","__images__/pi-inline-images-probe.png"]);
  } catch { return "Could not safely ignore images. Add /__images__/ to the starting folder's .gitignore manually. Already tracked images are not untracked."; }
}
