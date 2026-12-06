import { resolve, isAbsolute, join } from "node:path";
import { realpath, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { readImage,saveImage,restoreImage } from "./src/image-store.js";
import { parseRecord,type ImageRecord } from "./src/image-contract.js";
import { ensureImageIgnore } from "./src/git-ignore.js";
import { ImageQueue,prepareImage,type PreparedImage } from "./src/image-processing.js";
import { supportsPreview,PreviewCache,previewKey,sanitizeMessages,safeLabel,type Component } from "./src/image-renderer.js";
import { convertToSixel,sixelComponent } from "./src/sixel.js";

// Deliberately small structural adapter. Real-loader smoke probes qualify host
// integration separately; this does not pretend to type-check the SDK itself.
interface Context {cwd:string;sessionManager:{getHeader():{cwd?:string}|null};}
interface RenderContext {showImages:boolean;invalidate():void;lastComponent?:Component;}
interface Result {content:{type:"text";text:string}[];details:{piInlineImages?:ImageRecord};}
interface Host {
 registerTool(tool:{name:string;label:string;description:string;parameters:unknown;renderShell:"self";
 execute:(id:string,args:{source:string;caption?:string},signal:AbortSignal|undefined,update:((result:Result)=>void)|undefined,ctx:Context)=>Promise<Result>;
 renderResult:(result:Result,options:unknown,theme:unknown,context:RenderContext)=>Component;
 }):void;
 on(event:string,handler:(event:any,ctx:Context)=>any):void;
}
export default async function inlineImages(pi:Host) {
 // Let Pi's extension loader resolve its host aliases. import.meta.resolve
 // bypasses those aliases in the bundled CLI and fails for local extensions.
 const sdkName="@earendil-works/pi-coding-agent",tuiName="@earendil-works/pi-tui",typeboxName="typebox";
 const sdk=await import(sdkName),tui=await import(tuiName);
 const {Type}=await import(typeboxName);
 const packageDir=sdk.getPackageDir();
 const manifest=JSON.parse(await readFile(join(packageDir,"package.json"),"utf8"));
 const entry=manifest.exports?.["."]?.import;
 if(typeof entry!=="string"||!entry.startsWith("./"))throw new Error("Unsupported Pi public module entry.");
 const helperUrl=pathToFileURL(resolve(packageDir,entry)).href;
 let queue=new ImageQueue<PreparedImage & {sixel?:string}>(),cache=new PreviewCache(16*1024*1024),generation=0;
 let root:string|undefined;
 const live=new Map<string,Buffer>();let liveBytes=0;
 const reset=()=>{generation++;queue.close();queue=new ImageQueue();cache.clear();live.clear();liveBytes=0;root=undefined;};
 pi.on("session_start",(_event,ctx)=>{reset();root=ctx.sessionManager.getHeader()?.cwd??ctx.cwd;});
 pi.on("session_shutdown",()=>reset());
 pi.on("context",event=>({messages:sanitizeMessages(event.messages)}));
 pi.registerTool({
  name:"show_image",label:"Show image",renderShell:"self",
  description:"Show a local still PNG/JPEG inline and save a project-local copy for replay. No URLs or data URIs.",
  parameters:Type.Object({source:Type.String({minLength:1}),caption:Type.Optional(Type.String({maxLength:2000}))}),
  async execute(_id,args,signal,update,ctx) {
   const owner=generation,startingRoot=root??ctx.sessionManager.getHeader()?.cwd??ctx.cwd;
   const source=args.source.startsWith("@")?args.source.slice(1):args.source;
   if(/^[a-z][a-z0-9+.-]*:/i.test(source)&&!isAbsolute(source))throw new Error("Only local file paths are supported.");
   signal?.throwIfAborted();
   update?.({content:[{type:"text",text:"Loading image…"}],details:{}});
   const {bytes,info}=await readImage(resolve(ctx.cwd,source));
   signal?.throwIfAborted();if(owner!==generation)throw new Error("Session changed.");
   let record:ImageRecord,warning:string|undefined;
   try{record=await saveImage(await realpath(startingRoot),bytes,args.caption);}
   catch{
    if(owner!==generation)throw new Error("Session changed.");
    const key=randomUUID();
    // Live fallbacks share a conservative half-budget with prepared previews.
    while(liveBytes+bytes.length>16*1024*1024&&live.size){const k=live.keys().next().value!;liveBytes-=live.get(k)!.length;live.delete(k);}
    if(bytes.length<=16*1024*1024){live.set(key,bytes);liveBytes+=bytes.length;}
    record={...info,version:1,state:"live-only",key,...(args.caption?{caption:args.caption}:{})};
    warning="Could not save image; replay is unavailable.";
   }
   if(owner!==generation)throw new Error("Session changed.");
   if(record.state==="saved")warning=await ensureImageIgnore(record.root);
   if(owner!==generation)throw new Error("Session changed.");
   return {content:[{type:"text",text:["Image ready.",warning].filter(Boolean).join(" ")}],details:{piInlineImages:record}};
  },
  renderResult(result,_options,_theme,context) {
   const record=parseRecord(result.details?.piInlineImages),owner=generation;
   let key="",attempted="",status="Loading image…";
   const component:Component={
    invalidate(){},
    render(width){
     const columns=Math.max(1,Math.min(60,Math.floor(width)));
     const text=(s:string)=>new tui.Text(s,0,0).render(Math.max(1,width));
     if(owner!==generation)return text("[image unavailable after session change]");
     if(!record)return text(result.content.map(x=>safeLabel(x.text)).join(" ")||"[image unavailable]");
     if(!context.showImages){attempted="";return text("[image hidden]");}
     if(!supportsPreview(process.platform,tui.getCapabilities().images))return text("[this preview requires Windows Terminal or a terminal with Kitty/iTerm2 image support]");
     key=previewKey(record,columns);
     const cached=cache.get(key);
     const caption=record.caption?text(safeLabel(record.caption)):[];
     if(cached)return [...caption,...cached.component.render(columns)];
     if(attempted===key)return [...caption,...text(status)];
     attempted=key;status="Loading image…";
     const requestedKey=key;
     void queue.submit(key,async signal=>{
      const loaded=record.state==="saved"?await restoreImage(record):{bytes:live.get(record.key)};
      if(!loaded.bytes)throw new Error("Live-only image is unavailable.");
      const image=await prepareImage(loaded.bytes,helperUrl,columns*8,40*16,signal);
      return process.platform==="win32"?{...image,sixel:await convertToSixel(image,signal)}:image;
     }).then(image=>{
      if(owner!==generation||key!==requestedKey||attempted!==requestedKey)return;
      const encoded=image.bytes.toString("base64");
      const native=image.sixel?sixelComponent(image.sixel,Math.ceil(image.height/16)):
       new tui.Image(encoded,image.mime,{fallbackColor:(s:string)=>s},
       {maxWidthCells:columns,maxHeightCells:40},{widthPx:image.width,heightPx:image.height});
      const cost=image.bytes.length+encoded.length*2+(image.sixel?.length??0)*2+columns*40*4;
      if(cost>16*1024*1024||!cache.set(key,{image,component:native,cost}))status="[preview exceeds cache limit]";
     },()=>{status="[image unavailable or preparation failed]";})
     .finally(()=>{if(owner===generation)context.invalidate();});
     return [...caption,...text(status)];
    }
   };
   return component;
  }
 });
}
