"use client";

import "@excalidraw/excalidraw/index.css";
import dynamic from "next/dynamic";
import { useEffect, useRef, useCallback, useState } from "react";

const Excalidraw = dynamic(
  async () => (await import("@excalidraw/excalidraw")).Excalidraw,
  { ssr: false },
);

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function ExcalidrawCanvas() {
  const [initialData, setInitialData] = useState<object | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const excalidrawAPI = useRef<any>(null);

  // 현재 브라우저가 알고 있는 파일 버전 (파일 수정 시각)
  const versionRef = useRef<number>(0);

  // 원격 파일 변경으로 인한 updateScene() 호출 중 → onChange에서 저장하지 않음
  const isRemoteUpdateRef = useRef<boolean>(false);

  // 저장 디바운스 타이머
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const syncMessageTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  // 브라우저 저장 중 도착한 서버 이벤트는 저장 완료 후 한 번만 반영
  const pendingRemoteVersionRef = useRef<number | null>(null);

  const showSyncMessage = useCallback((message: string) => {
    setSyncMessage(message);
    clearTimeout(syncMessageTimer.current);
    syncMessageTimer.current = setTimeout(() => {
      setSyncMessage(null);
    }, 3500);
  }, []);

  const applyRemoteBoard = useCallback(async (targetVersion?: number) => {
    if (saveTimer.current !== undefined) {
      pendingRemoteVersionRef.current = targetVersion ?? null;
      return;
    }

    try {
      const res = await fetch("/api/board", { cache: "no-store" });
      if (!res.ok) return;

      const data = await res.json();
      const nextVersion = data._version ?? 0;

      if (nextVersion === versionRef.current) return;

      versionRef.current = nextVersion;
      isRemoteUpdateRef.current = true;

      const files = data.files ?? {};
      const fileValues = Object.values(files);
      if (fileValues.length > 0) {
        excalidrawAPI.current?.addFiles(fileValues);
      }

      excalidrawAPI.current?.updateScene({
        elements: data.elements ?? [],
      });

      setTimeout(() => {
        isRemoteUpdateRef.current = false;
      }, 0);
    } catch {
      // long-poll watcher가 재시도하므로 일시적인 읽기 실패는 다음 응답에 맡김
    }
  }, []);

  // 초기 데이터 로드
  useEffect(() => {
    fetch("/api/board")
      .then((r) => r.json())
      .then((data) => {
        versionRef.current = data._version ?? 0;
        setInitialData({
          elements: data.elements ?? [],
          files: data.files ?? {},
        });
      })
      .catch(() => setInitialData({ elements: [], files: {} }));
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(saveTimer.current);
      clearTimeout(syncMessageTimer.current);
    };
  }, []);

  // board.json 버전이 바뀔 때까지 서버가 요청을 보류하는 long-poll watcher
  useEffect(() => {
    if (!initialData) return;

    let stopped = false;
    let controller: AbortController | undefined;

    const watchBoard = async () => {
      while (!stopped) {
        controller = new AbortController();

        try {
          const since = encodeURIComponent(String(versionRef.current));
          const res = await fetch(`/api/board/events?since=${since}`, {
            cache: "no-store",
            signal: controller.signal,
          });

          if (!res.ok) {
            await delay(1500);
            continue;
          }

          const data = await res.json();
          if (stopped) break;

          if (data._version !== versionRef.current) {
            await applyRemoteBoard(data._version);
          }
        } catch {
          if (!stopped) {
            await delay(1500);
          }
        }
      }
    };

    void watchBoard();

    return () => {
      stopped = true;
      controller?.abort();
    };
  }, [applyRemoteBoard, initialData]);

  // 사용자 편집 시 500ms 디바운스 후 저장
  const handleChange = useCallback(
    (elements: unknown, _appState: unknown, files: unknown) => {
      // 원격 변경 반영 중 발생한 업데이트는 저장하지 않음
      if (isRemoteUpdateRef.current) return;

      clearTimeout(saveTimer.current);

      saveTimer.current = setTimeout(() => {
        const saveVersion = versionRef.current;

        void (async () => {
          try {
            const response = await fetch("/api/board", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ elements, files, _version: saveVersion }),
            });
            const res = await response.json().catch(() => ({}));

            if (response.status === 409) {
              if (typeof res._version === "number") {
                pendingRemoteVersionRef.current = res._version;
              }

              showSyncMessage(
                "Board changed on disk. Reloaded the latest version.",
              );
              return;
            }

            if (!response.ok) {
              throw new Error("Failed to save board");
            }

            // 저장 후 서버 버전 동기화 → 다음 long-poll 응답에서 재업데이트 방지
            if (typeof res._version === "number") {
              versionRef.current = res._version;
            }
          } catch (error) {
            console.error(error);
            showSyncMessage("Board save failed. Check the terminal output.");
          } finally {
            saveTimer.current = undefined;

            if (
              pendingRemoteVersionRef.current !== null &&
              pendingRemoteVersionRef.current !== versionRef.current
            ) {
              const pendingVersion = pendingRemoteVersionRef.current;
              pendingRemoteVersionRef.current = null;
              void applyRemoteBoard(pendingVersion);
            } else {
              pendingRemoteVersionRef.current = null;
            }
          }
        })();
      }, 500);
    },
    [applyRemoteBoard, showSyncMessage],
  );

  if (!initialData) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-zinc-400 text-sm">Loading...</div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {syncMessage ? (
        <div className="absolute right-4 top-4 z-10 max-w-sm rounded-md border border-zinc-700 bg-zinc-950/95 px-3 py-2 text-sm text-zinc-100 shadow-lg">
          {syncMessage}
        </div>
      ) : null}
      <Excalidraw
        initialData={initialData}
        onChange={handleChange}
        excalidrawAPI={(api) => {
          excalidrawAPI.current = api;
        }}
      />
    </div>
  );
}
