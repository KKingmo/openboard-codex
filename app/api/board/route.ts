import { NextResponse } from "next/server";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "fs";
import { basename, join } from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOARD_DIR = join(
  process.env.WHITEBOARD_CWD ?? process.cwd(),
  ".whiteboard",
);
const BOARD_PATH = join(BOARD_DIR, "board.json");

type BoardData = {
  elements: unknown[];
  files: Record<string, unknown>;
};

function emptyBoard(): BoardData {
  return { elements: [], files: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeBoard(
  value: unknown,
  options: { requireFiles?: boolean } = {},
): BoardData | null {
  if (!isRecord(value) || !Array.isArray(value.elements)) {
    return null;
  }

  if (options.requireFiles && !isRecord(value.files)) {
    return null;
  }

  return {
    elements: value.elements,
    files: isRecord(value.files) ? value.files : {},
  };
}

function ensureBoardDir() {
  if (!existsSync(BOARD_DIR)) {
    mkdirSync(BOARD_DIR, { recursive: true });
  }
}

function getBoardVersion() {
  try {
    return existsSync(BOARD_PATH) ? statSync(BOARD_PATH).mtimeMs : 0;
  } catch {
    return 0;
  }
}

function atomicWriteBoard(board: BoardData) {
  ensureBoardDir();

  const tempPath = join(
    BOARD_DIR,
    `board.json.${process.pid}.${Date.now()}.tmp`,
  );

  try {
    writeFileSync(tempPath, JSON.stringify(board, null, 2) + "\n");
    renameSync(tempPath, BOARD_PATH);
  } catch (error) {
    try {
      if (existsSync(tempPath)) {
        unlinkSync(tempPath);
      }
    } catch {
      // Keep the original write error.
    }

    throw error;
  }

  return getBoardVersion();
}

function backupCorruptBoard() {
  try {
    if (!existsSync(BOARD_PATH)) return null;

    ensureBoardDir();

    const backupPath = join(BOARD_DIR, `board.json.${Date.now()}.bak`);
    copyFileSync(BOARD_PATH, backupPath);

    return basename(backupPath);
  } catch {
    return null;
  }
}

function readBoardFile() {
  if (!existsSync(BOARD_PATH)) {
    return { ...emptyBoard(), _version: 0 };
  }

  try {
    const parsed = JSON.parse(readFileSync(BOARD_PATH, "utf8"));
    const board = normalizeBoard(parsed);

    if (!board) {
      throw new Error("Invalid board shape");
    }

    return { ...board, _version: getBoardVersion() };
  } catch {
    const backupPath = backupCorruptBoard();
    const board = emptyBoard();
    let version = 0;

    try {
      version = atomicWriteBoard(board);
    } catch {
      version = 0;
    }

    return {
      ...board,
      _version: version,
      _recovered: true,
      _backup: backupPath,
    };
  }
}

function getClientVersion(request: Request, body: unknown) {
  const ifMatch = request.headers.get("if-match");
  const headerVersion = ifMatch
    ? Number(ifMatch.replace(/^W\//, "").replaceAll('"', ""))
    : Number.NaN;

  if (Number.isFinite(headerVersion)) {
    return headerVersion;
  }

  if (!isRecord(body)) {
    return null;
  }

  const bodyVersion = Number(body._version);
  return Number.isFinite(bodyVersion) ? bodyVersion : null;
}

export async function GET() {
  return NextResponse.json(readBoardFile());
}

export async function PUT(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const board = normalizeBoard(body, { requireFiles: true });

  if (!board) {
    return NextResponse.json(
      {
        ok: false,
        error: "Expected board data with elements array and files object",
      },
      { status: 400 },
    );
  }

  const clientVersion = getClientVersion(request, body);
  const currentVersion = getBoardVersion();

  if (
    clientVersion !== null &&
    currentVersion !== 0 &&
    clientVersion !== currentVersion
  ) {
    const currentBoard = readBoardFile();

    return NextResponse.json(
      {
        ok: false,
        conflict: true,
        error: "Board changed on disk before this save completed",
        _version: currentBoard._version,
        board: {
          elements: currentBoard.elements,
          files: currentBoard.files,
        },
      },
      { status: 409 },
    );
  }

  const version = atomicWriteBoard(board);
  return NextResponse.json({ ok: true, _version: version });
}
