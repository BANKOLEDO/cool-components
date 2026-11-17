import { useCallback, useEffect, useRef, useState } from "react";

const MIN = 0;
const MAX = 100;
const SEGMENTS = 32;
const LIMIT = 88;
const PRESETS = [10, 40, 70, 95];

function clamp(value: number) {
  return Math.min(MAX, Math.max(MIN, value));
}

function modeFor(level: number) {
  if (level >= LIMIT) {
    return { label: "over", note: "signal past limit" };
  }
  if (level >= 70) {
    return { label: "hot", note: "strong signal" };
  }
  if (level >= 35) {
    return { label: "good", note: "signal steady" };
  }
  return { label: "low", note: "raise the level" };
}

export function MeterBar() {
  const [target, setTarget] = useState(62);
  const [level, setLevel] = useState(62);
  const [peak, setPeak] = useState(62);
  const dragging = useRef(false);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let current = level;
    let held = peak;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      current += (target - current) * Math.min(1, dt / 90);
      held = Math.max(current, held - dt / 160);
      setLevel(current);
      setPeak(held);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const setFromPointer = useCallback((clientX: number) => {
    const node = track.current;
    if (!node) {
      return;
    }
    const box = node.getBoundingClientRect();
    const ratio = (clientX - box.left) / box.width;
    setTarget(Math.round(clamp(ratio * MAX)));
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromPointer(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current) {
      setFromPointer(event.clientX);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      next = target - (event.shiftKey ? 10 : 1);
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      next = target + (event.shiftKey ? 10 : 1);
    } else if (event.key === "PageDown") {
      next = target - 20;
    } else if (event.key === "PageUp") {
      next = target + 20;
    } else if (event.key === "Home") {
      next = MIN;
    } else if (event.key === "End") {
      next = MAX;
    }

    if (next !== null) {
      event.preventDefault();
      setTarget(clamp(next));
    }
  };

  const mode = modeFor(level);
  const lit = Math.round((level / MAX) * SEGMENTS);

  return (
    <section className="mb-app">
      <div className="mb-shell">
        <header className="mb-head">
          <div>
            <p className="mb-kicker">Signal bench 02 / level</p>
            <h1 className="mb-title">Meter Bar</h1>
          </div>
          <div className="mb-readout" data-mode={mode.label}>
            <strong>{String(Math.round(level)).padStart(3, "0")}</strong>
            <span>%</span>
          </div>
        </header>

        <div className="mb-panel">
          <div className="mb-scale" aria-hidden="true">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>

          <div
            className="mb-track"
            ref={track}
            role="slider"
            tabIndex={0}
            aria-label="Signal level"
            aria-valuemin={MIN}
            aria-valuemax={MAX}
            aria-valuenow={Math.round(level)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
          >
            <div className="mb-segments" aria-hidden="true">
              {Array.from({ length: SEGMENTS }, (_, index) => {
                const threshold = ((index + 1) / SEGMENTS) * MAX;
                const isHot = threshold >= LIMIT;
                return (
                  <span
                    key={index}
                    data-on={index < lit ? "true" : "false"}
                    data-hot={isHot ? "true" : "false"}
                  />
                );
              })}
            </div>
            <span
              className="mb-limit"
              style={{ left: `${LIMIT}%` }}
              data-label="limit"
              aria-hidden="true"
            >
              limit
            </span>
            <span
              className="mb-peak"
              style={{ left: `${peak}%` }}
              aria-hidden="true"
            />
          </div>

          <div className="mb-status" data-mode={mode.label}>
            <span className="mb-mode">{mode.label}</span>
            <span className="mb-note">{mode.note}</span>
            <span className="mb-hold">peak {Math.round(peak)}</span>
          </div>
        </div>

        <div className="mb-actions" aria-label="Level presets">
          {PRESETS.map((preset) => (
            <button
              type="button"
              key={preset}
              data-active={Math.abs(target - preset) < 1 ? "true" : "false"}
              onClick={() => setTarget(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        <p className="mb-hint">drag the bar · arrows scrub · shift for tens</p>
        <span className="sr-only" role="status">
          {`Signal level ${Math.round(level)} percent, ${mode.label}`}
        </span>
      </div>
    </section>
  );
}
