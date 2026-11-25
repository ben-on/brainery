import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import type { Challenge } from "../types";
import { Intro, Loading, ErrorState } from "../components/ui";
import ChallengePlayer from "../features/ChallengePlayer";
export default function Gym() {
  const [params] = useSearchParams();
  const [category, setCategory] = useState(
    params.get("category") || "All challenges",
  );
  const [index, setIndex] = useState(0);
  const q = useQuery({
    queryKey: ["challenges"],
    queryFn: () => api<Challenge[]>("/challenges"),
  });
  const list = (q.data || []).filter(
    (c) => category === "All challenges" || c.category === category,
  );
  return (
    <div className="section-wrap gym-page">
      <Intro eyebrow="The Brain Gym" title="Give your curiosity a workout.">
        A handful of problems. Plenty of ways to think. Take your time, try an
        approach, and discover the reasoning behind the answer.
      </Intro>
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <ErrorState error={q.error} retry={() => q.refetch()} />
      ) : (
        <>
          <div className="category-tabs" aria-label="Challenge categories">
            {["All challenges", ...new Set(q.data?.map((c) => c.category))].map(
              (c) => (
                <button
                  key={c}
                  className={category === c ? "active" : ""}
                  onClick={() => {
                    setCategory(c);
                    setIndex(0);
                  }}
                >
                  {c}
                </button>
              ),
            )}
          </div>
          <div className="gym-layout">
            <aside>
              <span className="eyebrow">Your thinking space</span>
              <h3>
                Good problems
                <br />
                reward patience.
              </h3>
              <p>
                Understand the question.
                <br />
                Look for a pattern.
                <br />
                Try a small example.
                <br />
                Explain your reasoning.
              </p>
              <span className="gym-counter">
                {list.length ? index + 1 : 0} / {list.length} challenges
              </span>
              <div className="challenge-dots">
                {list.map((c, i) => (
                  <button
                    key={c.id}
                    aria-label={`Open ${c.title}`}
                    aria-current={i === index ? "step" : undefined}
                    className={i === index ? "active" : ""}
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>
              <small>No account or personal details needed.</small>
            </aside>
            {list[index] ? (
              <ChallengePlayer
                key={list[index].id}
                challenge={list[index]}
                next={() => setIndex((index + 1) % list.length)}
              />
            ) : (
              <p>No published challenges in this category yet.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
