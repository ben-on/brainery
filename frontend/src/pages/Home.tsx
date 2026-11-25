import {
  BrainCircuit,
  Shapes,
  Code2,
  MessageCircle,
  Lightbulb,
  Compass,
  Users,
  Check,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ButtonLink, CTA, FAQ } from "../components/ui";
import HeroPuzzle from "../features/HeroPuzzle";
const skills = [
  {
    icon: BrainCircuit,
    title: "Think logically",
    text: "Connect ideas, question assumptions and reason with clarity.",
  },
  {
    icon: Shapes,
    title: "See the patterns",
    text: "Find structure in the unfamiliar. Turn complexity into something understandable.",
  },
  {
    icon: Code2,
    title: "Build solutions",
    text: "Use mathematics and programming to bring your reasoning to life.",
  },
  {
    icon: MessageCircle,
    title: "Explain the why",
    text: "Share your thinking, learn together and make a case for your ideas.",
  },
];
export default function Home() {
  return (
    <>
      <section className="hero section-wrap">
        <div className="hero-copy">
          <span className="eyebrow pill">
            <span />
            Big possibilities. Curious minds.
          </span>
          <h1>
            Great minds
            <br />
            are <em>built.</em>
            <br />
            Not born.
          </h1>
          <p>
            Learning to code is a beginning.
            <br />
            Learning to think changes everything.
          </p>
          <p className="hero-description">
            We help young minds build the confidence to think critically, solve
            complex problems, and turn ideas into solutions.
          </p>
          <div className="button-row">
            <ButtonLink to="/program">Explore our program</ButtonLink>
            <ButtonLink to="/apply" secondary>
              Apply now
            </ButtonLink>
          </div>
          <div className="hero-meta">
            <span>
              <Check size={15} /> Grades 7–12
            </span>
            <span>
              <Check size={15} /> No coding experience needed
            </span>
          </div>
        </div>
        <HeroPuzzle />
      </section>
      <div className="belief-strip">
        <span>MORE THAN CODING.</span>
        <strong>A toolkit for thinking.</strong>
        <div>
          Logic <i /> Mathematics <i /> Programming <i /> Possibility
        </div>
      </div>
      <section className="section-wrap why">
        <div>
          <span className="eyebrow">The reason we exist</span>
          <h2>
            The world doesn’t need
            <br />
            more memorized answers.
            <br />
            <em>It needs better thinkers.</em>
          </h2>
        </div>
        <div className="why-copy">
          <p>
            What happens when a student meets a problem they’ve never seen
            before?
          </p>
          <p>
            At Brainery, that’s where the learning begins. We create space for
            students to ask questions, experiment, make mistakes and discover
            their own way forward.
          </p>
          <Link className="text-link" to="/about">
            Get to know Brainery
          </Link>
        </div>
      </section>
      <section className="skills-section">
        <div className="section-wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                Skills that go beyond the classroom
              </span>
              <h2>A stronger way to think.</h2>
            </div>
            <p>
              Four connected abilities.
              <br />A lifetime of possibilities.
            </p>
          </div>
          <div className="skill-grid">
            {skills.map(({ icon: Icon, title, text }) => (
              <article key={title}>
                <div className="icon-box">
                  <Icon />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section-wrap method">
        <div className="method-art">
          <div className="thought thought-one">
            <Lightbulb />
            What if…?
          </div>
          <div className="thought thought-two">
            <Code2 />
            Try. Test. Rethink.
          </div>
          <div className="thought thought-three">
            <Compass />I can figure this out.
          </div>
          <div className="method-line" />
        </div>
        <div>
          <span className="eyebrow">Our approach</span>
          <h2>
            Less “follow these steps.”
            <br />
            More “how could we?”
          </h2>
          <p>
            We use puzzles, mathematics and beginner-friendly programming
            challenges to help students develop their own reasoning.
          </p>
          <ul className="check-list">
            <li>
              <Check />
              Understand before solving
            </li>
            <li>
              <Check />
              Break big problems into smaller ones
            </li>
            <li>
              <Check />
              Compare approaches and learn from mistakes
            </li>
            <li>
              <Check />
              Explain, reflect and try again
            </li>
          </ul>
          <ButtonLink to="/program" secondary>
            How the program works
          </ButtonLink>
        </div>
      </section>
      <section className="journey-section">
        <div className="section-wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">One journey. Six months.</span>
              <h2>
                From “where do I start?”
                <br />
                to “let me try.”
              </h2>
            </div>
            <ButtonLink to="/curriculum" secondary>
              Explore the curriculum
            </ButtonLink>
          </div>
          <div className="journey-grid">
            {[
              ["01", "Learn to think", "Logic & computational thinking"],
              ["02", "Make it work", "Python fundamentals"],
              ["03", "Find your approach", "Problem-solving techniques"],
              ["04", "Connect the patterns", "Data structures"],
              ["05", "Think in algorithms", "Efficiency & challenges"],
              ["06", "Own your thinking", "AI literacy & independent work"],
            ].map(([n, t, d]) => (
              <Link to="/curriculum" key={n}>
                <span>MONTH {n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section-wrap gym-teaser">
        <div>
          <span className="eyebrow">Meet your next “aha!” moment</span>
          <h2>
            A little stretch
            <br />
            for your brain.
          </h2>
          <p>
            No sign-up. No pressure. Just a good problem
            <br />
            and a chance to see things differently.
          </p>
          <ButtonLink to="/brain-gym">Enter the Brain Gym</ButtonLink>
        </div>
        <div className="sample-card">
          <span className="tag">PATTERN RECOGNITION · WARM-UP</span>
          <h3>What comes next?</h3>
          <div className="sequence">
            3 <span>5</span> 9 <span>15</span> 23 <b>?</b>
          </div>
          <p>
            Each gap is a little bigger than the one before.
            <br />
            Can you find the rule?
          </p>
          <Link
            to="/brain-gym?category=Pattern%20recognition"
            className="text-link"
          >
            Try this challenge
          </Link>
        </div>
      </section>
      <section className="section-wrap join">
        <div>
          <Users />
          <span className="eyebrow">A place for curious minds</span>
          <h2>Start where you are.</h2>
          <p>
            Beginners are welcome. What matters is a willingness to explore.
          </p>
        </div>
        <article>
          <span>GRADES 7–9</span>
          <h3>The Junior group</h3>
          <p>
            Build a foundation in logic, mathematical reasoning and introductory
            programming, one discovery at a time.
          </p>
        </article>
        <article>
          <span>GRADES 10–12</span>
          <h3>The Senior group</h3>
          <p>
            The same foundations, with deeper algorithms, more demanding
            challenges and greater independence.
          </p>
        </article>
      </section>
      <section className="section-wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Your first step</span>
            <h2>Let’s begin with a conversation.</h2>
          </div>
        </div>
        <div className="steps">
          {[
            [
              "Share your interest",
              "A parent or guardian completes the short application.",
            ],
            [
              "Connect with our team",
              "We review your submission and contact your parent or guardian.",
            ],
            [
              "Find your next step",
              "Discuss track fit, cohort availability and practical details.",
            ],
          ].map(([t, d], i) => (
            <div key={t}>
              <span>{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section-wrap faq-section">
        <div>
          <span className="eyebrow">Good questions welcome</span>
          <h2>
            A few things
            <br />
            you might wonder.
          </h2>
          <Link to="/contact" className="text-link">
            Ask us something else
          </Link>
        </div>
        <FAQ />
      </section>
      <div className="section-wrap">
        <CTA />
      </div>
    </>
  );
}
