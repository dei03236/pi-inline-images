import { deflateSync } from "node:zlib";
function crc32(bytes:Buffer):number{
 let crc=0xffffffff;
 for(const byte of bytes){
  crc^=byte;
  for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
 }
 return (crc^0xffffffff)>>>0;
}
function chunk(type:string,data:Buffer):Buffer{
 const name=Buffer.from(type,"ascii"),length=Buffer.alloc(4),crc=Buffer.alloc(4);
 length.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([name,data])));
 return Buffer.concat([length,name,data,crc]);
}
/** Valid RGBA PNG, including compressed scanlines and checked chunk CRCs. */
export function createPng(width=4,height=4):Buffer{
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>256||height>256)
  throw new Error("Synthetic fixture dimensions must be 1..256.");
 const header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);
 header[8]=8;header[9]=6;
 const scanlines=Buffer.alloc(height*(1+4*width));
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const p=y*(1+4*width)+1+4*x;scanlines[p]=255;scanlines[p+3]=255;
 }
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
  chunk("IHDR",header),chunk("IDAT",deflateSync(scanlines)),chunk("IEND",Buffer.alloc(0))]);
}
