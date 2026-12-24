import { Eye, Map, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { TrainScene, TrainStatus } from "@/lib/train-scene";

const control =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-navy-foreground/25 bg-navy/70 px-4 py-2 text-sm font-semibold text-navy-foreground backdrop-blur-sm transition-colors duration-150 hover:bg-navy-foreground/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

/** The interactive 3D train. Shows `fallback` if the browser can't draw 3D. */
export function TrainShowcase({ fallback }: { fallback: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TrainScene | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState<TrainStatus | null>(null);
  const [failed, setFailed] = useState(false);
  const [running, setRunning] = useState(true);
  const [follow, setFollow] = useState(false);

  useEffect(() => {
    let gone = false;
    // People who ask for less motion get a still train that they can start themselves.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) setRunning(false);
    // three.js is large and needs a browser, so it loads only here.
    void import("@/lib/train-scene")
      .then(({ createTrainScene }) => {
        if (gone || !host.current) return;
        scene.current = createTrainScene(host.current, setStatus);
        scene.current.setRunning(!calm);
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  if (failed) return <>{fallback}</>;

  return (
    <div className="relative min-w-0">
      <div
        ref={host}
        role="img"
        tabIndex={0}
        aria-label="3D model of a train running between Central and Riverside stations. Drag or use the arrow keys to turn the view."
        className="h-72 w-full cursor-grab [mask-image:radial-gradient(ellipse_farthest-side,black_82%,transparent)] touch-pan-y rounded-xl select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing sm:h-96 lg:h-[30rem]"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          scene.current?.rotate(
            (drag.current.x - e.clientX) * 0.008,
            (e.clientY - drag.current.y) * 0.005,
          );
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const turns: Record<string, [number, number]> = {
            ArrowLeft: [-0.2, 0],
            ArrowRight: [0.2, 0],
            ArrowUp: [0, 0.1],
            ArrowDown: [0, -0.1],
          };
          const turn = turns[e.key];
          if (!turn) return;
          e.preventDefault();
          scene.current?.rotate(...turn);
        }}
      />

      {status ? (
        <>
          <p className="pointer-events-none absolute top-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-card px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-card-foreground shadow-raised">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-success motion-safe:animate-pulse"
            />
            {status.stopped ? "Now at" : "Next stop"}: {status.station}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              className={control}
              onClick={() => {
                scene.current?.setRunning(!running);
                setRunning(!running);
              }}
            >
              {running ? (
                <Pause aria-hidden="true" className="size-4" />
              ) : (
                <Play aria-hidden="true" className="size-4" />
              )}
              {running ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              className={control}
              onClick={() => {
                scene.current?.setFollow(!follow);
                setFollow(!follow);
              }}
            >
              {follow ? (
                <Map aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
              {follow ? "Whole line" : "Follow train"}
            </button>
            <span className="w-full text-center text-xs text-navy-foreground/70">
              Drag to turn the view
            </span>
          </div>
        </>
      ) : null}
    </div>
  );
}
