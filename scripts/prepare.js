#!/usr/bin/env node
// npm run build 후 standalone 디렉토리에 정적 파일을 복사합니다.
import { cpSync, existsSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

const root = process.cwd();
const standaloneDir = join(root, ".next", "standalone");

if (!existsSync(standaloneDir)) {
  console.error(
    "standalone 디렉토리가 없습니다. 먼저 npm run build를 실행하세요.",
  );
  process.exit(1);
}

// .next/static → .next/standalone/.next/static
cpSync(join(root, ".next", "static"), join(standaloneDir, ".next", "static"), {
  recursive: true,
});

// public → .next/standalone/public
const publicDir = join(root, "public");
if (existsSync(publicDir)) {
  cpSync(publicDir, join(standaloneDir, "public"), { recursive: true });
}

// Next standalone server.js embeds the build workspace path in nextConfig.
// Strip it from packaged output so the tarball is not tied to this local folder.
const serverPath = join(standaloneDir, "server.js");
if (existsSync(serverPath)) {
  const serverSource = readFileSync(serverPath, "utf8");
  const quotedRoot = JSON.stringify(root);
  const sanitizedSource = serverSource.split(quotedRoot).join("dir");

  if (sanitizedSource !== serverSource) {
    writeFileSync(serverPath, sanitizedSource);
  }
}

console.log("✓ standalone 정적 파일 복사 완료");
