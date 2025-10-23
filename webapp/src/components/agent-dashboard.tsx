'use client';

import { useEffect, useMemo, useState } from "react";
import type { AgentConfig } from "@/lib/schema";
import type { AgentRunResult } from "@/lib/agent";

const CONFIG_STORAGE_KEY = "agentic-config-v1";
const HISTORY_STORAGE_KEY = "agentic-history-v1";

const defaultConfig: AgentConfig = {
  topic: "Top AI side hustles that can make money this month",
  targetAudience:
    "Independent creators and solopreneurs who want to build new income streams fast",
  keywords: [
    "ai side hustles",
    "make money with ai",
    "ai automation business",
  ],
  secondaryKeywords: [
    "passive income ideas",
    "ai automation agency",
    "digital products",
  ],
  callToAction:
    "Grab the free AI income playbook and discover the exact workflows used in this article.",
  tone: "actionable, energizing, credibility-backed, persuasive",
  monetizationAngle:
    "Promote high-ticket affiliate offers, automation services, and newsletter opt-ins that align with AI monetization.",
  language: "English",
  model: "gpt-4o-mini",
  wordCount: 1400,
  includeInternalLinks: true,
  includeExternalLinks: true,
  affiliateLinks: [],
  siteId: "",
  parentPageId: "",
  authorName: "AI Revenue Agent",
  cronToken: "",
};

type UiState = {
  config: AgentConfig;
  keywordsInput: string;
  secondaryKeywordsInput: string;
  affiliateInput: string;
};

