import { parentPort, workerData } from "node:worker_threads";
try {
  const { resizeImage } = await import(workerData.helperUrl);
  const bytes = new Uint8Array(workerData.bytes);
  const result = await resizeImage(bytes,workerData.mime,{
    maxWidth:workerData.maxWidth,maxHeight:workerData.maxHeight,maxBytes:2*1024*1024
  });
  if (!result) throw new Error("Pi could not prepare this image.");
  parentPort.postMessage({ok:true,result});
} catch {
  parentPort.postMessage({ok:false,error:"Image preparation failed."});
}
