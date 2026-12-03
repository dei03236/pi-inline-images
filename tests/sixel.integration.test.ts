import { it,expect } from "vitest";
import { convertToSixel } from "../src/sixel.js";
import { inspectImage } from "../src/image-contract.js";
import { createPng } from "./helpers/png.js";

// Requires the existing Windows PowerShell Sixel module. Never installs it.
// The converter still enforces its production 15-second deadline; this test's
// larger timeout merely leaves time for process closure and test diagnostics.
it.skipIf(process.platform!=="win32")("converts a valid generated PNG using the real Sixel module",async()=>{
 const bytes=createPng();
 const info=inspectImage(bytes);
 const output=await convertToSixel({...info,bytes});
 expect(output.startsWith("\x1bP")).toBe(true);
 expect(output.endsWith("\x1b\\")).toBe(true);
 expect(output.length).toBeGreaterThan(10);
},30000);
