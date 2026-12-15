import { ShieldCheck, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { FAQ, Intro, Loading, ErrorState } from "../components/ui";
import { useSiteConfig } from "../config/SiteConfig";
export default function Forms({ kind }: { kind: "apply" | "contact" }) {
  const apply = kind === "apply";
  const { config, loading, error, retry } = useSiteConfig();
  const url = apply ? config?.applicationFormUrl : config?.contactFormUrl;
  return (
    <div className="section-wrap">
      <Intro
        eyebrow={apply ? "A good place to begin" : "Let’s talk"}
        title={
          apply
            ? "A bigger future starts with a little curiosity."
            : "Good questions open doors."
        }
      >
        {apply
          ? "Young learners around the world can share enrollment interest using our application form. School students, college-bound learners and college freshers are all welcome."
          : "Have a question about the program, a school inquiry or an idea to share? Use the inquiry form or the contact details below."}
      </Intro>
      <div className="form-layout">
        <aside>
          {apply ? (
            <>
              <span className="eyebrow">What happens next</span>
              {[
                [
                  "You apply",
                  "Complete the external application form for yourself or your child.",
                ],
                ["We review", "The team reviews your submission."],
                [
                  "We connect",
                  "We get in touch using the contact details you provide.",
                ],
                ["We plan", "Discuss next steps and cohort availability."],
              ].map(([title, description], i) => (
                <div className="process-step" key={title}>
                  <span>{i + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </div>
              ))}
              <div className="privacy-note">
                <ShieldCheck />
                <p>
                  When applying for a child, use parent or guardian contact
                  details. Please avoid sharing sensitive personal information.
                </p>
              </div>
            </>
          ) : (
            <>
              <span className="eyebrow">Wherever you are. Let’s talk.</span>
              <h2>We’d love to hear what’s on your mind.</h2>
              {config?.contactEmail && (
                <p>
                  <strong>Email</strong>
                  <br />
                  <a
                    className="text-link"
                    href={"mailto:" + config.contactEmail}
                  >
                    {config.contactEmail}
                  </a>
                </p>
              )}
              {config?.contactPhone && (
                <p>
                  <strong>Phone</strong>
                  <br />
                  {config.contactPhone}
                </p>
              )}
              {config?.contactLocation && (
                <p>
                  <strong>Location</strong>
                  <br />
                  {config.contactLocation}
                </p>
              )}
              <p>
                Program details, schedules and cohort availability are shared
                directly by the Brainery team.
              </p>
              <Link to="/apply" className="text-link">
                Ready to apply?
              </Link>
            </>
          )}
        </aside>
        <section className="form-card external-form-card">
          <h2>{apply ? "Enrollment interest" : "Send an inquiry"}</h2>
          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorState error={error} retry={retry} />
          ) : url ? (
            <>
              <p>
                {apply
                  ? "Start with a short application for yourself or your child. Submitting interest does not confirm enrollment."
                  : "Share your question with our team using the inquiry form."}
              </p>
              <a
                className="button"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {apply ? "Open application form" : "Open inquiry form"}
                <ExternalLink size={17} aria-hidden="true" />
              </a>
              <p className="form-help">
                Opens in a new tab. Complete and submit your information on the
                external form.
              </p>
            </>
          ) : (
            <div className="form-availability" role="status">
              <h3>
                {apply
                  ? "Applications will open here soon."
                  : "Our inquiry form is not available yet."}
              </h3>
              <p>
                {config?.contactEmail
                  ? "You can email the team in the meantime."
                  : "Please check back for updated contact options."}
              </p>
              {config?.contactEmail && (
                <a
                  className="button secondary"
                  href={"mailto:" + config.contactEmail}
                >
                  Email Brainery
                </a>
              )}
              <Link
                to={apply ? "/curriculum" : "/program"}
                className="text-link"
              >
                {apply ? "Explore the curriculum" : "Learn about the program"}
              </Link>
            </div>
          )}
          <p className="form-help">
            <Link to="/privacy" className="text-link">
              How your information is used
            </Link>
          </p>
        </section>
      </div>
      <div className="faq-section section-wrap-inner">
        <div>
          <span className="eyebrow">Before you ask</span>
          <h2>A little clarity.</h2>
        </div>
        <FAQ />
      </div>
    </div>
  );
}
