// POST /api/parse  { image: <base64>, mime: "image/jpeg" }  ->  { fields: {...} }
// Reads a business card photo with Claude's vision API. The API key lives only
// in the ANTHROPIC_API_KEY environment variable and never reaches the browser.

const INSTRUCTION =
  "Read this business card photo and return the lead details as a raw JSON object only — " +
  "no markdown, no code fences, no commentary, just the JSON. Use exactly these keys: " +
  "businessName, fullName, phone, instagram, address, postalCode, category. " +
  "businessName = the company or practice name (empty if the card shows only a person). " +
  "fullName = the individual person's name; if there is no person name, repeat the business name. " +
  "phone = the primary phone number as digits only, no spaces, parentheses, or dashes. " +
  "instagram = the Instagram handle or URL if shown, else empty. " +
  "address = the street address including city, but NOT the postal/ZIP code. " +
  "postalCode = the ZIP or postal code only. " +
  "category = the type of business if clearly evident (e.g. Day Spa, Med Spa, Salon), else empty. " +
  "Use an empty string for anything not present. Never invent values.";

function extractJson(text) {
  const c = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const s = c.indexOf("{");
  const e = c.lastIndexOf("}");
  if (s === -1 || e === -1) throw new Error("The reader didn't return structured data — try a sharper photo.");
  return JSON.parse(c.slice(s, e + 1));
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  if (process.env.APP_PASSWORD) {
    if ((req.headers["x-app-password"] || "") !== process.env.APP_PASSWORD) {
      return res.status(401).json({ error: "Unauthorized" });
    }
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY." });

  try {
    const { image, mime } = req.body || {};
    if (!image) return res.status(400).json({ error: "No image was provided." });

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mime || "image/jpeg", data: image } },
              { type: "text", text: INSTRUCTION },
            ],
          },
        ],
      }),
    });

    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: (data && data.error && data.error.message) || "Vision API error" });

    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    if (!text) return res.status(502).json({ error: "Empty response from the reader — try again." });

    const fields = extractJson(text);
    return res.status(200).json({ fields });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Failed to read the card." });
  }
};
