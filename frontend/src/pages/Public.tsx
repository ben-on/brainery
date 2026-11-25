import { useQuery } from "@tanstack/react-query";
import {
  Intro,
  ButtonLink,
  CTA,
  FAQ,
  ErrorState,
  Loading,
} from "../components/ui";
import { api } from "../services/api";
export default function Public({
  kind,
}: {
  kind: "about" | "program" | "privacy" | "404";
}) {
  const program = useQuery({
    queryKey: ["program"],
    queryFn: () => api<{ title: string; description: string }>("/program"),
    enabled: kind === "program",
  });
  if (kind === "404")
    return (
      <div className="section-wrap narrow">
        <Intro
          eyebrow="A little off the path"
          title="This page hasn’t been discovered."
        >
          Let’s get you back to a good starting point.
        </Intro>
        <ButtonLink to="/">Back to Brainery</ButtonLink>
      </div>
    );
  if (kind === "privacy")
    return (
      <article className="section-wrap prose narrow">
        <Intro eyebrow="Your information" title="Privacy, in plain language." />
        <h2>What we collect</h2>
        <p>
          Enrollment forms collect a parent or guardian’s name, email and phone,
          the student’s grade and learning track, optional experience and
          comments, and consent. Contact forms collect your name, email, subject
          and message. We do not require student contact details or student
          accounts.
        </p>
        <h2>Why we use it</h2>
        <p>
          Brainery uses this information to review interest, respond to
          questions, discuss program fit and communicate enrollment next steps.
          Please avoid sharing sensitive student details in free-text fields.
        </p>
        <h2>Storage and access</h2>
        <p>
          Submissions are stored in Brainery’s application database and are
          accessible to authorized administrators. Administrator sign-in uses an
          essential session cookie. The MVP does not use advertising trackers.
        </p>
        <h2>Your choices</h2>
        <p>
          Use the contact form to request access, correction or deletion, or to
          withdraw communication consent. Include the parent or guardian email
          used for the application so the team can verify the request.
        </p>
        <p>
          Retention periods and operational privacy procedures should be
          confirmed by Brainery before public launch. This page explains the
          current application behavior and does not claim certified legal
          compliance.
        </p>
        <ButtonLink to="/contact" secondary>
          Contact Brainery
        </ButtonLink>
      </article>
    );
  if (kind === "about")
    return (
      <>
        <div className="section-wrap">
          <Intro
            eyebrow="The Brainery idea"
            title="Teach a skill. Open a possibility. Build a thinker."
          >
            We’re an educational company based in Ethiopia, helping young people
            develop the confidence to approach problems they haven’t seen
            before.
          </Intro>
          <div className="editorial-grid">
            <h2>
              Knowledge matters.
              <br />
              <em>Knowing how to use it matters too.</em>
            </h2>
            <div>
              <p>
                A student can remember a formula and still feel lost when a
                problem changes. Brainery focuses on the thinking between the
                question and the answer: understanding constraints, finding
                patterns, testing ideas and explaining a solution.
              </p>
              <p>
                Our mission is to develop independent thinkers through
                structured training in logic, mathematical reasoning,
                computational thinking, programming and algorithmic problem
                solving.
              </p>
            </div>
          </div>
          <div className="statement">
            “I don’t know yet”
            <br />
            <em>is a place to begin.</em>
          </div>
          <div className="editorial-grid">
            <h2>
              Different tools.
              <br />
              Connected thinking.
            </h2>
            <div>
              <h3>Mathematics gives us structure.</h3>
              <p>
                It helps students reason carefully, spot relationships and
                justify conclusions.
              </p>
              <h3>Logic makes reasoning visible.</h3>
              <p>
                Puzzles give learners a manageable space to test assumptions,
                make deductions and revise a strategy.
              </p>
              <h3>Programming makes ideas testable.</h3>
              <p>
                A program turns an approach into precise steps. Debugging
                teaches students to examine their own thinking.
              </p>
            </div>
          </div>
          <div className="soft-panel">
            <h2>Rooted in Ethiopia. Thinking beyond borders.</h2>
            <p>
              Our long-term vision is a globally recognized educational
              organization that helps young people become resourceful, creative
              problem solvers. We start with grades 7–12 and build habits that
              can transfer across subjects and future careers.
            </p>
          </div>
          <CTA />
        </div>
      </>
    );
  return (
    <>
      <div className="section-wrap">
        <Intro
          eyebrow="The Brainery program"
          title="Six months. A new way to approach a problem."
        >
          A structured journey for beginners in grades 7–12. Build your
          reasoning, learn Python and discover the satisfaction of figuring
          something out.
        </Intro>
        {program.isLoading ? (
          <Loading />
        ) : program.isError ? (
          <ErrorState error={program.error} retry={() => program.refetch()} />
        ) : (
          <div className="program-banner">
            <span>THE FLAGSHIP PROGRAM</span>
            <h2>{program.data?.title}</h2>
            <p>{program.data?.description}</p>
          </div>
        )}
        <div className="editorial-grid">
          <h2>Curiosity is the prerequisite.</h2>
          <div>
            <p>
              No prior programming experience is required. Students should be
              ready to participate, practice regularly and explain their ideas.
              Device access and learning format can be discussed with the team
              before enrollment.
            </p>
            <p>
              Each week introduces a question, explores a technique and creates
              room for deliberate practice. Learners solve puzzles, trace
              algorithms, write programs and discuss different approaches.
            </p>
          </div>
        </div>
        <div className="track-grid">
          <article>
            <span className="eyebrow">Junior · Grades 7–9</span>
            <h2>Build the foundation.</h2>
            <p>
              Guided logical reasoning, mathematical puzzles and introductory
              Python. Smaller steps and concrete examples help students become
              confident explaining their work.
            </p>
          </article>
          <article>
            <span className="eyebrow">Senior · Grades 10–12</span>
            <h2>Go a little deeper.</h2>
            <p>
              The same foundational curriculum with harder problems, greater
              algorithmic depth and more independent reasoning. Compare
              solutions and defend tradeoffs.
            </p>
          </article>
        </div>
        <div className="section-heading">
          <div>
            <span className="eyebrow">Practice with purpose</span>
            <h2>Try. Reflect. Improve.</h2>
          </div>
        </div>
        <div className="steps">
          {[
            [
              "Weekly challenges",
              "Apply a new technique through practical puzzles and beginner-friendly programming tasks.",
            ],
            [
              "Progress assessments",
              "Review reasoning, correctness and explanation. Use feedback to decide what to practice next.",
            ],
            [
              "Visible outcomes",
              "Decompose unfamiliar problems, write and debug Python, compare approaches and explain a solution clearly.",
            ],
          ].map(([t, d]) => (
            <article key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <div className="button-row">
          <ButtonLink to="/curriculum">See the six-month curriculum</ButtonLink>
          <ButtonLink to="/brain-gym" secondary>
            Try a sample challenge
          </ButtonLink>
        </div>
        <div className="section-wrap-inner">
          <FAQ />
        </div>
        <CTA />
      </div>
    </>
  );
}
