import { useState } from "react";
import { Lightbulb, CheckCircle2 } from "lucide-react";
import type { Challenge } from "../types";
import { api } from "../services/api";
import { useMutation } from "@tanstack/react-query";
export default function ChallengePlayer({
  challenge,
  next,
}: {
  challenge: Challenge;
  next: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const result = useMutation({
    mutationFn: () =>
      api<{ correct: boolean; explanation: string }>(
        `/challenges/${challenge.id}/check`,
        "POST",
        { answer },
      ),
  });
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
          result.mutate();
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
                    result.reset();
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
                result.reset();
              }}
              maxLength={500}
              required
              placeholder="Think it through, then type here"
            />
          </label>
        )}
        <div className="challenge-actions">
          <button
            className="button"
            disabled={!answer.trim() || result.isPending}
          >
            {result.isPending ? "Checking…" : "Check answer"}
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
      {result.error && (
        <p role="alert" className="field-error">
          {result.error.message}
        </p>
      )}
      {result.data && (
        <div
          className={"feedback " + (result.data.correct ? "correct" : "")}
          role="status"
        >
          <h3>
            {result.data.correct ? (
              <>
                <CheckCircle2 size={20} />
                You’ve got it!
              </>
            ) : (
              "A chance to rethink."
            )}
          </h3>
          <p>{result.data.explanation}</p>
          <button className="button secondary" onClick={next}>
            Next challenge
          </button>
        </div>
      )}
    </article>
  );
}
