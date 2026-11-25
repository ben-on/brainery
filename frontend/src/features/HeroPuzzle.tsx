import { useState } from "react";
import { Sparkles, Check, RotateCcw } from "lucide-react";
export default function HeroPuzzle() {
  const [order, setOrder] = useState<number[]>([]);
  const sequence = [1, 2, 4, 8];
  const solved = order.length === 4;
  function choose(n: number) {
    if (solved) return;
    if (n === sequence[order.length]) setOrder([...order, n]);
    else setOrder([]);
  }
  return (
    <div className="hero-puzzle">
      <div className="puzzle-header">
        <span>
          <Sparkles size={16} /> THE THINKING SPACE
        </span>
        <span className="puzzle-tag">Try it out</span>
      </div>
      <div className="puzzle-question">
        <span>A small challenge. A new connection.</span>
        <h2>
          Every idea starts
          <br />
          with a pattern.
        </h2>
      </div>
      <div
        className="orbit"
        aria-label="Select the numbers in doubling order, starting with 1"
      >
        <svg viewBox="0 0 400 240" aria-hidden="true">
          <path d="M65 160L158 55L320 78L266 198L65 160M158 55L266 198M65 160L320 78" />
        </svg>
        {[1, 4, 2, 8].map((n, i) => (
          <button
            key={n}
            className={`node node-${i} ${order.includes(n) ? "selected" : ""}`}
            onClick={() => choose(n)}
            aria-label={`Select ${n}`}
            disabled={solved}
          >
            {n}
            <small>
              {order.includes(n) ? (
                <Check size={12} />
              ) : i === 0 ? (
                "start"
              ) : (
                "?"
              )}
            </small>
          </button>
        ))}
      </div>
      <div className="puzzle-bottom" aria-live="polite">
        <span>
          {solved
            ? "You found it. Each number doubles."
            : `Connect the doubles: ${order.length ? order.join(" · ") : "start with 1"}`}
        </span>
        <button aria-label="Reset pattern" onClick={() => setOrder([])}>
          <RotateCcw size={17} />
        </button>
      </div>
      <div className="floating-note">
        <span className="note-mark">✧</span>Curiosity is a superpower.
      </div>
    </div>
  );
}
