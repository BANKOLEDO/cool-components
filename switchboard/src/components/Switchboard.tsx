import { useCallback, useEffect, useState } from "react";

const LINES = [
  { code: "A1", label: "Air", key: "1" },
  { code: "A2", label: "Light", key: "2" },
  { code: "B1", label: "Pump", key: "3" },
  { code: "B2", label: "Feed", key: "4" },
  { code: "C1", label: "Gate", key: "5" },
  { code: "C2", label: "Relay", key: "6" },
  { code: "D1", label: "Fan", key: "7" },
  { code: "D2", label: "Horn", key: "8" },
] as const;

const KEY_TO_INDEX = new Map<string, number>(
  LINES.map((line, index) => [line.key, index]),
);

export function Switchboard() {
  const [on, setOn] = useState<boolean[]>(() =>
    LINES.map((_, index) => index === 0 || index === 3),
  );
  const [last, setLast] = useState<number | null>(null);

  const toggle = useCallback((index: number) => {
    setOn((current) =>
      current.map((value, position) =>
        position === index ? !value : value,
      ),
    );
    setLast(index);
  }, []);

  const setAll = useCallback((value: boolean) => {
    setOn(LINES.map(() => value));
    setLast(null);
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

      const key = event.key.toLowerCase();
      if (key === "a") {
        event.preventDefault();
        setAll(true);
        return;
      }
      if (key === "r") {
        event.preventDefault();
        setAll(false);
        return;
      }

      const index = KEY_TO_INDEX.get(key);
      if (index !== undefined) {
        event.preventDefault();
        toggle(index);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setAll, toggle]);

  const live = on.filter(Boolean).length;

  return (
    <section className="sb-app">
      <div className="sb-shell">
        <header className="sb-head">
          <div>
            <p className="sb-kicker">Bench 01 / switching</p>
            <h1 className="sb-title">Switchboard</h1>
          </div>
          <p className="sb-count">
            <strong>{String(live).padStart(2, "0")}</strong>
            <span>/08 live</span>
          </p>
        </header>

        <div className="sb-rules" aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} data-hot={index < live ? "true" : "false"} />
          ))}
        </div>

        <div className="sb-grid" role="group" aria-label="Switch channels">
          {LINES.map((line, index) => (
            <div
              className="sb-row"
              key={line.code}
              data-on={on[index] ? "true" : "false"}
              data-last={last === index ? "true" : "false"}
            >
              <span className="sb-key">{line.key}</span>
              <span className="sb-code">{line.code}</span>
              <span className="sb-label">{line.label}</span>
              <button
                type="button"
                className="sb-switch"
                role="switch"
                aria-checked={on[index]}
                aria-label={`${line.label} channel`}
                onClick={() => toggle(index)}
              >
                <span className="sb-track">
                  <span className="sb-lever" />
                </span>
              </button>
              <span className="sb-state">
                {on[index] ? "live" : "open"}
              </span>
            </div>
          ))}
        </div>

        <footer className="sb-actions">
          <button type="button" onClick={() => setAll(false)}>
            all off <kbd>r</kbd>
          </button>
          <button type="button" onClick={() => setAll(true)}>
            arm all <kbd>a</kbd>
          </button>
        </footer>

        <p className="sb-note">keys 1–8 flip a line</p>
        <span className="sr-only" role="status">
          {`${live} of 8 lines live`}
        </span>
      </div>
    </section>
  );
}
