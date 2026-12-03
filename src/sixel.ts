import { spawn } from "node:child_process";
import { mkdtemp,writeFile,rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { PreparedImage } from "./image-processing.js";
export function captureProcess(command:string,args:string[],options:{signal?:AbortSignal;timeout?:number;stdoutLimit?:number;stderrLimit?:number;env?:NodeJS.ProcessEnv}={}):Promise<Buffer>{
 options.signal?.throwIfAborted();
 return new Promise((resolve,reject)=>{
  const child=spawn(command,args,{windowsHide:true,env:options.env,stdio:["ignore","pipe","pipe"]});
  let failure:Error|undefined,total=0,errors=0;const chunks:Buffer[]=[];
  const fail=(message:string)=>{failure??=new Error(message);child.kill();};
  const timer=setTimeout(()=>fail("Image converter timed out."),options.timeout??15000);
  const abort=()=>fail("Image conversion cancelled.");
  options.signal?.addEventListener("abort",abort,{once:true});
  if(options.signal?.aborted)abort();
  child.stdout.on("data",(chunk:Buffer)=>{total+=chunk.length;if(total>(options.stdoutLimit??8*1024*1024))fail("Converter stdout limit exceeded.");else if(!failure)chunks.push(chunk);});
  child.stderr.on("data",(chunk:Buffer)=>{errors+=chunk.length;if(errors>(options.stderrLimit??64*1024))fail("Converter stderr limit exceeded.");});
  child.on("error",()=>{failure??=new Error("Could not start image converter.");});
  child.on("close",code=>{
   clearTimeout(timer);options.signal?.removeEventListener("abort",abort);
   if(failure||code!==0)reject(failure??new Error("Sixel conversion failed. Check that the Sixel PowerShell module is installed."));
   else resolve(Buffer.concat(chunks));
  });
 });
}
export function validateSixel(bytes:Buffer):string{
 if(bytes.length>8*1024*1024)throw new Error("Sixel output too large.");
 const text=bytes.toString("utf8").trim();
 const match=/^\x1bP[0-9;]*q([\s\S]*)\x1b\\$/.exec(text);
 if(!match||! /^(?:[?-~]|[-$]|![0-9]{1,4}[?-~]|#[0-9]{1,3}(?:;[0-9]{1,3}){0,4}|"[0-9]{1,4}(?:;[0-9]{1,4}){3})*$/.test(match[1]))
  throw new Error("Invalid Sixel output.");
 for(const m of match[1].matchAll(/!([0-9]+)[?-~]/g))if(Number(m[1])>4096)throw new Error("Sixel repeat limit exceeded.");
 return text;
}
export async function convertToSixel(image:PreparedImage,signal?:AbortSignal){
 const directory=await mkdtemp(join(tmpdir(),"pi-inline-sixel-"));
 try{
  const path=join(directory,image.mime==="image/png"?"preview.png":"preview.jpg");
  await writeFile(path,image.bytes,{flag:"wx"});
  const script=`$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
Import-Module Sixel -ErrorAction Stop
[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new($false)
$result=ConvertTo-Sixel -Path $env:PI_INLINE_IMAGE_INPUT -Protocol Sixel -Force
[Console]::Write([string]$result)`;
  const output=await captureProcess("powershell.exe",["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",Buffer.from(script,"utf16le").toString("base64")],
   {signal,env:{...process.env,PI_INLINE_IMAGE_INPUT:path}});
  return validateSixel(output);
 }finally{await rm(directory,{recursive:true,force:true});}
}
// Sixel framing derived via pi-imgcat from pi-image-tools (MIT); see THIRD_PARTY_NOTICES.md.
export function sixelComponent(sequence:string,rows:number){
 const height=Math.max(1,Math.min(40,Math.ceil(rows)));
 return {invalidate(){},render(){const lines=Array<string>(height).fill("");lines[height-1]="\x1b_Gm=0;\x1b\\"+(height>1?"\x1b["+(height-1)+"A":"")+sequence;return lines;}};
}
