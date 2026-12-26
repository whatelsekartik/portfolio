import { backend } from "@/portfolio/data/portfolioData";

export interface AppsScriptEntry {
  date: string;
  name: string;
  message: string;
}

export interface AppsScriptResponse {
  ok?: boolean;
  reply?: string;
  delivered?: boolean;
  warning?: string;
  error?: string;
  entries?: AppsScriptEntry[];
}

/** Server-side only: prefer APPS_SCRIPT_URL so the endpoint stays off the client. */
export function appsScriptEndpoint(): string {
  return (
    process.env.APPS_SCRIPT_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    backend.endpoint ||
    ""
  );
}

async function readAppsScriptResponse(res: Response): Promise<AppsScriptResponse> {
  if (!res.ok) throw new Error(`Apps Script returned HTTP ${res.status}.`);
  const text = await res.text();
  try {
    return JSON.parse(text) as AppsScriptResponse;
  } catch {
    throw new Error("Apps Script returned an unreadable response.");
  }
}

/** Read guestbook entries through the server, keeping the endpoint off the client. */
export async function getAppsScript(): Promise<AppsScriptResponse> {
  const endpoint = appsScriptEndpoint();
  if (!endpoint) throw new Error("Apps Script endpoint is not configured.");
  const res = await fetch(endpoint, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    redirect: "follow",
    signal: AbortSignal.timeout(30_000),
  });
  return readAppsScriptResponse(res);
}

/** Call the Apps Script web app without a browser CORS preflight. */
export async function postAppsScript(
  params: Record<string, string>
): Promise<AppsScriptResponse> {
  const endpoint = appsScriptEndpoint();
  if (!endpoint) throw new Error("Apps Script endpoint is not configured.");

  const res = await fetch(endpoint, {
    method: "POST",
    body: new URLSearchParams(params),
    cache: "no-store",
    redirect: "follow",
    signal: AbortSignal.timeout(30_000),
  });
  return readAppsScriptResponse(res);
}
