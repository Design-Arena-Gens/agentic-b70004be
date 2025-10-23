# Agentic Google Sites Money Machine

Generate high-converting blog posts on autopilot and publish them straight to Google Sites. This Next.js app orchestrates AI-powered content creation, monetisation hooks, and one-click deployment so you can turn Google Sites into a revenue channel.

## Features

- 🚀 **Autonomous content agent** – captures niche, keywords, and monetisation angle, then writes long-form SEO content with strong CTAs.
- 💸 **Affiliate-first workflow** – weaves your offers into feature blocks, bullet sections, and conversion copy.
- 🌐 **Google Sites automation** – optional service account integration pushes each article live without manual copy/paste.
- 🕒 **Cron-ready API** – secure endpoints for Vercel Cron or any scheduler; set it and let the agent drip new posts.
- 📊 **Run history dashboard** – track generation quality, publish status, and generated URLs from the web console.

## Prerequisites

| Purpose | Variable | Notes |
| --- | --- | --- |
| OpenAI content generation | `OPENAI_API_KEY` | Supports GPT-4o, GPT-4o-mini, o4-mini, or any Responses-compatible model. |
| Google Sites publishing | `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account with Sites API + Drive access; grant editor permissions on the destination site. |
| Google Sites publishing | `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Use the raw key (escape newlines as `\n`). |
| Secure automation | `CRON_SECRET` | Shared bearer token for `/api/agent` requests and cron triggers. |
| Optional preset | `AGENT_PRESET` | JSON string matching the agent config schema for unattended cron runs. |

## Local Development

```bash
npm install
npm run dev
# open http://localhost:3000
```

The dashboard stores your configuration locally, so you can iterate without re-entering values.

## API Endpoints

- `POST /api/agent` – runs the agent with the provided JSON body. Include `Authorization: Bearer $CRON_SECRET` when the secret is set.
- `GET /api/agent?token=$CRON_SECRET` – triggers a run using the `AGENT_PRESET` JSON. Ideal for Vercel Cron jobs.

Example cron payload:

```bash
curl -X POST https://agentic-b70004be.vercel.app/api/agent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CRON_SECRET" \
  -d '{
    "topic": "AI automations that print cash flow",
    "targetAudience": "Bootstrapped founders and solopreneurs",
    "keywords": ["ai automations", "passive income", "make money with ai"],
    "secondaryKeywords": ["automation agency", "digital products"],
    "callToAction": "Download the AI revenue toolkit",
    "tone": "energetic, persuasive, grounded in proof",
    "monetizationAngle": "Push high-ticket affiliate offers and newsletter opt-ins",
    "language": "English",
    "model": "gpt-4o-mini",
    "wordCount": 1400,
    "affiliateLinks": [
      { "label": "Automation suite", "url": "https://example.com/automation" },
      { "label": "Course bundle", "url": "https://example.com/course" }
    ],
    "siteId": "your-google-site-id",
    "parentPageId": "",
    "authorName": "AI Revenue Agent",
    "cronToken": "$CRON_SECRET"
  }'
```

## Google Sites Setup

1. Create a Google Cloud project and enable the **Google Sites API** + **Google Drive API**.
2. Create a service account, grant it editor access to the Google Site, and generate a JSON key.
3. Store the service account email and private key in the environment variables listed above.
4. Locate your site ID from the URL `https://sites.google.com/view/<siteId>/...` and add it to the dashboard or `AGENT_PRESET`.
5. (Optional) Define a parent page ID if posts should live within a sub-section.

## Deployment

This project is optimised for Vercel. After configuring environment variables, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-b70004be
```

Once live, connect a Vercel Cron job (daily or hourly) to `https://agentic-b70004be.vercel.app/api/agent?token=$CRON_SECRET` for hands-free publishing.

## Disclaimer

Publishing to Google Sites relies on proper API permissions. If the API returns validation errors, check the service account scopes, ensure the site grants editor access to the service account, and confirm the Sites API supports your target domain.
