import {it,expect} from "vitest";
import {supportsPreview,PreviewCache,sanitizeMessages,safeLabel} from "../src/image-renderer.js";
it("sanitizes only its outgoing namespace without mutating saved metadata",()=>{
 const original={role:"toolResult",toolName:"show_image",details:{piInlineImages:{version:1},other:42},content:[]};
 const untouched={role:"toolResult",toolName:"other",details:{piInlineImages:{keep:true}}};
 const result=sanitizeMessages([original,untouched]);expect(result[0]).toEqual({...original,details:{other:42}});
 expect(original.details.piInlineImages).toEqual({version:1});expect(result[1]).toBe(untouched);
});
it("evicts least recently used previews and rejects oversized entries",()=>{
 const cache=new PreviewCache(10),entry={image:{mime:"image/png" as const,width:1,height:1,bytes:Buffer.alloc(1)},component:{render:()=>[],invalidate(){}},cost:5};
 expect(cache.set("a",entry)).toBe(true);cache.set("b",entry);cache.get("a");cache.set("c",entry);
 expect(cache.get("b")).toBeUndefined();expect(cache.get("a")).toBeDefined();
 expect(cache.set("huge",{...entry,cost:11})).toBe(false);cache.clear();expect(cache.get("a")).toBeUndefined();
});
it("removes caption terminal controls",()=>expect(safeLabel("\x1b[31mhello\nworld")).not.toContain("\x1b"));
it.each(["darwin","linux"])("allows native image protocols on %s",platform=>{
 expect(supportsPreview(platform,"kitty")).toBe(true);
 expect(supportsPreview(platform,"iterm2")).toBe(true);
 expect(supportsPreview(platform,null)).toBe(false);
 expect(supportsPreview(platform,undefined)).toBe(false);
 expect(supportsPreview(platform,"sixel")).toBe(false);
});
it("preserves Windows Sixel support without a native image protocol",()=>{
 expect(supportsPreview("win32",null)).toBe(true);
});
