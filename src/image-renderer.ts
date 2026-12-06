import type { ImageRecord } from "./image-contract.js";
import type { PreparedImage } from "./image-processing.js";
// Windows retains its separate Sixel path; native previews follow Pi's detection.
export function supportsPreview(platform:string,protocol:unknown):boolean {
 return platform==="win32"||protocol==="kitty"||protocol==="iterm2";
}
export interface Component { render(width:number):readonly string[]; invalidate():void }
export type CachedPreview = { image:PreparedImage; component:Component; cost:number };
export class PreviewCache {
  private entries=new Map<string,CachedPreview>();
  private used=0;
  constructor(private readonly limit=32*1024*1024){}
  get(key:string){const value=this.entries.get(key);if(value){this.entries.delete(key);this.entries.set(key,value);}return value;}
  set(key:string,value:CachedPreview){
    this.remove(key);if(value.cost>this.limit)return false;
    while(this.used+value.cost>this.limit){const oldest=this.entries.keys().next().value;if(oldest===undefined)break;this.remove(oldest);}
    this.entries.set(key,value);this.used+=value.cost;return true;
  }
  private remove(key:string){const previous=this.entries.get(key);if(previous)this.used-=previous.cost;this.entries.delete(key);}
  clear(){this.entries.clear();this.used=0;}
}
export function previewKey(record:ImageRecord,width:number){
 return JSON.stringify([record.state==="saved"?[record.root,record.path]:record.key,width]);
}
export function sanitizeMessages(messages: readonly unknown[]): unknown[] {
 return messages.map(message=>{
  if(!message||typeof message!=="object")return message;
  const m=message as Record<string,unknown>;
  if(m.role!=="toolResult"||m.toolName!=="show_image"||!m.details||typeof m.details!=="object")return message;
  const details={...m.details as Record<string,unknown>};
  if(!Object.hasOwn(details,"piInlineImages"))return message;
  delete details.piInlineImages;
  return {...m,details};
 });
}
export function safeLabel(text:string){return text.replace(/[\u0000-\u001f\u007f-\u009f]/g," ").slice(0,2000);}
