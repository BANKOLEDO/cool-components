import { useEffect, useMemo, useState } from "react";

const STEPS = [-2, -1, 0, 1, 2, 3, 4];
const RATIOS = [
  { label: "second", value: 1.125 },
  { label: "third", value: 1.25 },
  { label: "fourth", value: 1.333 },
  { label: "fifth", value: 1.5 },
];

function round(value: number) {
  return Math.round(value * 100) / 100;
}

export function TypeScale() {
  const [base, setBase] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [sample, setSample] = useState("Paper over ink");
  const [copied, setCopied] = useState(false);

  const sizes = useMemo(
    () =>
      STEPS.map((step) => ({
        step,
        size: round(base * ratio ** step),
      })),
    [base, ratio],
  );

  const tokens = sizes
    .map(({ step, size }) => `--type-${step < 0 ? `minus-${Math.abs(step)}` : step}: ${size}px;`)
    .join("\n");

  useEffect(() => {
    if (!copied) {
      return;
    }
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tokens);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="ts-app">
      <div className="ts-shell">
        <header className="ts-head">
          <div>
            <p className="ts-kicker">Proof sheet 04 / modular</p>
            <h1 className="ts-title">Type Scale</h1>
          </div>
          <button
            type="button"
            className="ts-copy"
            data-copied={copied ? "true" : "false"}
            onClick={() => void copy()}
          >
            {copied ? "copied" : "copy tokens"}
          </button>
        </header>

        <div className="ts-controls">
          <label className="ts-control">
            <span>base</span>
            <input
              type="range"
              min={12}
              max={24}
              value={base}
              onChange={(event) => setBase(Number(event.target.value))}
              aria-label="Base size"
            />
            <strong>{base}px</strong>
          </label>
          <label className="ts-control">
            <span>ratio</span>
            <input
              type="range"
              min={1.125}
              max={1.5}
              step={0.005}
              value={ratio}
              onChange={(event) => setRatio(Number(event.target.value))}
              aria-label="Scale ratio"
            />
            <strong>{round(ratio)}</strong>
          </label>
          <div className="ts-presets" aria-label="Ratio presets">
            {RATIOS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                data-active={Math.abs(ratio - preset.value) < 0.003}
                onClick={() => setRatio(preset.value)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ts-proof">
          <div className="ts-lines" aria-hidden="true">
            {Array.from({ length: 9 }, (_, index) => (
              <span key={index} />
            ))}
          </div>

          <div className="ts-sample">
            <label className="ts-sample-label" htmlFor="type-sample">
              specimen
            </label>
            <input
              id="type-sample"
              className="ts-sample-input"
              value={sample}
              onChange={(event) => setSample(event.target.value)}
              maxLength={42}
              aria-label="Specimen text"
            />
          </div>

          <ol className="ts-list">
            {[...sizes].reverse().map(({ step, size }) => (
              <li key={step}>
                <span className="ts-step">
                  {step < 0 ? `−${Math.abs(step)}` : `+${step}`}
                </span>
                <span className="ts-size">{size.toFixed(1)}</span>
                <span className="ts-specimen" style={{ fontSize: `${size}px` }}>
                  {sample || "Paper over ink"}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <footer className="ts-foot">
          <span>7 steps</span>
          <span>base {base}px</span>
          <span>ratio {round(ratio)}</span>
        </footer>
      </div>
    </section>
  );
}
