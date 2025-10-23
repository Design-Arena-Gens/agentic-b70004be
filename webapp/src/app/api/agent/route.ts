import { NextRequest, NextResponse } from "next/server";
import { runAgent } from "@/lib/agent";
import { runAgentBodySchema, type AgentConfig } from "@/lib/schema";

export async function POST(request: NextRequest) {
  try {
    await assertAuthorized(request.headers.get("authorization"));

    const payload = await request.json();
    const normalised = normaliseConfig(payload);
    const { dryRun, ...config } = runAgentBodySchema.parse(normalised);

    const run = await runAgent(config, {
      dryRun: dryRun || config.siteId === "",
    });

    return NextResponse.json({ success: true, run });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret) {
      return NextResponse.json(
        {
          success: false,
          error: "CRON_SECRET is not configured on the server.",
        },
        { status: 500 },
      );
    }

    const token = request.nextUrl.searchParams.get("token");
    if (!token || token !== secret) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized cron request.",
        },
        { status: 401 },
      );
    }

    const presetRaw = process.env.AGENT_PRESET;
    if (!presetRaw) {
      return NextResponse.json(
        {
          success: false,
          error: "AGENT_PRESET environment variable is missing.",
        },
        { status: 500 },
      );
    }

    const presetConfig = normaliseConfig(JSON.parse(presetRaw));
    const { dryRun, ...config } = runAgentBodySchema.parse(presetConfig);
    const run = await runAgent(config, { dryRun });

    return NextResponse.json({ success: true, run });
  } catch (error) {
    return handleError(error);
  }
}

function normaliseConfig(input: unknown): AgentConfig & { dryRun?: boolean } {
  const candidate = (typeof input === "object" && input)
    ? { ...(input as Record<string, unknown>) }
    : {};

  const keywords = normaliseStringArray(candidate["keywords"]);
  const secondary = normaliseStringArray(candidate["secondaryKeywords"]);
  const affiliateLinks = normaliseAffiliateLinks(candidate["affiliateLinks"]);
  const wordCount = parseNumber(candidate["wordCount"], 1400);

  return {
    topic: String(candidate["topic"] ?? ""),
    targetAudience: String(candidate["targetAudience"] ?? ""),
    keywords,
    secondaryKeywords: secondary,
    callToAction: candidate["callToAction"]
      ? String(candidate["callToAction"])
      : "",
    tone: candidate["tone"] ? String(candidate["tone"]) : "",
    monetizationAngle: candidate["monetizationAngle"]
      ? String(candidate["monetizationAngle"])
      : "",
    language: candidate["language"] ? String(candidate["language"]) : "English",
    model: candidate["model"] ? String(candidate["model"]) : "gpt-4o-mini",
    wordCount,
    includeInternalLinks: Boolean(candidate["includeInternalLinks"] ?? true),
    includeExternalLinks: Boolean(candidate["includeExternalLinks"] ?? true),
    affiliateLinks,
    siteId: candidate["siteId"] ? String(candidate["siteId"]) : "",
    parentPageId: candidate["parentPageId"]
      ? String(candidate["parentPageId"])
      : "",
    authorName: candidate["authorName"] ? String(candidate["authorName"]) : "",
    cronToken: candidate["cronToken"] ? String(candidate["cronToken"]) : "",
    dryRun: Boolean(candidate["dryRun"] ?? false),
  } satisfies AgentConfig & { dryRun?: boolean };
}

function normaliseStringArray(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function normaliseAffiliateLinks(value: unknown): AgentConfig["affiliateLinks"] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (
          item &&
          typeof item === "object" &&
          "label" in item &&
          "url" in item
        ) {
          return {
            label: String((item as { label: unknown }).label).trim(),
            url: String((item as { url: unknown }).url).trim(),
          };
        }
        return undefined;
      })
      .filter((entry): entry is { label: string; url: string } => Boolean(entry));
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, url] = line.split("|").map((part) => part.trim());
        return label && url ? { label, url } : undefined;
      })
      .filter((entry): entry is { label: string; url: string } => Boolean(entry));
  }
  return [];
}

function parseNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

async function assertAuthorized(header: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return;
  }

  if (!header) {
    throw new Error("Unauthorized request");
  }

  const token = header.replace(/Bearer\s+/i, "").trim();
  if (token !== secret) {
    throw new Error("Unauthorized request");
  }
}

function handleError(error: unknown) {
  console.error("Agent API error", error);
  const message =
    error instanceof Error ? error.message : "Unexpected server error";
  const statusCode = message.toLowerCase().includes("unauthorized") ? 401 : 500;

  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    { status: statusCode },
  );
}
