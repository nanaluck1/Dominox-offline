// DominoX Offline — dx-theme-ai
// Membuat gambar hiasan tema (tanpa teks) dengan Gemini untuk header gambar klasemen/bagan/jadwal.
// Secret yang dibutuhkan: GEMINI_API_KEY. Opsional: GEMINI_IMAGE_MODEL (bawaan gemini-3.1-flash-lite-image).
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const clean = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f]/g, " ").slice(0, n).trim();
const hex = (s: unknown) => (/^#[0-9a-f]{6}$/i.test(String(s)) ? String(s) : "");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Gunakan POST." }, 405);
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ error: "GEMINI_API_KEY belum dipasang di Supabase (Edge Functions → Secrets)." }, 503);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "Data tidak valid." }, 400); }
  const name = clean(b.name, 60), style = clean(b.style, 200), c1 = hex(b.c1), c2 = hex(b.c2);
  const mode = b.mode === "gelap" ? "dark" : "light";
  const logo = typeof b.logo === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(b.logo) && b.logo.length < 400_000 ? b.logo : "";
  const prompt = [
    "Create a wide decorative banner background for a domino tournament standings graphic.",
    `Sponsor / organizer: ${name || "a local sponsor"}.`,
    c1 ? `Main brand color ${c1}${c2 ? `, accent color ${c2}` : ""}.` : "",
    `Overall look: ${mode === "dark" ? "deep, dark, rich background" : "bright, clean, mostly light background"}, modern sports broadcast style.`,
    style ? `Theme idea from the organizer: ${style}.` : "",
    logo ? "Use the attached logo only as a color and mood reference; do NOT reproduce the logo itself." : "",
    "Abstract shapes, light streaks, subtle domino tile motifs at the left and right edges; keep the CENTER calm and empty for text that will be added later.",
    "Absolutely no text, no letters, no numbers, no logos, no watermarks, no people.",
  ].filter(Boolean).join(" ");
  const parts: unknown[] = [{ text: prompt }];
  if (logo) { const m = logo.match(/^data:(image\/\w+);base64,(.*)$/)!; parts.push({ inline_data: { mime_type: m[1], data: m[2] } }); }
  const model = Deno.env.get("GEMINI_IMAGE_MODEL") || "gemini-3.1-flash-lite-image";
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "21:9" } } }),
    });
    const d = await r.json();
    if (!r.ok) return json({ error: "Gemini menolak: " + clean(d?.error?.message || r.status, 200) }, 502);
    const p = (d?.candidates?.[0]?.content?.parts || []).find((x: any) => x.inlineData || x.inline_data);
    const img = p && (p.inlineData || p.inline_data);
    if (!img?.data) return json({ error: "Gemini tidak mengirim gambar. Coba lagi atau ubah ide tema." }, 502);
    return json({ image: `data:${img.mimeType || img.mime_type || "image/png"};base64,${img.data}` });
  } catch (e) {
    return json({ error: "Gagal menghubungi Gemini: " + clean((e as Error).message, 120) }, 502);
  }
});
