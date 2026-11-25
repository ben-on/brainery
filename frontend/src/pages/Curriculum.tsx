import { useQuery } from "@tanstack/react-query";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { api } from "../services/api";
import type { Module } from "../types";
import { Intro, Loading, ErrorState, CTA } from "../components/ui";
export default function Curriculum() {
  const q = useQuery({
    queryKey: ["curriculum"],
    queryFn: () => api<Module[]>("/curriculum"),
  });
  return (
    <div className="section-wrap">
      <Intro
        eyebrow="The learning journey"
        title="Small steps. Deeper thinking."
      >
        Six connected months. Each builds on the last, from the first logical
        puzzle to a solution you can proudly explain.
      </Intro>
      <div className="curriculum-note">
        <span>FOUNDATION</span>
        <div className="progress-line" />
        <span>INDEPENDENCE</span>
      </div>
      {q.isLoading ? (
        <Loading />
      ) : q.isError ? (
        <ErrorState error={q.error} retry={() => q.refetch()} />
      ) : (
        <div className="modules">
          {q.data?.map((m) => (
            <details key={m.id} className="module" open={m.id === 1}>
              <summary>
                <span className="month">
                  MONTH {String(m.id).padStart(2, "0")}
                </span>
                <div>
                  <h2>{m.title}</h2>
                  <p>{m.objective}</p>
                </div>
                <ChevronDown />
              </summary>
              <div className="module-body">
                <div>
                  <span className="eyebrow">What we explore</span>
                  <ul className="topic-list">
                    {m.topics.map((t) => (
                      <li key={t}>
                        <CheckCircle2 size={16} />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="module-outcomes">
                  <h3>Skills you’ll build</h3>
                  <p>{m.skills}</p>
                  <h3>Try it in practice</h3>
                  <p>{m.exercise}</p>
                  <h3>By the end of the month</h3>
                  <p>{m.outcome}</p>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
      <div className="soft-panel">
        <h2>One curriculum. Two levels of challenge.</h2>
        <p>
          Junior (grades 7–9) and Senior (grades 10–12) groups explore the same
          core ideas. Problem difficulty, algorithmic depth and independent work
          are adapted to each group.
        </p>
      </div>
      <CTA />
    </div>
  );
}
