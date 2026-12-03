import { it,expect,vi,afterEach } from "vitest";
import { mkdtemp,mkdir,writeFile,readFile,readdir,rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createPng } from "./helpers/png.js";
const uuid=vi.hoisted(()=>vi.fn());
vi.mock("node:crypto",()=>({randomUUID:uuid}));
import { saveImage } from "../src/image-store.js";
const name="11111111-1111-4111-8111-111111111111",temp="22222222-2222-4222-8222-222222222222";
const roots:string[]=[];
afterEach(async()=>{uuid.mockReset();await Promise.all(roots.splice(0).map(p=>rm(p,{recursive:true,force:true})));});
async function setup(){const root=await mkdtemp(join(tmpdir(),"inline-collision-"));roots.push(root);await mkdir(join(root,"__images__"));uuid.mockReturnValueOnce(name).mockReturnValueOnce(temp);return root;}
it("does not delete another operation's temporary file on exclusive-create collision",async()=>{
 const root=await setup(),path=join(root,"__images__","."+temp+".tmp");
 await writeFile(path,"another operation");
 await expect(saveImage(root,createPng())).rejects.toThrow();
 expect(await readFile(path,"utf8")).toBe("another operation");
 expect(await readdir(join(root,"__images__"))).toEqual(["."+temp+".tmp"]);
});
it("never overwrites a published image and removes only its owned temporary file",async()=>{
 const root=await setup(),path=join(root,"__images__",name+".png");
 await writeFile(path,"existing saved image");
 await expect(saveImage(root,createPng())).rejects.toThrow();
 expect(await readFile(path,"utf8")).toBe("existing saved image");
 expect(await readdir(join(root,"__images__"))).toEqual([name+".png"]);
});
