import { useState } from "react";
import {
  UserRound,
  BrainCircuit,
  Lightbulb,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
import { Intro, ButtonLink, CTA } from "../components/ui";
import founders from "../content/team.json";
import story from "../content/story.json";
import AcademyStory from "../components/AcademyStory";

import { publicAsset } from "../config/assets";

export interface FounderProfile {
  id: string;
  name: string;
  role: string;
  image: string;
  summary: string;
  highlights?: string[];
  imagePosition?: string;
}
export function FounderCard({ profile }: { profile: FounderProfile }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const showPhoto = profile.image && failedImage !== profile.image;
  return (
    <article
      className="founder-card"
      aria-label={`${profile.role} profile: ${profile.name}`}
    >
      <div className="founder-portrait">
        {showPhoto ? (
          <img
            src={publicAsset(profile.image)}
            alt={`Portrait of ${profile.name}`}
            style={{ objectPosition: profile.imagePosition || "50% 10%" }}
            loading="lazy"
            decoding="async"
            onError={() => setFailedImage(profile.image)}
          />
        ) : (
          <div
            className="portrait-placeholder"
            role="img"
            aria-label="Co-founder portrait placeholder"
          >
            <UserRound size={72} strokeWidth={1} />
            <span>Portrait coming soon</span>
          </div>
        )}
        <span className="founder-role">{profile.role}</span>
      </div>
      <div className="founder-copy">
        <h3>{profile.name}</h3>
        <p>{profile.summary}</p>
        {profile.highlights?.length ? (
          <ul className="founder-highlights">
            {profile.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
const benefits = [
  {
    icon: BrainCircuit,
    title: "Approach the unfamiliar",
    text: "Practice understanding a question, identifying constraints and breaking a large problem into manageable parts.",
  },
  {
    icon: Lightbulb,
    title: "Try ideas with purpose",
    text: "Look for patterns, test a small example and compare approaches instead of stopping at the first answer.",
  },
  {
    icon: MessagesSquare,
    title: "Make your thinking clear",
    text: "Explain why a solution works, listen to other perspectives and use feedback to improve your reasoning.",
  },
];
export default function WhoWeAre() {
  return (
    <div className="section-wrap who-page">
      <Intro eyebrow="Who we are" title="People behind the possibilities.">
        Two co-founders. One belief: learning to think well opens possibilities
        for young people around the world.
      </Intro>
      <section className="founding-team" aria-labelledby="team-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">The founding team</span>
            <h2 id="team-heading">Meet the minds behind Brainery.</h2>
          </div>
          <p>
            A shared commitment to
            <br />
            independent thinking.
          </p>
        </div>
        <p className="founders-introduction">{story.foundersIntroduction}</p>
        <div className="founder-grid">
          {founders.map((profile) => (
            <FounderCard key={profile.id} profile={profile} />
          ))}
        </div>
      </section>
      <AcademyStory />
      <section className="thinking-benefits" aria-labelledby="benefits-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Why train your thinking?</span>
            <h2 id="benefits-heading">Build habits for the next challenge.</h2>
          </div>
        </div>
        <p className="benefits-intro">
          Brain training at Brainery means guided practice in reasoning, problem
          solving and reflection. These are habits to bring into your studies,
          projects and everyday decisions.
        </p>
        <div className="benefit-grid">
          {benefits.map(({ icon: Icon, title, text }) => (
            <article key={title}>
              <div className="icon-box">
                <Icon aria-hidden="true" />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="open-learning">
        <Sparkles size={28} aria-hidden="true" />
        <div>
          <span className="eyebrow">Curiosity knows no borders</span>
          <h2>A shared journey, wherever you begin.</h2>
          <p>
            Wherever you live, and whether you are in school, preparing for
            college or starting university, bring your curiosity. Our six-month
            journey builds from reasoning foundations toward programming,
            algorithms and independent problem solving.
          </p>
          <div className="button-row">
            <ButtonLink to="/program">Explore our program</ButtonLink>
            <ButtonLink to="/brain-gym" secondary>
              Try a brain challenge
            </ButtonLink>
          </div>
        </div>
      </section>
      <CTA />
    </div>
  );
}