const defaultUi: UiState = {
  config: defaultConfig,
  keywordsInput: defaultConfig.keywords.join("\n"),
  secondaryKeywordsInput: defaultConfig.secondaryKeywords.join("\n"),
  affiliateInput: "",
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function AgentDashboard() {
  const [ui, setUi] = useState<UiState>(defaultUi);
  const [history, setHistory] = useState<AgentRunResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedConfig = window.localStorage.getItem(CONFIG_STORAGE_KEY);
      const storedHistory = window.localStorage.getItem(HISTORY_STORAGE_KEY);

      if (storedConfig) {
        const parsed = JSON.parse(storedConfig) as AgentConfig;
        setUi({
          config: { ...defaultConfig, ...parsed },
          keywordsInput: (parsed.keywords ?? []).join("\n"),
          secondaryKeywordsInput: (parsed.secondaryKeywords ?? []).join("\n"),
          affiliateInput: (parsed.affiliateLinks ?? [])
            .map((link) => `${link.label} | ${link.url}`)
            .join("\n"),
        });
      }

      if (storedHistory) {
        setHistory(JSON.parse(storedHistory) as AgentRunResult[]);
      }
    } catch (err) {
      console.error("Failed to hydrate saved state", err);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      CONFIG_STORAGE_KEY,
      JSON.stringify(ui.config),
    );
  }, [ui.config, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(history.slice(0, 12)),
    );
  }, [history, hydrated]);

  const activeRun = history[0];

  const cronPayload = useMemo(() => {
    const parsed = normalizeConfig(ui);
    return JSON.stringify(parsed, null, 2);
  }, [ui]);

  async function handleRunAgent(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    setLoading(true);
    setError(null);

    const normalized = normalizeConfig(ui);
    setUi((prev) => ({ ...prev, config: normalized }));

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(normalized.cronToken
            ? { Authorization: `Bearer ${normalized.cronToken}` }
            : {}),
        },
        body: JSON.stringify(normalized),
      });

      const data = (await response.json()) as ApiRunResponse;

      if (!response.ok || !data.success || !data.run) {
        throw new Error(data.error || "Agent run failed");
      }

      setHistory((prev) => [data.run!, ...prev].slice(0, 12));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unknown agent error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function updateConfig<K extends keyof AgentConfig>(
    key: K,
    value: AgentConfig[K],
  ) {
    setUi((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        [key]: value,
      },
    }));
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-cyan-300">
            Money Machine
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white md:text-4xl">
            Autonomous Blog &amp; Google Sites Publisher
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200/80">
            Configure the agent once and it will generate, optimize, and publish
            monetized articles straight to Google Sites on autopilot.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-200 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
          <span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.7)]"></span>
          Revenue Mode: Active
        </div>
      </header>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[6fr_4fr]">
        <form
          className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg"
          onSubmit={handleRunAgent}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-white">
              Blog Blueprint
            </h2>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-900/50 disabled:text-cyan-200/70"
              disabled={loading}
            >
              {loading ? "Running agent..." : "Generate & Publish"}
            </button>
          </div>

          <FieldGroup label="Primary Topic">
            <textarea
              className="form-textarea"
              rows={2}
              value={ui.config.topic}
              onChange={(event) => updateConfig("topic", event.target.value)}
              required
            />
          </FieldGroup>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FieldGroup label="Target Audience">
              <textarea
                className="form-textarea"
                rows={3}
                value={ui.config.targetAudience}
                onChange={(event) =>
                  updateConfig("targetAudience", event.target.value)
                }
                required
              />
            </FieldGroup>
            <FieldGroup label="Tone & Voice">
              <textarea
                className="form-textarea"
                rows={3}
                value={ui.config.tone}
                onChange={(event) => updateConfig("tone", event.target.value)}
              />
            </FieldGroup>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FieldGroup label="Primary Keywords">
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="One keyword per line"
                value={ui.keywordsInput}
                onChange={(event) =>
                  setUi((prev) => ({
                    ...prev,
                    keywordsInput: event.target.value,
                    config: {
                      ...prev.config,
                      keywords: splitList(event.target.value),
                    },
                  }))
                }
              />
            </FieldGroup>
            <FieldGroup label="Secondary Keywords">
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="One keyword per line"
                value={ui.secondaryKeywordsInput}
                onChange={(event) =>
                  setUi((prev) => ({
                    ...prev,
                    secondaryKeywordsInput: event.target.value,
                    config: {
                      ...prev.config,
                      secondaryKeywords: splitList(event.target.value),
                    },
                  }))
                }
              />
            </FieldGroup>
          </div>

          <FieldGroup label="Conversion Call-To-Action">
            <textarea
              className="form-textarea"
              rows={2}
              value={ui.config.callToAction ?? ""}
              onChange={(event) =>
                updateConfig("callToAction", event.target.value)
              }
            />
          </FieldGroup>

          <FieldGroup label="Monetization Angle">
            <textarea
              className="form-textarea"
              rows={2}
              value={ui.config.monetizationAngle ?? ""}
              onChange={(event) =>
                updateConfig("monetizationAngle", event.target.value)
              }
            />
          </FieldGroup>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FieldGroup label="Language">
              <input
                className="form-input"
                value={ui.config.language}
                onChange={(event) => updateConfig("language", event.target.value)}
              />
            </FieldGroup>
            <FieldGroup label="Minimum Word Count">
              <input
                className="form-input"
                type="number"
                min={400}
                max={4000}
                value={ui.config.wordCount}
                onChange={(event) =>
                  updateConfig("wordCount", Number(event.target.value))
                }
              />
            </FieldGroup>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FieldGroup label="OpenAI Model">
              <input
                className="form-input"
                value={ui.config.model}
                onChange={(event) => updateConfig("model", event.target.value)}
              />
              <p className="form-helper">
                Works with GPT-4o, GPT-4o-mini, o4-mini, or any Responses API
                compatible model.
              </p>
            </FieldGroup>
            <FieldGroup label="Author Signature">
              <input
                className="form-input"
                value={ui.config.authorName ?? ""}
                onChange={(event) =>
                  updateConfig("authorName", event.target.value)
                }
              />
            </FieldGroup>
          </div>

          <FieldGroup label="Affiliate Offers">
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="One offer per line using the format: Label | https://example.com"
              value={ui.affiliateInput}
              onChange={(event) => {
                const value = event.target.value;
                setUi((prev) => ({
                  ...prev,
                  affiliateInput: value,
                  config: {
                    ...prev.config,
                    affiliateLinks: parseAffiliateLinks(value),
                  },
                }));
              }}
            />
            <p className="form-helper">
              These links will be woven into persuasive sections and calls to
              action automatically.
            </p>
          </FieldGroup>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FieldGroup label="Google Site ID">
              <input
                className="form-input"
                placeholder="my-money-site-id"
                value={ui.config.siteId ?? ""}
                onChange={(event) => updateConfig("siteId", event.target.value)}
              />
              <p className="form-helper">
                Find this in the Google Sites URL: https://sites.google.com/view/
                <span className="text-cyan-300">site-id</span>
              </p>
            </FieldGroup>
            <FieldGroup label="Parent Page (optional)">
              <input
                className="form-input"
                placeholder="home"
                value={ui.config.parentPageId ?? ""}
                onChange={(event) =>
                  updateConfig("parentPageId", event.target.value)
                }
              />
              <p className="form-helper">
                Leave blank to create the page at the site root.
              </p>
            </FieldGroup>
          </div>

          <FieldGroup label="Cron / API Token">
            <input
              className="form-input"
              placeholder="Match the CRON_SECRET env variable"
              value={ui.config.cronToken ?? ""}
              onChange={(event) => updateConfig("cronToken", event.target.value)}
            />
            <p className="form-helper">
              Set this to the same value as your CRON_SECRET environment
              variable to allow secure scheduled runs.
            </p>
          </FieldGroup>

          {error && (
            <div className="rounded-2xl border border-rose-400/50 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          )}
        </form>

        <aside className="flex flex-col gap-6">
          <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg">
            <h3 className="text-lg font-semibold text-white">
              Deployment Checklist
            </h3>
            <ul className="space-y-3 text-sm text-slate-200/85">
              <li className="flex items-start gap-3">
                <span className="mt-1 inline-block size-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                <span>
                  Set <code className="font-mono text-cyan-200">OPENAI_API_KEY</code>{" "}
                  for blog generation.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 inline-block size-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                <span>
                  Provide{" "}
                  <code className="font-mono text-cyan-200">
                    GOOGLE_SERVICE_ACCOUNT_EMAIL
                  </code>{" "}
                  and{" "}
                  <code className="font-mono text-cyan-200">
                    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
                  </code>{" "}
                  with Sites API access.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 inline-block size-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                <span>
                  Generate a strong token and set it as{" "}
                  <code className="font-mono text-cyan-200">CRON_SECRET</code> so
                  your scheduled calls stay secure.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 inline-block size-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                <span>
                  (Optional) Save a full preset JSON in{" "}
                  <code className="font-mono text-cyan-200">AGENT_PRESET</code> to
                  enable hands-free cron triggers.
                </span>
              </li>
            </ul>
            <div className="rounded-2xl border border-cyan-400/40 bg-cyan-400/10 p-4 text-xs text-cyan-100">
              Vercel Cron example: call{" "}
              <code className="font-mono text-white">GET /api/agent</code> with{" "}
              <code className="font-mono text-white">?token=CRON_SECRET</code>{" "}
              once per day to launch the agent.
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg">
            <h3 className="text-lg font-semibold text-white">Cron Payload</h3>
            <p className="mt-2 text-xs text-slate-200/70">
              Use this JSON body with the Vercel deploy hook or any scheduler to
              trigger blog generation via{" "}
              <code className="font-mono text-cyan-200">POST /api/agent</code>.
            </p>
            <pre className="mt-4 max-h-72 overflow-auto rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-[11px] leading-5 text-slate-200">
              <code>{cronPayload}</code>
            </pre>
          </div>
        </aside>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[4fr_6fr]">
        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg">
          <h3 className="text-lg font-semibold text-white">Latest Run</h3>
          {activeRun ? (
            <RunSummaryCard run={activeRun} />
          ) : (
            <p className="text-sm text-slate-200/70">
              No runs yet. Configure your blueprint and launch the agent.
            </p>
          )}
        </div>

        <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-lg">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Run History</h3>
            {history.length > 0 && (
              <button
                className="text-xs uppercase tracking-wide text-cyan-200 hover:text-cyan-100"
                onClick={() => setHistory([])}
              >
                Clear
              </button>
            )}
          </div>
          <div className="space-y-3">
            {history.length === 0 && (
              <p className="text-sm text-slate-200/70">
                Every run is logged here with publish status and timestamps.
              </p>
            )}
            {history.slice(0, 8).map((run) => (
              <article
                key={run.id}
                className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-200"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-base font-semibold text-white">
                      {run.draft.title}
                    </h4>
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                      {dateFormatter.format(new Date(run.finishedAt))}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {run.draft.metaDescription}
                  </p>
                  <StatusPill status={run.publish.status} />
                  {run.publish.liveUrl && (
                    <a
                      className="inline-flex items-center gap-1 text-xs font-medium text-cyan-200 hover:text-cyan-100"
                      href={run.publish.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Google Sites page →
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function RunSummaryCard({ run }: { run: AgentRunResult }) {
  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-200">
      <div className="flex flex-col gap-1">
        <h4 className="text-lg font-semibold text-white">{run.draft.title}</h4>
        <p className="text-xs uppercase tracking-widest text-cyan-200/70">
          {run.draft.readingTimeMinutes} min. read •{" "}
          {run.draft.focusKeywords.join(", ")}
        </p>
        <p className="text-xs text-slate-300">{run.draft.metaDescription}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Metric label="Words" value={run.draft.markdown.split(/\s+/).length} />
        <Metric
          label="Duration"
          value={`${run.durationSeconds.toFixed(0)}s`}
        />
        <Metric label="Status" value={run.publish.status.toUpperCase()} />
        {run.publish.liveUrl && (
          <Metric
            label="Google Sites URL"
            value={
              <a
                className="font-mono text-xs text-cyan-200 hover:text-cyan-100"
                href={run.publish.liveUrl}
                target="_blank"
                rel="noreferrer"
              >
                {run.publish.liveUrl}
              </a>
            }
          />
        )}
      </div>
      <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-200/80">
        <h5 className="text-xs font-semibold uppercase tracking-widest text-slate-100">
          Monetization Highlights
        </h5>
        <ul className="mt-2 space-y-1">
          {run.draft.monetizationHighlights.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              • {item}
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-lg border border-cyan-400/40 bg-cyan-400/10 p-2 text-xs text-cyan-100">
          CTA: {run.draft.callToAction}
        </p>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <p className="text-[10px] uppercase tracking-[0.4em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function StatusPill({ status }: { status: AgentRunResult["publish"]["status"] }) {
  const palette: Record<
    AgentRunResult["publish"]["status"],
    { text: string; bg: string; label: string }
  > = {
    success: {
      text: "text-emerald-200",
      bg: "bg-emerald-500/10 border-emerald-400/40",
      label: "Published",
    },
    failed: {
      text: "text-rose-200",
      bg: "bg-rose-500/10 border-rose-400/40",
      label: "Failed",
    },
    skipped: {
      text: "text-amber-200",
      bg: "bg-amber-500/10 border-amber-400/40",
      label: "Skipped",
    },
  };

  const colors = palette[status];

  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${colors.bg} ${colors.text}`}
    >
      <span className="size-2 rounded-full bg-current" />
      {colors.label}
    </span>
  );
}

type ApiRunResponse = {
  success: boolean;
  run?: AgentRunResult;
  error?: string;
};

function splitList(raw: string): string[] {
  return raw
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseAffiliateLinks(raw: string): AgentConfig["affiliateLinks"] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, url] = line.split("|").map((chunk) => chunk.trim());
      return label && url
        ? { label, url }
        : undefined;
    })
    .filter((entry): entry is { label: string; url: string } => Boolean(entry));
}

function normalizeConfig(ui: UiState): AgentConfig {
  const parsedAffiliate = parseAffiliateLinks(ui.affiliateInput);

  return {
    ...ui.config,
    keywords: splitList(ui.keywordsInput),
    secondaryKeywords: splitList(ui.secondaryKeywordsInput),
    affiliateLinks: parsedAffiliate,
  };
}

function FieldGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-100">
      <span className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}
