import { it,expect,afterEach } from "vitest";
import { mkdtemp,rm,writeFile,readFile,readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { ensureImageIgnore } from "../src/git-ignore.js";
const roots:string[]=[];
async function root(git=true) {const p=await mkdtemp(join(tmpdir(),"inline-ignore-test-"));roots.push(p);if(git)execFileSync("git",["init","--quiet",p]);return p;}
afterEach(async()=>{await Promise.all(roots.splice(0).map(p=>rm(p,{recursive:true,force:true})));});
it("leaves non-Git folders untouched",async()=>{const p=await root(false);expect(await ensureImageIgnore(p)).toBeUndefined();expect(await readdir(p)).toEqual([]);});
it("appends without changing existing bytes and is idempotent",async()=>{
 const p=await root(),file=join(p,".gitignore"),prefix=Buffer.from("# existing\r\nother");
 await writeFile(file,prefix); expect(await ensureImageIgnore(p)).toBeUndefined();
 const bytes=await readFile(file); expect(bytes.subarray(0,prefix.length)).toEqual(prefix);
 expect(bytes.toString()).toBe("# existing\r\nother\r\n/__images__/\r\n");
 await ensureImageIgnore(p); expect(await readFile(file)).toEqual(bytes);
});
it("creates an ignore file only when needed",async()=>{
 const p=await root();expect(await ensureImageIgnore(p)).toBeUndefined();
 expect((await readFile(join(p,".gitignore"),"utf8")).trim()).toBe("/__images__/");
});
it("preserves unsupported encodings and returns a warning",async()=>{
 const p=await root(),file=join(p,".gitignore"),original=Buffer.from([255,254,35,0]);
 await writeFile(file,original);expect(await ensureImageIgnore(p)).toContain("manually");
 expect(await readFile(file)).toEqual(original);
});
