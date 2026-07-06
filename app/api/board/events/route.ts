import { existsSync, mkdirSync, statSync } from "fs";
import { join } from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOARD_DIR = join(
  process.env.WHITEBOARD_CWD ?? process.cwd(),
  ".whiteboard",
);
const BOARD_PATH = join(BOARD_DIR, "board.json");
const POLL_INTERVAL_MS = 500;
const DEFAULT_TIMEOUT_MS = 30000;

function getBoardVersion() {
  try {
    return existsSync(BOARD_PATH) ? statSync(BOARD_PATH).mtimeMs : 0;
  } catch {
    return 0;
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(request: Request) {
  if (!existsSync(BOARD_DIR)) {
    mkdirSync(BOARD_DIR, { recursive: true });
  }

  const url = new URL(request.url);
  const since = Number(url.searchParams.get("since") ?? "-1");
  const timeout = Number(
    url.searchParams.get("timeout") ?? DEFAULT_TIMEOUT_MS,
  );
  const timeoutMs = Number.isFinite(timeout)
    ? Math.max(1000, Math.min(timeout, 60000))
    : DEFAULT_TIMEOUT_MS;
  const startedAt = Date.now();

  while (!request.signal.aborted) {
    const version = getBoardVersion();

    if (!Number.isFinite(since) || version !== since) {
      return Response.json({ _version: version, changed: true });
    }

    if (Date.now() - startedAt >= timeoutMs) {
      return Response.json({ _version: version, changed: false });
    }

    await delay(POLL_INTERVAL_MS);
  }

  return Response.json({ _version: getBoardVersion(), changed: false });
}
