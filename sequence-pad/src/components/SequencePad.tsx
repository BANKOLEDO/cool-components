import { useCallback, useEffect, useRef, useState } from "react";

const STEPS = 16;
const TRACKS = [
  { name: "kick", tone: 110 },
  { name: "snare", tone: 185 },
  { name: "hat", tone: 320 },
  { name: "clap", tone: 245 },
] as const;

type Pattern = boolean[][];

function emptyPattern(): Pattern {
  return TRACKS.map(() => Array.from({ length: STEPS }, () => false));
}

function seedPattern(): Pattern {
  const pattern = emptyPattern();
  pattern[0][0] = true;
  pattern[0][4] = true;
  pattern[0][8] = true;
  pattern[0][12] = true;
  pattern[1][4] = true;
  pattern[1][12] = true;
  pattern[2][2] = true;
  pattern[2][6] = true;
  pattern[2][10] = true;
  pattern[2][14] = true;
  pattern[3][7] = true;
  pattern[3][15] = true;
  return pattern;
}

function playTone(frequency: number) {
  const AudioContextClass =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  const context = new AudioContextClass();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = "square";
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.06, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.14);
  oscillator.onended = () => {
    void context.close();
  };
}

export function SequencePad() {
  const [pattern, setPattern] = useState<Pattern>(seedPattern);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [bpm, setBpm] = useState(112);
  const tick = useRef(0);

  const toggle = useCallback((track: number, position: number) => {
    setPattern((current) =>
      current.map((row, rowIndex) =>
        rowIndex === track
          ? row.map((value, column) =>
              column === position ? !value : value,
            )
          : row,
      ),
    );
  }, []);

  const stop = useCallback(() => {
    setPlaying(false);
    tick.current = 0;
    setStep(0);
  }, []);

  const clear = useCallback(() => {
    setPattern(emptyPattern());
    stop();
  }, [stop]);

  const randomize = useCallback(() => {
    setPattern(
      TRACKS.map((_, track) =>
        Array.from({ length: STEPS }, (_, position) =>
          track === 0 ? position % 4 === 0 : Math.random() > 0.82,
        ),
      ),
    );
  }, []);

  useEffect(() => {
    if (!playing) {
      return;
    }
    const id = window.setInterval(() => {
      setStep((current) => {
        const next = (current + 1) % STEPS;
        TRACKS.forEach((track, trackIndex) => {
          if (pattern[trackIndex][next]) {
            playTone(track.tone);
          }
        });
        return next;
      });
    }, 60000 / bpm);
    return () => window.clearInterval(id);
  }, [playing, bpm, pattern]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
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
      if (event.code === "Space") {
        event.preventDefault();
        setPlaying((current) => !current);
      } else if (event.key.toLowerCase() === "c") {
        event.preventDefault();
        clear();
      } else if (event.key.toLowerCase() === "x") {
        event.preventDefault();
        randomize();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [clear, randomize]);

  const hits = pattern.reduce(
    (total, row) => total + row.filter(Boolean).length,
    0,
  );

  return (
    <section className="sq-app">
      <div className="sq-shell">
        <header className="sq-head">
          <div>
            <p className="sq-kicker">Step lab 03 / sixteen</p>
            <h1 className="sq-title">Sequence Pad</h1>
          </div>
          <p className="sq-count">
            <strong>{String(step + 1).padStart(2, "0")}</strong>
            <span>/{STEPS}</span>
          </p>
        </header>

        <div className="sq-transport">
          <button
            type="button"
            className="sq-play"
            data-playing={playing ? "true" : "false"}
            onClick={() => setPlaying((current) => !current)}
          >
            {playing ? "stop" : "play"}
          </button>
          <label className="sq-tempo">
            <span>bpm</span>
            <input
              type="range"
              min={60}
              max={180}
              value={bpm}
              onChange={(event) => setBpm(Number(event.target.value))}
              aria-label="Tempo in beats per minute"
            />
            <strong>{bpm}</strong>
          </label>
          <button type="button" onClick={randomize}>
            seed
          </button>
          <button type="button" onClick={clear}>
            clear
          </button>
        </div>

        <div className="sq-board" role="group" aria-label="Step sequencer grid">
          <div className="sq-ruler" aria-hidden="true">
            <span />
            {Array.from({ length: STEPS }, (_, index) => (
              <span key={index} data-beat={index % 4 === 0 ? "true" : "false"}>
                {index + 1}
              </span>
            ))}
          </div>
          {TRACKS.map((track, trackIndex) => (
            <div className="sq-row" key={track.name}>
              <span className="sq-track">{track.name}</span>
              <div className="sq-steps">
                {pattern[trackIndex].map((active, position) => (
                  <button
                    key={position}
                    type="button"
                    className="sq-pad"
                    data-on={active ? "true" : "false"}
                    data-now={step === position ? "true" : "false"}
                    aria-pressed={active}
                    aria-label={`${track.name} step ${position + 1}`}
                    onClick={() => toggle(trackIndex, position)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <footer className="sq-status">
          <span>{playing ? "running" : "stopped"}</span>
          <span>{hits} hits</span>
          <span>{bpm} bpm</span>
        </footer>
        <p className="sq-hint">space play/stop · c clear · x seed</p>
        <span className="sr-only" role="status">
          {`Step ${step + 1} of ${STEPS}, ${playing ? "playing" : "stopped"}`}
        </span>
      </div>
    </section>
  );
}
