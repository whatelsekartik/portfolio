/* eslint-disable @typescript-eslint/no-explicit-any */
const ACCOUNTS = ["whatelsekartik", "aminotkartik", "sitemango"];
const DAY_MS = 24 * 60 * 60 * 1000;

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function normalizeCalendar(payload: any) {
  if (!payload || !Array.isArray(payload.contributions)) {
    throw new Error("Provider did not return a contribution array");
  }

  const today = new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const firstDate = dateKey(new Date(todayUtc.getTime() - 380 * DAY_MS));
  const todayKey = dateKey(todayUtc);
  const rows = payload.contributions
    .filter((item: any) => item && typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date))
    .filter((item: any) => item.date >= firstDate && item.date <= todayKey)
    .map((item: any) => {
      const count = Number(item.count);
      return {
        date: item.date,
        count: Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0,
        level: Number.isFinite(Number(item.level)) ? Number(item.level) : 0,
      };
    })
    .sort((a: any, b: any) => a.date.localeCompare(b.date));

  const unique = new Map<string, any>(rows.map((row: any) => [row.date, row] as [string, any]));
  const contributions = [...unique.values()];
  const latestDate = contributions.at(-1)?.date;
  if (contributions.length < 350) {
    throw new Error("Provider returned only " + contributions.length + " days; expected a full-year calendar");
  }
  if (!latestDate || latestDate < dateKey(new Date(todayUtc.getTime() - 14 * DAY_MS))) {
    throw new Error("Provider calendar is stale; latest day was " + (latestDate || "missing"));
  }

  return {
    total: contributions.reduce((sum: number, item: any) => sum + item.count, 0),
    contributions,
    latestDate,
  };
}

async function getCalendar(login: string) {
  const providers = [
    {
      source: "github-contributions.vercel.app",
      url: "https://github-contributions.vercel.app/api/v1/" + encodeURIComponent(login),
    },
    {
      source: "github-contributions-api.jogruber.de",
      url: "https://github-contributions-api.jogruber.de/v4/" + encodeURIComponent(login) + "?y=last",
    },
  ];
  const errors: string[] = [];

  for (const provider of providers) {
    try {
      const response = await fetch(provider.url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const payload = await response.json();
      const normalized = normalizeCalendar(payload);
      return {
        login,
        data: { ...normalized, source: provider.source },
      };
    } catch (error) {
      errors.push(provider.source + ": " + (error instanceof Error ? error.message : "request failed"));
    }
  }

  return {
    login,
    error: errors.join(" · ") || "No contribution provider returned usable data",
  };
}

export const revalidate = 21600;

export async function GET() {
  const results = await Promise.all(ACCOUNTS.map(getCalendar));
  const accounts = Object.fromEntries(results.filter((r) => r.data).map((r) => [r.login, r.data]));
  const errors = Object.fromEntries(results.filter((r) => r.error).map((r) => [r.login, r.error]));
  return Response.json(
    { accounts, errors, generatedAt: new Date().toISOString(), window: "last 12 months" },
    {
      status: Object.keys(accounts).length ? 200 : 502,
      headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" },
    },
  );
}
