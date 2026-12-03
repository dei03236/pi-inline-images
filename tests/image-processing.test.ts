import { it,expect } from "vitest";
import { ImageQueue } from "../src/image-processing.js";
it("runs one job at a time and deduplicates pending work",async()=>{
 const q=new ImageQueue<number>(), order:number[]=[];
 let release!:()=>void;
 const gate=new Promise<void>(r=>release=r);
 const a=q.submit("a",async()=>{order.push(1);await gate;return 1;});
 const duplicate=q.submit("a",async()=>99);
 expect(duplicate).toBe(a);
 const b=q.submit("b",async()=>{order.push(2);return 2;});
 await Promise.resolve();expect(order).toEqual([1]);release();
 expect(await Promise.all([a,b])).toEqual([1,2]);expect(order).toEqual([1,2]);q.close();
});
it("bounds pending work and rejects work after shutdown",async()=>{
 const q=new ImageQueue<number>(1);let release!:()=>void;
 const gate=new Promise<void>(r=>release=r);
 const a=q.submit("a",async()=>{await gate;return 1;});
 const b=q.submit("b",async()=>2);const cancelled=expect(b).rejects.toThrow("cancelled");
 await expect(q.submit("overflow",async()=>3)).rejects.toThrow("full");
 q.close();release();await expect(a).rejects.toThrow("cancelled");await cancelled;
 await expect(q.submit("closed",async()=>4)).rejects.toThrow("closed");
});

it("validates worker output and rejects helper failures",async()=>{
 const { prepareImage } = await import("../src/image-processing.js");
 const b=Buffer.alloc(45);Buffer.from([137,80,78,71,13,10,26,10]).copy(b);
 b.writeUInt32BE(13,8);b.write("IHDR",12);b.writeUInt32BE(4,16);b.writeUInt32BE(4,20);b.write("IEND",37);
 const helper="data:text/javascript,"+encodeURIComponent(`export async function resizeImage(){return ${JSON.stringify({data:b.toString("base64"),mimeType:"image/png",width:4,height:4})}}`);
 expect((await prepareImage(b,helper,8,8)).bytes).toEqual(b);
 await expect(prepareImage(b,helper,2,2)).rejects.toThrow("dimensions");
 const failure="data:text/javascript,"+encodeURIComponent("export async function resizeImage(){throw Error('private data')}");
 await expect(prepareImage(b,failure,8,8)).rejects.toThrow("Invalid prepared image");
 const stalled="data:text/javascript,"+encodeURIComponent("export async function resizeImage(){await new Promise(()=>{setInterval(()=>{},1000)})}");
 await expect(prepareImage(b,stalled,8,8,undefined,50)).rejects.toThrow("timed out");
});


it("uses prepared byte dimensions rather than helper orientation metadata",async()=>{
 const {prepareImage}=await import("../src/image-processing.js");
 const {createPng}=await import("./helpers/png.js");
 const bytes=createPng();
 const helper="data:text/javascript,"+encodeURIComponent(`export async function resizeImage(){return ${JSON.stringify({data:bytes.toString("base64"),mimeType:"image/png",width:99,height:1})}}`);
 const result=await prepareImage(bytes,helper,8,8);
 expect([result.width,result.height]).toEqual([4,4]);
});
