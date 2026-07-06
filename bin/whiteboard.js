#!/usr/bin/env node
import { spawn } from "child_process";
import { createServer } from "net";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const packageRoot = join(__dirname, "..");
const packageJson = JSON.parse(
  readFileSync(join(packageRoot, "package.json"), "utf8"),
);

function readOption(longName, shortName) {
  const longEquals = `--${longName}=`;

  for (let index = 2; index < process.argv.length; index += 1) {
    const arg = process.argv[index];

    if (arg.startsWith(longEquals)) {
      return arg.slice(longEquals.length);
    }

    if (arg === `--${longName}` || arg === shortName) {
      return process.argv[index + 1];
    }
  }

  return undefined;
}

function parsePort(value) {
  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`whiteboard-codex: invalid port "${value}".`);
    process.exit(1);
  }

  return port;
}

async function ensurePortAvailable(host, port) {
  await new Promise((resolve) => {
    const probe = createServer();

    probe.once("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `whiteboard-codex: port ${port} is already in use on ${host}.`,
        );
        console.error(`Try: whiteboard-codex --port ${port + 1}`);
        process.exit(1);
      }

      if (error.code === "EACCES") {
        console.error(`whiteboard-codex: cannot bind to port ${port}.`);
        console.error("Choose a non-privileged port with --port.");
        process.exit(1);
      }

      if (error.code === "EADDRNOTAVAIL" || error.code === "ENOTFOUND") {
        console.error(`whiteboard-codex: cannot bind to host "${host}".`);
        console.error("Choose another host with --host.");
        process.exit(1);
      }

      resolve();
    });

    probe.listen(port, host, () => {
      probe.close(resolve);
    });
  });
}

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(`whiteboard-codex ${packageJson.version}

Usage:
  whiteboard-codex
  whiteboard-codex --port 3344 --host 127.0.0.1
  PORT=3344 whiteboard-codex

Runs a local Excalidraw whiteboard for the current project.

Options:
  -p, --port <port>    Server port (default: 3333)
  -H, --host <host>    Server host (default: localhost)
  -h, --help           Show this help
  -v, --version        Show package version

It creates:
  .whiteboard/board.json
  .whiteboard/excalidraw-guide.md
  AGENTS.md managed Whiteboard Codex section
`);
  process.exit(0);
}

if (process.argv.includes("--version") || process.argv.includes("-v")) {
  console.log(packageJson.version);
  process.exit(0);
}

const serverPath = join(packageRoot, ".next", "standalone", "server.js");

if (!existsSync(serverPath)) {
  console.error("whiteboard-codex: built server was not found.");
  console.error(`Missing: ${serverPath}`);
  console.error(`Run this first in the package directory:`);
  console.error(`  cd ${packageRoot}`);
  console.error("  npm install");
  console.error("  npm run build");
  process.exit(1);
}

// 사용자가 whiteboard-codex를 실행한 디렉토리 (보드 파일 저장 위치)
const cwd = process.cwd();
process.env.WHITEBOARD_CWD = cwd;

const port = parsePort(readOption("port", "-p") ?? process.env.PORT ?? "3333");
const hostname = readOption("host", "-H") ?? process.env.HOSTNAME ?? "localhost";

await ensurePortAvailable(hostname, port);

const whiteboardDir = join(cwd, ".whiteboard");
const boardPath = join(whiteboardDir, "board.json");
const agentsPath = join(cwd, "AGENTS.md");

const instructionsStart = "<!-- whiteboard-codex:start -->";
const instructionsEnd = "<!-- whiteboard-codex:end -->";
const legacyPrefix = "open" + "board" + "-codex";
const legacyInstructionsStart = `<!-- ${legacyPrefix}:start -->`;
const legacyInstructionsEnd = `<!-- ${legacyPrefix}:end -->`;
const codexInstructions = `${instructionsStart}
## Whiteboard Codex

When working with this project:
- The shared whiteboard lives at \`.whiteboard/board.json\`.
- Before creating or editing diagrams, read \`.whiteboard/excalidraw-guide.md\`.
- To draw on the whiteboard, edit \`.whiteboard/board.json\` directly with file tools.
- The browser watches the board file through a long-poll version check, so saved changes appear automatically without constant 1-second requests.
- Keep the file as Excalidraw JSON with \`elements\` and \`files\`; do not add \`appState\`.
- Always read the board before writing because the user may have changed it in the browser.
${instructionsEnd}`;

if (!existsSync(whiteboardDir)) {
  mkdirSync(whiteboardDir, { recursive: true });
}

copyFileSync(
  join(packageRoot, "templates", "CODEX.md"),
  join(whiteboardDir, "excalidraw-guide.md"),
);

if (!existsSync(boardPath)) {
  writeFileSync(
    boardPath,
    JSON.stringify({ elements: [], files: {} }, null, 2) + "\n",
  );
}

function upsertCodexInstructions(existing) {
  const nextStartIndex = existing.indexOf(instructionsStart);
  const nextEndIndex = existing.indexOf(instructionsEnd);
  const legacyStartIndex = existing.indexOf(legacyInstructionsStart);
  const legacyEndIndex = existing.indexOf(legacyInstructionsEnd);
  const startIndex = nextStartIndex >= 0 ? nextStartIndex : legacyStartIndex;
  const endIndex =
    nextStartIndex >= 0 && nextEndIndex > nextStartIndex
      ? nextEndIndex
      : legacyEndIndex;
  const endMarker =
    nextStartIndex >= 0 && nextEndIndex > nextStartIndex
      ? instructionsEnd
      : legacyInstructionsEnd;

  if (startIndex >= 0 && endIndex > startIndex) {
    const before = existing.slice(0, startIndex).trimEnd();
    const after = existing
      .slice(endIndex + endMarker.length)
      .trimStart();

    return [before, codexInstructions, after]
      .filter(Boolean)
      .join("\n\n")
      .concat("\n");
  }

  return `${existing.trimEnd()}${existing.trim() ? "\n\n" : ""}${codexInstructions}\n`;
}

const agents = existsSync(agentsPath) ? readFileSync(agentsPath, "utf8") : "";
writeFileSync(agentsPath, upsertCodexInstructions(agents));

console.log(`whiteboard: http://${hostname}:${port}`);
console.log(`board file: ${cwd}/.whiteboard/board.json`);
console.log(`codex guide: ${cwd}/.whiteboard/excalidraw-guide.md`);
console.log(`codex instructions: updated ${cwd}/AGENTS.md`);

const child = spawn(process.execPath, [serverPath], {
  env: {
    ...process.env,
    PORT: String(port),
    HOSTNAME: hostname,
  },
  stdio: "inherit",
});

child.on("exit", (code) => process.exit(code ?? 0));
