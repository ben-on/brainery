import { Link } from "react-router-dom";
import { Brain, ChevronDown, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Brainery home">
      <span className="logo-symbol">
        <Brain size={29} />
        <i />
        <b>›</b>
      </span>
      <span>
        brainery<span className="logo-dot">.</span>
      </span>
    </Link>
  );
}
export function ButtonLink({
  to,
  children,
  secondary = false,
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link className={"button " + (secondary ? "secondary" : "")} to={to}>
      {children}
    </Link>
  );
}
export function Intro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}
export function Loading() {
  return (
    <div className="state" role="status">
      <LoaderCircle className="spin" /> Loading your next discovery…
    </div>
  );
}
export function ErrorState({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <div className="state error" role="alert">
      <p>{error instanceof Error ? error.message : "Something went wrong."}</p>
      {retry && (
        <button className="button secondary" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
export const faqs = [
  [
    "Does my child need coding experience?",
    "No. Both tracks begin with reasoning and problem-solving foundations. Curiosity and a willingness to try are the starting point.",
  ],
  [
    "How are the two tracks different?",
    "Grades 7–9 join the Junior group. Grades 10–12 join the Senior group. They share the same curriculum, with different problem difficulty, algorithmic depth and expectations for independent work.",
  ],
  [
    "Is this only a programming course?",
    "Programming is one tool we use. Students also work with puzzles, mathematics, logical reasoning and collaborative challenges to develop transferable thinking skills.",
  ],
  [
    "When do classes begin, and what does it cost?",
    "Cohort dates, schedules, learning format and tuition are communicated by the Brainery team after an inquiry. Submit an application to discuss availability.",
  ],
];
export function FAQ() {
  return (
    <div className="faq-list">
      {faqs.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <ChevronDown size={18} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function CTA() {
  return (
    <section className="cta">
      <div>
        <span className="eyebrow">A little curiosity goes a long way</span>
        <h2>
          The next great idea
          <br />
          could start with you.
        </h2>
        <p>Make room for a different kind of learning.</p>
      </div>
      <ButtonLink to="/apply">Start your Brainery journey</ButtonLink>
    </section>
  );
}
