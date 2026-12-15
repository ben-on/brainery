import { useState } from "react";
import { Lightbulb, CheckCircle2 } from "lucide-react";
import type { Challenge } from "../types";
import { checkAnswer } from "../services/content";

export default function ChallengePlayer({
  challenge,
  next,
}: {
  challenge: Challenge;
  next: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<{
    correct: boolean;
    explanation: string;
  } | null>(null);
  return (
    <article className="challenge-player">
      <div className="challenge-top">
        <span className="tag">{challenge.category}</span>
        <span>{challenge.difficulty}</span>
      </div>
      <h2>{challenge.title}</h2>
      <p className="problem">{challenge.statement}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (answer.trim()) setResult(checkAnswer(challenge, answer));
        }}
      >
        {challenge.options?.length ? (
          <fieldset className="answers">
            <legend>Choose your answer</legend>
            {challenge.options.map((o, i) => (
              <label key={o} className={answer === o ? "chosen" : ""}>
                <input
                  type="radio"
                  name="answer"
                  value={o}
                  checked={answer === o}
                  onChange={() => {
                    setAnswer(o);
                    setResult(null);
                  }}
                />
                <span>{String.fromCharCode(65 + i)}</span>
                {o}
              </label>
            ))}
          </fieldset>
        ) : (
          <label className="answer-input">
            Your answer
            <input
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setResult(null);
              }}
              maxLength={500}
              required
              placeholder="Think it through, then type here"
            />
          </label>
        )}
        <div className="challenge-actions">
          <button className="button" disabled={!answer.trim()}>
            Check answer
          </button>
          <button
            type="button"
            className="hint-button"
            onClick={() => setHint(!hint)}
          >
            <Lightbulb size={17} />
            {hint ? "Hide hint" : "A little hint"}
          </button>
        </div>
      </form>
      {hint && <div className="hint">{challenge.hint}</div>}
      {result && (
        <div
          className={"feedback " + (result.correct ? "correct" : "")}
          role="status"
        >
          <h3>
            {result.correct ? (
              <>
                <CheckCircle2 size={20} />
                You’ve got it!
              </>
            ) : (
              "A chance to rethink."
            )}
          </h3>
          <p>{result.explanation}</p>
          <button className="button secondary" onClick={next}>
            Next challenge
          </button>
        </div>
      )}
    </article>
  );
}
