import { describe,it,expect } from "vitest";
import { inspectImage, parseRecord, MAX_BYTES } from "../src/image-contract.js";
export function png(width=4,height=4,animated=false) {
  const header = Buffer.alloc(25); Buffer.from([137,80,78,71,13,10,26,10]).copy(header);
  header.writeUInt32BE(13,8); header.write("IHDR",12); header.writeUInt32BE(width,16); header.writeUInt32BE(height,20);
  return Buffer.concat([header,Buffer.alloc(8),...(animated ? [Buffer.from([0,0,0,0,97,99,84,76,0,0,0,0])] : []),Buffer.from([0,0,0,0,73,69,78,68,0,0,0,0])]);
}
describe("bounded headers",()=>{
 it("reads PNG dimensions",()=>expect(inspectImage(png())).toEqual({mime:"image/png",width:4,height:4}));
 it.each([png(0),png(5001,5000),png(4,4,true),Buffer.from("GIF89a"),Buffer.alloc(MAX_BYTES+1)])("rejects unsafe input",b=>expect(()=>inspectImage(b)).toThrow());
 it("rejects truncated images",()=>expect(()=>inspectImage(png().subarray(0,20))).toThrow());
 it("rejects unknown schemas and traversal",()=>{
 expect(parseRecord({version:2})).toBeUndefined();
 expect(parseRecord({version:1,mime:"image/png",width:4,height:4,state:"saved",root:"/",path:"../secret"})).toBeUndefined();
 });
});


it("accepts JPEG APP1 EXIF data without interpreting orientation",()=>{
 const soi=Buffer.from([255,216]);
 const frame=Buffer.from([255,192,0,11,8,0,4,0,4,1,1,17,0]);
 const end=Buffer.from([255,218]);
 for(const orientation of [1,2,3,4,5,6,7,8]){
  const metadata=Buffer.concat([Buffer.from("Exif\0\0","binary"),Buffer.from([orientation])]);
  const segment=Buffer.alloc(4);segment[0]=255;segment[1]=225;segment.writeUInt16BE(metadata.length+2,2);
  expect(inspectImage(Buffer.concat([soi,segment,metadata,frame,end]))).toEqual({mime:"image/jpeg",width:4,height:4});
 }
});
