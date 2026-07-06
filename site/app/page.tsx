"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const command = "npx whiteboard-codex";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      onClick={handleCopy}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-700 transition hover:border-accent-mid hover:text-accent-deep"
      aria-label="Copy command"
      title="Copy command"
    >
      {copied ? (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      )}
    </button>
  );
}

function Step({
  label,
  title,
  detail,
}: {
  label: string;
  title: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent text-sm font-bold text-accent-deep">
        {label}
      </div>
      <h3 className="mb-2 text-base font-semibold text-zinc-950">{title}</h3>
      <p className="text-sm leading-6 text-zinc-600">{detail}</p>
    </div>
  );
}

function FileRow({
  path,
  detail,
}: {
  path: string;
  detail: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-zinc-200 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <code className="font-code text-sm text-zinc-950">{path}</code>
      <span className="text-sm text-zinc-600">{detail}</span>
    </div>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <section className="relative flex min-h-[78vh] flex-col overflow-hidden px-6 pb-20 pt-5">
        <Image
          src="/hero.svg"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover opacity-70"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.98)_0%,rgba(255,255,255,0.86)_46%,rgba(255,255,255,0.54)_100%)]" />

        <nav className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between">
          <span className="font-display text-xl font-semibold tracking-wide">
            whiteboard-codex
          </span>
          <Link
            href="https://github.com/jayychoii/openboard-claude"
            target="_blank"
            className="text-sm font-medium text-zinc-700 transition hover:text-accent-deep"
          >
            Original project
          </Link>
        </nav>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center">
          <div className="max-w-2xl pt-16">
            <div className="mb-6 flex items-center gap-4">
              <Image
                src="/excalidraw.png"
                alt="Excalidraw"
                width={48}
                height={48}
                className="drop-shadow-sm"
              />
              <Image
                src="/codex-mark.svg"
                alt="Codex terminal mark"
                width={52}
                height={52}
                unoptimized
                className="drop-shadow-sm"
              />
            </div>

            <h1 className="mb-5 text-5xl font-black leading-none tracking-normal text-zinc-950 md:text-7xl">
              whiteboard-codex
            </h1>
            <p className="mb-9 max-w-xl text-lg leading-8 text-zinc-700 md:text-xl">
              A local Excalidraw whiteboard that Codex can read and update
              through project files.
            </p>

            <div className="flex max-w-xl items-center gap-3 rounded-lg border border-zinc-300 bg-white/90 p-2 shadow-sm backdrop-blur">
              <span className="pl-3 font-code text-sm text-zinc-500">$</span>
              <code className="flex-1 overflow-x-auto whitespace-nowrap font-code text-sm font-semibold text-accent-deep">
                {command}
              </code>
              <CopyButton text={command} />
            </div>
          </div>
        </div>
      </section>

      <main>
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 max-w-2xl">
              <h2 className="mb-3 text-3xl font-bold tracking-normal">
                How it works
              </h2>
              <p className="text-base leading-7 text-zinc-600">
                The browser and Codex meet at one local file:
                <code className="ml-1 rounded bg-zinc-100 px-1.5 py-0.5 font-code text-sm text-zinc-900">
                  .whiteboard/board.json
                </code>
                .
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <Step
                label="1"
                title="Run the CLI"
                detail="Start the local server and create the Whiteboard files inside your project."
              />
              <Step
                label="2"
                title="Draw in Excalidraw"
                detail="Use the full browser editor for shapes, arrows, notes, and sketches."
              />
              <Step
                label="3"
                title="Codex reads AGENTS.md"
                detail="The CLI adds project instructions that point Codex to the board and guide."
              />
              <Step
                label="4"
                title="Share one JSON file"
                detail="Codex edits board.json and the browser reflects saved changes automatically."
              />
            </div>
          </div>
        </section>

        <section className="border-y border-zinc-200 bg-zinc-50 px-6 py-20">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="mb-3 text-3xl font-bold tracking-normal">
                Installed files
              </h2>
              <p className="text-base leading-7 text-zinc-600">
                The Codex version avoids tool-specific hook registration. It uses
                ordinary project instructions and local file access.
              </p>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white px-6 shadow-sm">
              <FileRow
                path="AGENTS.md"
                detail="Managed Whiteboard Codex instruction block"
              />
              <FileRow
                path=".whiteboard/board.json"
                detail="Shared Excalidraw drawing data"
              />
              <FileRow
                path=".whiteboard/excalidraw-guide.md"
                detail="Shape, color, arrow, and JSON rules for Codex"
              />
            </div>
          </div>
        </section>

        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-4 md:grid-cols-3">
              <Step
                label="A"
                title="Local first"
                detail="No API keys, signup, or cloud sync. The board stays in your project."
              />
              <Step
                label="B"
                title="Codex friendly"
                detail="Codex receives concise AGENTS.md guidance and a detailed Excalidraw JSON reference."
              />
              <Step
                label="C"
                title="Attributed"
                detail="Built as a Codex-focused adaptation of the MIT-licensed openboard-claude project."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-display text-lg text-zinc-950">
            whiteboard-codex
          </span>
          <p>
            Based on{" "}
            <Link
              href="https://github.com/jayychoii/openboard-claude"
              target="_blank"
              className="font-medium text-accent-deep hover:text-zinc-950"
            >
              jayychoii/openboard-claude
            </Link>
            . MIT licensed.
          </p>
        </div>
      </footer>
    </div>
  );
}
