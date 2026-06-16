// POST /api/submit  { fields: {...} }  ->  { ok: true }
// Forwards the nine lead fields to your Slack Workflow Builder webhook trigger.
// Server-side, so there is no browser CORS problem talking to Slack.
//
// Set SLACK_WEBHOOK_URL to the URL Slack generates for your webhook-triggered
// workflow (it looks like https://hooks.slack.com/triggers/...). In that
// workflow's trigger, define text variables named EXACTLY:
//   businessName, fullName, phone, instagram, address, postalCode,
//   category, staffSize, competitor

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  if (process.env.APP_PASSWORD) {
    if ((req.headers["x-app-password"] || "") !== process.env.APP_PASSWORD) {
      return res.status(401).json({ error: "Unauthorized" });
    }
  }

  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) {
    return res.status(400).json({
      error: "Slack isn't connected yet. Add a SLACK_WEBHOOK_URL, or use Copy to paste into the form.",
    });
  }

  try {
    const f = (req.body && req.body.fields) || {};
    const payload = {
      businessName: f.businessName || "",
      fullName: f.fullName || "",
      phone: f.phone || "",
      instagram: f.instagram || "",
      address: f.address || "",
      postalCode: f.postalCode || "",
      category: f.category || "",
      staffSize: f.staffSize || "",
      competitor: f.competitor || "",
    };

    const r = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!r.ok) {
      const t = await r.text().catch(() => "");
      return res.status(r.status).json({ error: "Slack rejected the submission. " + t.slice(0, 160) });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Submit failed." });
  }
};
