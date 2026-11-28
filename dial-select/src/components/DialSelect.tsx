import { useCallback, useEffect, useRef, useState } from "react";

const POSITIONS = [
  { code: "A1", label: "input" },
  { code: "A2", label: "trim" },
  { code: "B1", label: "drive" },
  { code: "B2", label: "filter" },
  { code: "C1", label: "resonance" },
  { code: "C2", label: "output" },
  { code: "D1", label: "send" },
  { code: "D2", label: "return" },
  { code: "E1", label: "mod" },
  { code: "E2", label: "depth" },
  { code: "F1", label: "rate" },
  { code: "F2", label: "bypass" },
] as const;

const STEP = 360 / POSITIONS.length;

function wrap(value: number) {
  return (value + POSITIONS.length) % POSITIONS.length;
}

export function DialSelect() {
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dial = useRef<HTMLDivElement>(null);

  const setFromPointer = useCallback((clientX: number, clientY: number) => {
    const node = dial.current;
    if (!node) {
      return;
    }
    const box = node.getBoundingClientRect();
    const x = clientX - (box.left + box.width / 2);
    const y = clientY - (box.top + box.height / 2);
    let angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
    if (angle < 0) {
      angle += 360;
    }
    setIndex(Math.round(angle / STEP) % POSITIONS.length);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromPointer(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      setFromPointer(event.clientX, event.clientY);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const step = useCallback((delta: number) => {
    setIndex((current) => wrap(current + delta));
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        step(1);
      } else if (event.key === "Home") {
        event.preventDefault();
        setIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setIndex(POSITIONS.length - 1);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step]);

  const selected = POSITIONS[index];
  const angle = index * STEP;

  return (
    <section className="ds-app">
      <div className="ds-shell">
        <header className="ds-head">
          <div>
            <p className="ds-kicker">Selector 05 / rotary</p>
            <h1 className="ds-title">Dial Select</h1>
          </div>
          <p className="ds-count">
            <strong>{String(index + 1).padStart(2, "0")}</strong>
            <span>/{POSITIONS.length}</span>
          </p>
        </header>

        <div className="ds-panel">
          <div
            className="ds-dial"
            ref={dial}
            role="slider"
            tabIndex={0}
            aria-label="Rotary selector"
            aria-valuemin={1}
            aria-valuemax={POSITIONS.length}
            aria-valuenow={index + 1}
            aria-valuetext={`${selected.code} ${selected.label}`}
            data-dragging={dragging ? "true" : "false"}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div className="ds-ticks" aria-hidden="true">
              {POSITIONS.map((position, positionIndex) => (
                <span
                  key={position.code}
                  data-active={positionIndex === index ? "true" : "false"}
                  style={{ transform: `rotate(${positionIndex * STEP}deg)` }}
                >
                  <i />
                </span>
              ))}
            </div>
            <div
              className="ds-pointer"
              style={{ transform: `rotate(${angle}deg)` }}
              aria-hidden="true"
            />
            <div className="ds-cap">
              <strong>{selected.code}</strong>
              <span>{selected.label}</span>
            </div>
          </div>

          <div className="ds-readout">
            <span>selected</span>
            <strong>{selected.label}</strong>
            <span>{selected.code}</span>
          </div>

          <div className="ds-steps">
            <button type="button" onClick={() => step(-1)} aria-label="Previous detent">
              −
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next detent">
              +
            </button>
          </div>
        </div>

        <div className="ds-legend" aria-label="Detents">
          {POSITIONS.map((position, positionIndex) => (
            <button
              key={position.code}
              type="button"
              data-active={positionIndex === index ? "true" : "false"}
              onClick={() => setIndex(positionIndex)}
            >
              <span>{position.code}</span>
            </button>
          ))}
        </div>

        <p className="ds-hint">drag the dial · arrows turn · home/end jump</p>
        <span className="sr-only" role="status">
          {`Selected ${selected.code}, ${selected.label}`}
        </span>
      </div>
    </section>
  );
}
