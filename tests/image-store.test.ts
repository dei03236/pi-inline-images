import { it,expect,afterEach } from "vitest";
import { realpath,mkdtemp,rm,readdir,readFile,writeFile,mkdir,symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { saveImage,restoreImage } from "../src/image-store.js";
const roots: string[] = [];
async function root() { const p = await realpath(await mkdtemp(join(tmpdir(),"inline-images-test-"))); roots.push(p); return p; }
afterEach(async()=>{ await Promise.all(roots.splice(0).map(p=>rm(p,{recursive:true,force:true}))); });
function png() {
 const b = Buffer.alloc(45); Buffer.from([137,80,78,71,13,10,26,10]).copy(b);
 b.writeUInt32BE(13,8); b.write("IHDR",12); b.writeUInt32BE(4,16); b.writeUInt32BE(4,20); b.write("IEND",37); return b;
}
it("saves complete unchanged bytes and restores the original folder",async()=>{
 const p = await root(), bytes = png(), r = await saveImage(p,bytes);
 expect((await restoreImage(JSON.parse(JSON.stringify(r)))).bytes).toEqual(bytes);
 expect(await readdir(join(p,"__images__"))).toHaveLength(1);
 expect(JSON.stringify(r)).not.toContain(bytes.toString("base64"));
});
it("handles concurrent publication without collisions or temporary leftovers",async()=>{
 const p=await root(); const results=await Promise.all(Array.from({length:8},()=>saveImage(p,png())));
 expect(new Set(results.map(r=>r.state==="saved"&&r.path)).size).toBe(8);
 expect(await readdir(join(p,"__images__"))).toHaveLength(8);
});
it("does not create storage for invalid input",async()=>{
 const p=await root(); await expect(saveImage(p,Buffer.from("bad"))).rejects.toThrow();
 expect(await readdir(p)).toEqual([]);
});
it("rejects traversal before reading and never creates missing replay storage",async()=>{
 const p=await root();
 await expect(restoreImage({version:1,state:"saved",root:p,path:"../x",mime:"image/png",width:4,height:4})).rejects.toThrow();
 expect(await readdir(p)).toEqual([]);
});
it("detects changed dimensions and missing files",async()=>{
 const p=await root(),r=await saveImage(p,png()); if(r.state!=="saved") throw Error();
 const file=join(p,r.path); const b=await readFile(file); b.writeUInt32BE(5,16); await writeFile(file,b);
 await expect(restoreImage(r)).rejects.toThrow("no longer matches");
 await rm(file); await expect(restoreImage(r)).rejects.toThrow();
});


it("rejects linked image directories without writing outside the root",async(ctx)=>{
 const p=await root(),outside=await root();
 try{await symlink(outside,join(p,"__images__"),process.platform==="win32"?"junction":"dir");}
 catch(e){if(["EPERM","EACCES","ENOTSUP"].includes((e as NodeJS.ErrnoException).code??"")){ctx.skip();return;}throw e;}
 await expect(saveImage(p,png())).rejects.toThrow("Linked image directory");
 expect(await readdir(outside)).toEqual([]);
});
it("rejects symlinked saved image files",async(ctx)=>{
 const p=await root(),outside=await root(),record=await saveImage(p,png());
 if(record.state!=="saved")throw Error();
 const target=join(p,record.path),external=join(outside,"image.png");
 await writeFile(external,png());await rm(target);
 try{await symlink(external,target,"file");}
 catch(e){if(["EPERM","EACCES","ENOTSUP"].includes((e as NodeJS.ErrnoException).code??"")){ctx.skip();return;}throw e;}
 await expect(restoreImage(record)).rejects.toThrow("Unsafe saved image reference");
 expect(await readFile(external)).toEqual(png());
});
it("restoration of a missing originating folder does not recreate it",async()=>{
 const p=await root(),record=await saveImage(p,png());
 await rm(p,{recursive:true});
 await expect(restoreImage(record)).rejects.toThrow();
 await expect(readdir(p)).rejects.toThrow();
});
