import path from "node:path";
import fs from "node:fs/promises";
import { env } from "./env.js";
import { ensureUploadDir, publicUrlFor } from "./storage.js";

type GenInput = { productType: string; logoUrl: string };

/**
 * Stub-friendly mockup generator.
 * If GEMINI_API_KEY is set, calls gemini-2.5-flash-image and saves the PNG.
 * Otherwise generates a branded SVG placeholder so the admin flow still works.
 */
export async function generateMockup(input: GenInput): Promise<{ imageUrl: string }> {
  await ensureUploadDir();
  const filename = `mockup_${input.productType}_${Date.now()}.${env.GEMINI_API_KEY ? "png" : "svg"}`;
  const filepath = path.resolve(process.cwd(), "uploads", filename);

  if (env.GEMINI_API_KEY) {
    const prompt = `Studio product photograph of a ${input.productType} with the CrazyFisher logo printed on it. Toxic green logo on dark fabric, clean studio lighting, e-commerce mockup, square framing.`;
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": env.GEMINI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"] },
        }),
      }
    );
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Gemini error: ${res.status} ${txt}`);
    }
    const json: any = await res.json();
    const b64 = json?.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)
      ?.inlineData?.data;
    if (!b64) throw new Error("Gemini response had no image");
    await fs.writeFile(filepath, Buffer.from(b64, "base64"));
  } else {
    const svg = placeholderSvg(input.productType);
    await fs.writeFile(filepath, svg, "utf8");
  }

  return { imageUrl: publicUrlFor(filename) };
}

function placeholderSvg(productType: string) {
  const label = productType.toUpperCase();
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <radialGradient id="g" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#1a1a1a"/>
      <stop offset="100%" stop-color="#050505"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#g)"/>
  <g transform="translate(300 270)" fill="#39FF14" font-family="monospace" text-anchor="middle">
    <text font-size="48" font-weight="900">CRAZY</text>
    <text y="56" font-size="48" font-weight="900">FISHER</text>
  </g>
  <text x="300" y="500" fill="#39FF14" font-size="24" text-anchor="middle"
        font-family="monospace" letter-spacing="6">${label}</text>
</svg>`;
}
