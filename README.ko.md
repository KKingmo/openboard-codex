<div align="center">

<img src="site/public/excalidraw.png" alt="Excalidraw" width="44" />&nbsp;&nbsp;&nbsp;<img src="site/public/codex-mark.svg" alt="Codex terminal mark" width="48" />

# whiteboard-codex

**Codex가 직접 그릴 수 있는 Excalidraw 화이트보드**

[![npm version](https://img.shields.io/npm/v/whiteboard-codex)](https://www.npmjs.com/package/whiteboard-codex)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.md) · [한국어](README.ko.md)

<img src="site/public/hero.svg" alt="whiteboard-codex로 Codex가 프로젝트 아키텍처를 그리는 흐름" width="840" />

</div>

## 사용법

프로젝트 폴더에서 실행합니다.

```bash
npx whiteboard-codex
```

브라우저가 열리면 Codex에게 이렇게 말하면 됩니다.

```text
whiteboard에 이 프로젝트의 아키텍처를 그려줘.
```

끝입니다. whiteboard-codex가 프로젝트 안에 공유 보드를 만들고, Codex가 그 보드를 읽고 수정할 수 있게 필요한 지침을 설치합니다.

## 무엇을 해주나요

whiteboard-codex는 현재 프로젝트에 Excalidraw 보드를 붙입니다. 사용자는 브라우저에서 그림을 보고 수정하고, Codex는 같은 보드 파일을 읽고 직접 그립니다.

```text
브라우저 Excalidraw
        ↕
.whiteboard/board.json
        ↕
Codex
```

보드는 로컬 파일로 저장됩니다. API 키, 계정, 외부 동기화 서비스가 필요 없습니다.

## 생성되는 파일

처음 실행하면 프로젝트에 아래 파일이 생깁니다.

```text
your-project/
├── AGENTS.md
└── .whiteboard/
    ├── board.json
    └── excalidraw-guide.md
```

`board.json`은 Excalidraw 보드 데이터입니다. `excalidraw-guide.md`는 Codex가 보드를 올바르게 수정하기 위한 가이드입니다. `AGENTS.md`에는 Codex가 whiteboard를 사용하는 방법이 자동으로 추가됩니다.

## 예시

아키텍처를 그릴 때:

```text
whiteboard에 이 프로젝트의 전체 아키텍처를 그려줘.
프론트엔드, API, DB, 외부 서비스 관계가 보이게 해줘.
```

플로우를 그릴 때:

```text
whiteboard에 로그인부터 결제 완료까지의 사용자 플로우를 그려줘.
```

기존 그림을 수정할 때:

```text
whiteboard의 현재 다이어그램에서 API 서버와 워커 사이에 큐를 추가해줘.
```

## 명령어

| 작업 | 명령어 |
|---|---|
| 보드 실행 | `npx whiteboard-codex` |
| 포트 지정 | `npx whiteboard-codex --port 3344` |
| 호스트 지정 | `npx whiteboard-codex --host 127.0.0.1` |
| 도움말 | `npx whiteboard-codex --help` |
| 버전 확인 | `npx whiteboard-codex --version` |

환경 변수도 사용할 수 있습니다.

```bash
PORT=3344 HOSTNAME=127.0.0.1 npx whiteboard-codex
```

## Codex에게 권장하는 첫 요청

Codex 세션을 이미 열어둔 상태라면, whiteboard-codex 실행 후 이렇게 말하면 됩니다.

```text
AGENTS.md를 다시 읽고 whiteboard를 사용해줘.
whiteboard에 이 프로젝트의 아키텍처를 그려줘.
```

새 Codex 세션에서는 `AGENTS.md` 지침을 읽고 자동으로 `.whiteboard/board.json`과 `.whiteboard/excalidraw-guide.md`를 참고할 수 있습니다.

## 동작 방식

1. `npx whiteboard-codex`가 로컬 서버를 실행합니다.
2. 브라우저에서 Excalidraw 보드가 열립니다.
3. 보드 데이터는 `.whiteboard/board.json`에 저장됩니다.
4. Codex는 파일 도구로 `board.json`을 읽고 수정합니다.
5. 브라우저는 변경된 보드를 자동으로 다시 불러옵니다.

저장 API는 보드 형태를 검증하고, `appState`를 제거하고, 파일을 atomic write로 저장합니다. 브라우저와 Codex가 동시에 수정하는 경우 `_version`으로 오래된 저장을 막습니다.

## 문제 해결

| 문제 | 해결 |
|---|---|
| npm 404가 납니다 | 패키지명이 `whiteboard-codex`인지, npm registry가 `https://registry.npmjs.org/`인지 확인하세요. |
| `.next/standalone/server.js`가 없다고 나옵니다 | `npx whiteboard-codex@latest`로 패키지를 다시 설치해 실행하세요. |
| 포트가 이미 사용 중입니다 | `npx whiteboard-codex --port 3344`처럼 다른 포트를 지정하세요. |
| Codex가 보드를 못 찾습니다 | `AGENTS.md를 다시 읽고 whiteboard를 사용해줘`라고 요청하세요. |
| 보드가 갱신되지 않습니다 | whiteboard-codex를 프로젝트 루트에서 실행했는지 확인하고 브라우저를 새로고침하세요. |

## 기술 스택

* [Next.js](https://nextjs.org/) · 스탠드얼론 로컬 서버
* [Excalidraw](https://github.com/excalidraw/excalidraw) · 화이트보드 에디터
* [React](https://react.dev/) · UI
* [Tailwind CSS](https://tailwindcss.com/) · 스타일링
* [TypeScript](https://www.typescriptlang.org/) · 타입 안전성

## 출처 표기

Whiteboard Codex는 이 레포지토리 관리자가 Codex용 버전으로 만든 프로젝트이며, MIT 라이선스로 공개된 [jayychoii/openboard-claude](https://github.com/jayychoii/openboard-claude)를 기반으로 했습니다. 원본 프로젝트의 저작권과 기여는 원저자 및 기여자에게 있습니다. 자세한 출처 표기는 [NOTICE.md](NOTICE.md)를 확인하세요.

이 프로젝트는 OpenAI, Anthropic, Excalidraw의 공식 프로젝트가 아니며 이들의 보증을 받지 않았습니다.

## 라이선스

MIT. 자세한 내용은 [LICENSE](LICENSE)를 확인하세요.
