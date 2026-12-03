import {it,expect} from "vitest";
import {captureProcess,validateSixel,sixelComponent} from "../src/sixel.js";
it("validates framing and rejects unrelated escape sequences",()=>{
 const valid="\x1bPq\"1;1;4;4#0;2;0;0;0!4~\x1b\\";
 expect(validateSixel(Buffer.from(valid))).toBe(valid);
 for(const bad of ["hello","\x1bPq\x1b[2J\x1b\\","\x1bPq!9999~\x1b\\"])
  expect(()=>validateSixel(Buffer.from(bad))).toThrow();
 expect(sixelComponent(valid,100).render()).toHaveLength(40);
});
it("captures subprocess output",async()=>{
 expect((await captureProcess(process.execPath,["-e","process.stdout.write('ok')"])).toString()).toBe("ok");
});
it("terminates on stdout and stderr overflow",async()=>{
 for(const channel of ["stdout","stderr"]){
  await expect(captureProcess(process.execPath,["-e",`process.${channel}.write('x'.repeat(10000));setInterval(()=>{},1000)`],
   {stdoutLimit:100,stderrLimit:100})).rejects.toThrow("limit");
 }
});
it("terminates on deadline and cancellation",async()=>{
 await expect(captureProcess(process.execPath,["-e","setInterval(()=>{},1000)"],{timeout:50})).rejects.toThrow("timed out");
 const c=new AbortController();const p=captureProcess(process.execPath,["-e","setInterval(()=>{},1000)"],{signal:c.signal});c.abort();
 await expect(p).rejects.toThrow("cancelled");
});
