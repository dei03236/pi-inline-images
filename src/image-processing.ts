import { Worker } from "node:worker_threads";
import { inspectImage, type ImageInfo } from "./image-contract.js";
export const STAGE_TIMEOUT = 15_000;
export type PreparedImage = ImageInfo & { bytes: Buffer };
type Job<T> = { key: string; run: (signal: AbortSignal)=>Promise<T>; resolve:(value:T)=>void; reject:(reason:Error)=>void };
/** Lightweight queued closures must not capture source buffers. Load inside run. */
export class ImageQueue<T> {
  private pending: Job<T>[] = [];
  private active?: AbortController;
  private requests = new Map<string,Promise<T>>();
  private closed = false;
  constructor(private readonly capacity=32) {}
  submit(key:string,run:Job<T>["run"]):Promise<T> {
    if (this.closed) return Promise.reject(new Error("Image runtime is closed."));
    const existing = this.requests.get(key); if(existing) return existing;
    if(this.pending.length >= this.capacity) return Promise.reject(new Error("Image queue is full."));
    const result = new Promise<T>((resolve,reject)=>this.pending.push({key,run,resolve,reject}));
    this.requests.set(key,result);
    this.pump();
    return result;
  }
  cancel() {
    this.active?.abort();
    for(const job of this.pending.splice(0)) {this.requests.delete(job.key);job.reject(new Error("Image preparation cancelled."));}
  }
  close() {this.closed=true;this.cancel();}
  private pump() {
    if(this.active || this.closed) return;
    const job = this.pending.shift(); if(!job) return;
    const owner = new AbortController(); this.active=owner;
    Promise.resolve().then(()=>{owner.signal.throwIfAborted();return job.run(owner.signal);})
      .then(value=>{if(owner.signal.aborted)job.reject(new Error("Image preparation cancelled."));else job.resolve(value);},
        ()=>job.reject(new Error(owner.signal.aborted?"Image preparation cancelled.":"Image preparation failed.")))
      .finally(()=>{this.requests.delete(job.key);this.active=undefined;this.pump();});
  }
}
export async function prepareImage(bytes:Buffer,helperUrl:string,maxWidth:number,maxHeight:number,signal?:AbortSignal,timeout=STAGE_TIMEOUT):Promise<PreparedImage> {
  const info = inspectImage(bytes);
  if(!Number.isInteger(maxWidth)||!Number.isInteger(maxHeight)||maxWidth<1||maxHeight<1||maxWidth>4096||maxHeight>4096)
    throw new Error("Invalid preview dimensions.");
  signal?.throwIfAborted();
  const worker = new Worker(new URL("./image-worker.mjs",import.meta.url),{
    workerData:{helperUrl,bytes,mime:info.mime,maxWidth,maxHeight}
  });
  try {
    const raw = await new Promise<unknown>((resolve,reject)=>{
      const abort = ()=>reject(new Error("Image preparation cancelled."));
      const timer = setTimeout(()=>reject(new Error("Image preparation timed out.")),timeout);
      const cleanup = ()=>{clearTimeout(timer);signal?.removeEventListener("abort",abort);};
      signal?.addEventListener("abort",abort,{once:true});
      worker.once("message",m=>{cleanup();resolve(m);});
      worker.once("error",()=>{cleanup();reject(new Error("Image worker failed."));});
      worker.once("exit",()=>{cleanup();reject(new Error("Image worker exited without a result."));});
      if(signal?.aborted) {cleanup();abort();}
    });
    const message = raw as {ok?:boolean; result?:{mimeType?:unknown;data?:unknown;width?:unknown;height?:unknown}};
    const r=message?.result;
    if(!message?.ok || !r || typeof r.data!=="string" || r.data.length>2*1024*1024)
      throw new Error("Invalid prepared image.");
    const output=Buffer.from(r.data,"base64"), outputInfo=inspectImage(output);
    // Use dimensions from the returned bytes, not orientation-adjusted metadata.
    if(outputInfo.mime!==r.mimeType ||
       outputInfo.width>maxWidth || outputInfo.height>maxHeight)
      throw new Error("Prepared image dimensions do not match.");
    return {...outputInfo,bytes:output};
  } finally { await worker.terminate(); }
}
