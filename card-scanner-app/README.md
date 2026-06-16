# Lead Capture — hosted card scanner

Scan a business card on your phone, read it into your nine lead fields, then copy each
field into your Slack form — or submit it in one tap once your webhook is set up.

The card reading happens on a small backend that holds your Anthropic API key, so the
key is never exposed in the browser. This is what makes it reliable as a real app.

---

## What's in here

```
index.html               the app (no build step)
api/parse.js             reads the card photo via Claude's vision API
api/submit.js            sends the lead to your Slack webhook (optional)
manifest.webmanifest     makes it installable on your phone
apple-touch-icon.png     home-screen icon
icon-192.png / 512.png   app icons
```

---

## Step 1 — Get an Anthropic API key

1. Go to https://console.anthropic.com and sign in (or create an account).
2. Add a payment method under **Billing** (reading cards costs a small amount per scan;
   see https://www.anthropic.com/pricing for current rates).
3. Open **API keys**, create a key, and copy it. You'll paste it in Step 2.

Keep this key private — anyone with it can spend on your account.

---

## Step 2 — Deploy to Vercel (free)

Vercel hosts the page and the two backend functions together. Easiest path:

**Option A — drag-and-drop with the Vercel CLI (no GitHub needed)**

1. Install Node.js from https://nodejs.org if you don't have it.
2. Open a terminal in this folder and run:
   ```
   npm i -g vercel
   vercel
   ```
   Accept the defaults. When it finishes, it prints your live URL.
3. Add your secrets:
   ```
   vercel env add ANTHROPIC_API_KEY
   ```
   Paste your key when prompted, and choose **Production** (and Preview/Development if asked).
4. Redeploy so the key takes effect:
   ```
   vercel --prod
   ```

**Option B — through the Vercel website**

1. Put this folder in a GitHub repo (github.com → New repository → upload files).
2. At https://vercel.com, click **Add New → Project**, import the repo, and deploy.
3. In the project's **Settings → Environment Variables**, add `ANTHROPIC_API_KEY`
   with your key, then **Redeploy**.

That's it — open the URL and the scanner works.

---

## Step 3 — Add it to your iPhone home screen

1. Open your Vercel URL in **Safari** on your iPhone.
2. Tap the Share button → **Add to Home Screen**.
3. It now launches full-screen like an app, with the camera ready.

---

## Step 4 (optional) — One-tap submit to Slack

By default you copy each field into your Slack **New Lead** form. To submit in one tap
instead, give your workflow a webhook trigger:

1. In Slack **Workflow Builder**, create a workflow and choose **Webhook** as the trigger
   (needs a paid Slack plan and permission to create webhook workflows).
2. Define these trigger variables, named **exactly** (all type Text):
   `businessName`, `fullName`, `phone`, `instagram`, `address`, `postalCode`,
   `category`, `staffSize`, `competitor`
3. Add the same steps your form workflow uses, then publish. Slack gives you a URL like
   `https://hooks.slack.com/triggers/...` — copy it.
4. In Vercel, add an environment variable `SLACK_WEBHOOK_URL` with that URL, and redeploy.

Now the **Submit to Slack** button sends the lead straight into the workflow. Until this
is set up, that button just reminds you to copy/paste — everything else still works.

---

## Step 5 (optional) — Lock it with an access code

The app URL is public, and each scan spends on your API key. To keep strangers out:

1. In Vercel, add an environment variable `APP_PASSWORD` with any code you choose, redeploy.
2. The first time anyone uses the app, it asks for the code once, then remembers it.

---

## Switching the reading model

In `api/parse.js`, the `model` is `claude-sonnet-4-6` — a good balance of accuracy and
cost. For cheaper scans you can try `claude-haiku-4-5-20251001`; for maximum accuracy on
tricky cards, `claude-opus-4-8`. Change the one line and redeploy.

---

## Troubleshooting

- **"Server is missing ANTHROPIC_API_KEY"** — the env var isn't set, or you didn't redeploy
  after adding it.
- **A photo won't read** — the app already shrinks and converts photos to JPEG; if one
  still fails, the error text will say why (e.g. a billing or key problem on the API side).
- **Submit says Slack isn't connected** — `SLACK_WEBHOOK_URL` isn't set; that's expected
  until you finish Step 4. Use Copy in the meantime.
