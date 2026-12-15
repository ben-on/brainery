import { ChevronDown, CheckCircle2 } from "lucide-react";
import { curriculum } from "../services/content";

import { Intro, CTA } from "../components/ui";
export default function Curriculum() {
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
      <div className="modules">
        {curriculum.map((m) => (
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
      <div className="soft-panel">
        <h2>A shared journey for every curious mind.</h2>
        <p>
          Young learners worldwide, at any age or educational stage, explore the
          same foundations. Whether you are in school, preparing to join college
          or a college fresher, the focus is on developing your reasoning
          through practice.
        </p>
      </div>
      <CTA />
    </div>
  );
}
