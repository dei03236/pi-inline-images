import { it,expect } from "vitest";
import { spawn } from "node:child_process";
import { mkdtemp,readFile,rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join,resolve } from "node:path";

// Optional installed-host integration: resolve the CLI from its manifest,
// never substitute dist/cli.js for the executable users actually run.
it.skipIf(!process.env.PI_MANAGED_INSTALL_ROOT)("loads through the installed Pi manifest CLI",async()=>{
 const install=process.env.PI_MANAGED_INSTALL_ROOT!;
 const version=(await readFile(join(install,"current-version"),"utf8")).trim();
 if(!/^[a-zA-Z0-9._-]+$/.test(version)||version==="."||version==="..")throw Error("Invalid installed version.");
 const pkg=join(install,"releases",version,"node_modules","@earendil-works","pi-coding-agent");
 const manifest=JSON.parse(await readFile(join(pkg,"package.json"),"utf8"));
 const cli=resolve(pkg,typeof manifest.bin==="string"?manifest.bin:manifest.bin.pi);
 const directory=await mkdtemp(join(tmpdir(),"inline-host-test-"));
 try{
  const result=await new Promise<{stdout:string;stderr:string}>((done,reject)=>{
   const child=spawn(process.execPath,[cli,"--mode","rpc","--no-session","--no-extensions","--no-skills","--no-prompt-templates","-e",resolve("index.ts")],
    {env:{...process.env,PI_CODING_AGENT_DIR:directory},stdio:["pipe","pipe","pipe"],windowsHide:true});
   let stdout="",stderr="",responded=false,timedOut=false;
   const timer=setTimeout(()=>{timedOut=true;child.kill();},15000);
   child.stdout.on("data",b=>{stdout+=b;for(const line of stdout.split(/\r?\n/)){try{if(JSON.parse(line).id==="load-probe"){responded=true;child.kill();}}catch{}}});
   child.stderr.on("data",b=>stderr+=b);
   child.on("error",e=>{clearTimeout(timer);reject(e);});
   child.on("close",()=>{clearTimeout(timer);if(timedOut||!responded)reject(Error("Pi load failed: "+stderr.slice(-2000)));else done({stdout,stderr});});
   child.stdin.on("error",()=>{});
   child.stdin.end(JSON.stringify({id:"load-probe",type:"get_state"})+"\n");
  });
  expect(result.stderr).not.toContain("Failed to load extension");
  expect(result.stdout).toContain('"id":"load-probe"');
 }finally{await rm(directory,{recursive:true,force:true});}
},25000);
