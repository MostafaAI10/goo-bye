import { Camera, Pause, Play, Zap } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { TrainScene } from "@/lib/train-scene";
import { cn } from "@/lib/utils";

const control =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-navy-foreground/25 bg-navy/70 px-4 py-2 text-sm font-semibold text-navy-foreground backdrop-blur-sm transition-colors duration-150 hover:bg-navy-foreground/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-success aria-pressed:bg-success aria-pressed:text-success-foreground";

/** The full-width 3D high-speed train. Shows `fallback` if the browser can't draw 3D. */
export function TrainShowcase({ fallback }: { fallback: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<TrainScene | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [running, setRunning] = useState(true);
  const [boost, setBoost] = useState(false);
  const [front, setFront] = useState(false);

  useEffect(() => {
    let gone = false;
    // People who ask for less motion get a still train that they can start themselves.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) setRunning(false);
    // three.js is large and needs a browser, so it loads only here.
    void import("@/lib/train-scene")
      .then(({ createTrainScene }) => {
        if (gone || !host.current) return;
        scene.current = createTrainScene(host.current);
        if (calm) scene.current.setRunning(false);
        setReady(true);
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  if (failed) return <div className="relative px-4 pb-16">{fallback}</div>;

  return (
    <div className="relative lg:-mt-10">
      <div
        ref={host}
        role="img"
        tabIndex={0}
        aria-label="3D high-speed train moving along a viaduct through a city at night. Drag or use the arrow keys to turn the view."
        className={cn(
          "h-[22rem] w-full cursor-grab touch-pan-y overflow-hidden transition-opacity duration-700 select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:cursor-grabbing sm:h-[28rem] lg:h-[clamp(22rem,calc(100vh-27rem),32rem)]",
          ready ? "opacity-100" : "opacity-0",
        )}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const area = e.currentTarget.getBoundingClientRect();
          scene.current?.look(
            ((e.clientX - area.left) / area.width) * 2 - 1,
            ((e.clientY - area.top) / area.height) * 2 - 1,
          );
          if (!drag.current) return;
          scene.current?.rotate(
            (drag.current.x - e.clientX) * 0.004,
            (e.clientY - drag.current.y) * 0.003,
          );
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => scene.current?.look(0, 0)}
        onKeyDown={(e) => {
          const turns: Record<string, [number, number]> = {
            ArrowLeft: [-0.12, 0],
            ArrowRight: [0.12, 0],
            ArrowUp: [0, 0.05],
            ArrowDown: [0, -0.05],
          };
          const turn = turns[e.key];
          if (!turn) return;
          e.preventDefault();
          scene.current?.rotate(...turn);
        }}
      />

      {ready ? (
        <div className="absolute inset-x-0 bottom-4 flex flex-wrap items-center justify-center gap-2 px-4">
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
            aria-pressed={boost}
            onClick={() => {
              scene.current?.setBoost(!boost);
              setBoost(!boost);
            }}
          >
            <Zap aria-hidden="true" className="size-4" />
            Boost
          </button>
          <button
            type="button"
            className={control}
            aria-pressed={front}
            onClick={() => {
              scene.current?.setView(front ? "side" : "front");
              setFront(!front);
            }}
          >
            <Camera aria-hidden="true" className="size-4" />
            Front view
          </button>
        </div>
      ) : null}
    </div>
  );
}
