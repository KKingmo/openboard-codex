<div align="center">

<img src="site/public/excalidraw.png" alt="Excalidraw" width="44" />&nbsp;&nbsp;&nbsp;<img src="site/public/codex-mark.svg" alt="Codex terminal mark" width="48" />

# whiteboard-codex

**An Excalidraw whiteboard Codex can draw on**

[![npm version](https://img.shields.io/npm/v/whiteboard-codex)](https://www.npmjs.com/package/whiteboard-codex)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.md) · [한국어](README.ko.md)

<img src="site/public/hero.svg" alt="Codex drawing a project architecture in whiteboard-codex" width="840" />

</div>

## Usage

Run this from your project directory.

```bash
npx whiteboard-codex
```

When the board opens, ask Codex:

```text
Draw this project's architecture on the whiteboard.
```

That is the whole flow. whiteboard-codex creates a shared board in your project and installs the instructions Codex needs to read and edit it.

## What It Does

whiteboard-codex attaches an Excalidraw board to the current project. You view and edit the board in the browser. Codex reads and updates the same board file.

```text
Browser Excalidraw
        ↕
.whiteboard/board.json
        ↕
Codex
```

The board is stored as a local project file. No API keys, accounts, or external sync services are required.

## Created Files

On first run, the CLI creates:

```text
your-project/
├── AGENTS.md
└── .whiteboard/
    ├── board.json
    └── excalidraw-guide.md
```

`board.json` is the shared Excalidraw scene. `excalidraw-guide.md` tells Codex how to write valid Excalidraw JSON. `AGENTS.md` gets a Whiteboard Codex section so Codex knows how to use both files.

## Examples

Draw architecture:

```text
Draw this project's architecture on the whiteboard.
Show the frontend, API, database, and external services.
```

Draw a user flow:

```text
Draw the user flow from login to checkout completion in whiteboard.
```

Update an existing diagram:

```text
In the current whiteboard diagram, add a queue between the API server and worker.
```

## Commands

| Task | Command |
|---|---|
| Run the board | `npx whiteboard-codex` |
| Set port | `npx whiteboard-codex --port 3344` |
| Set host | `npx whiteboard-codex --host 127.0.0.1` |
| Help | `npx whiteboard-codex --help` |
| Version | `npx whiteboard-codex --version` |

Environment variables also work.

```bash
PORT=3344 HOSTNAME=127.0.0.1 npx whiteboard-codex
```

## Recommended First Prompt

If a Codex session is already open, run whiteboard-codex and then say:

```text
Re-read AGENTS.md and use whiteboard.
Draw this project's architecture on the whiteboard.
```

New Codex sessions can read `AGENTS.md` and then use `.whiteboard/board.json` and `.whiteboard/excalidraw-guide.md` directly.

## How It Works

1. `npx whiteboard-codex` starts a local server.
2. The browser opens an Excalidraw board.
3. Board data is stored in `.whiteboard/board.json`.
4. Codex reads and edits `board.json` with file tools.
5. The browser reloads the latest board version automatically.

The API validates board shape, strips `appState`, writes atomically, and rejects stale saves with `_version` conflicts.

## Troubleshooting

| Problem | Fix |
|---|---|
| npm returns 404 | Check that the package name is `whiteboard-codex` and your npm registry is `https://registry.npmjs.org/`. |
| `.next/standalone/server.js` is missing | Reinstall the package with `npx whiteboard-codex@latest`. |
| Port is already in use | Run `npx whiteboard-codex --port 3344`. |
| Codex cannot find the board | Ask Codex to re-read `AGENTS.md` and use whiteboard. |
| The board does not update | Make sure whiteboard-codex was started from the project root, then refresh the browser once. |

## Tech Stack

* [Next.js](https://nextjs.org/) · Standalone local server
* [Excalidraw](https://github.com/excalidraw/excalidraw) · Whiteboard editor
* [React](https://react.dev/) · UI
* [Tailwind CSS](https://tailwindcss.com/) · Styling
* [TypeScript](https://www.typescriptlang.org/) · Type safety

## Attribution

Whiteboard Codex was created as a Codex-focused version by this repository's maintainer, based on the MIT-licensed [jayychoii/openboard-claude](https://github.com/jayychoii/openboard-claude) project. Original authorship remains with the upstream author and contributors. See [NOTICE.md](NOTICE.md) for attribution details.

This project is not affiliated with or endorsed by OpenAI, Anthropic, or Excalidraw.

## License

MIT. See [LICENSE](LICENSE).
