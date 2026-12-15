import { Intro, ButtonLink, CTA, FAQ } from "../components/ui";
import { programContent as program } from "../services/content";
import story from "../content/story.json";
export default function Public({
  kind,
}: {
  kind: "about" | "program" | "privacy" | "404";
}) {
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
        <h2>Using this website</h2>
        <p>
          This website does not have student accounts, an application database
          or an administrator login. Brain Gym answers are checked in your
          browser. They are not submitted to Brainery, and this version does not
          save progress or use advertising trackers.
        </p>
        <h2>Application and inquiry forms</h2>
        <p>
          When available, application and inquiry links open an external form,
          such as Google Forms. Your information is collected by that form
          provider when you use the form, rather than submitted through this
          website. Review the form’s privacy and consent information before
          submitting.
        </p>
        <h2>Information you share</h2>
        <p>
          Learners can apply for themselves. When applying for a child, use
          parent or guardian contact details. Forms may ask about your contact
          details, learning background and program interest. Avoid sharing
          sensitive personal information. Brainery uses submitted information to
          respond to inquiries and discuss enrollment next steps.
        </p>
        <h2>Contact and choices</h2>
        <p>
          Use the available contact options to ask about access, correction,
          deletion or communication preferences. Brainery should confirm its
          form settings and retention practices before collecting real
          applications.
        </p>
        <h2>Other services</h2>
        <p>
          Your hosting provider and external form provider may process
          information under their own policies. The website also requests fonts
          from Google Fonts when available.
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
            We’re a brain-training academy designed for young people around the
            world. We help curious learners build the confidence to approach
            problems they haven’t seen before.
          </Intro>
          <div className="editorial-grid">
            <h2>
              Knowledge matters.
              <br />
              <em>Knowing how to use it matters too.</em>
            </h2>
            <div>
              <p>{story.introduction}</p>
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
            <h2>Built for curious minds around the globe.</h2>
            <p>
              Our experience began in classrooms across Africa; our purpose
              reaches beyond borders. Brainery welcomes young learners
              everywhere, regardless of age or educational stage. We help them
              practice reasoning, creativity, communication and
              collaboration—habits to bring into their studies, projects and
              future careers.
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
          A shared journey for curious young learners worldwide, including those
          preparing for college and college freshers. Build your reasoning,
          learn Python and discover the satisfaction of figuring something out.
        </Intro>
        <div className="program-banner">
          <span>THE FLAGSHIP PROGRAM</span>
          <h2>{program.title}</h2>
          <p>{program.description}</p>
        </div>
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
        <div className="program-principles">
          <article>
            <span className="eyebrow">A shared foundation</span>
            <h2>One journey. Many starting points.</h2>
            <p>
              Everyone explores the same foundations in logic, mathematical
              reasoning, Python and problem solving. Your age or grade does not
              determine whether you can join.
            </p>
          </article>
          <article>
            <span className="eyebrow">Skills for what comes next</span>
            <h2>Bring your curiosity.</h2>
            <p>
              School students, learners preparing to enter college and college
              freshers are all welcome. Practice understanding problems, testing
              ideas and explaining your reasoning.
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
