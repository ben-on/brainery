import { useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { FAQ, Intro } from "../components/ui";
export const applicationSchema = z
  .object({
    parent_name: z
      .string()
      .trim()
      .min(2, "Please enter the parent or guardian’s full name.")
      .max(120),
    email: z.string().email("Please enter a valid email.").max(254),
    phone: z.string().min(7, "Please enter a contact phone number.").max(30),
    grade: z.coerce.number().min(7).max(12),
    track: z.enum(["Junior", "Senior"]),
    experience: z.string().max(1000),
    comments: z.string().max(3000),
    consent: z.literal(true, {
      error: "Please give consent before submitting.",
    }),
    website: z.string().max(0),
  })
  .refine((v) => (v.grade <= 9 ? v.track === "Junior" : v.track === "Senior"), {
    message: "Choose the track matching the grade.",
    path: ["track"],
  });
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().email("Please enter a valid email.").max(254),
  subject: z.string().trim().min(3, "Please add a subject.").max(200),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters.")
    .max(5000),
  website: z.string().max(0),
});
export default function Forms({ kind }: { kind: "apply" | "contact" }) {
  const apply = kind === "apply";
  const key = useRef(crypto.randomUUID());
  const schema: z.ZodType<Record<string, any>, Record<string, any>> = apply
    ? applicationSchema
    : contactSchema;
  const form = useForm<Record<string, any>>({
    resolver: zodResolver(schema),
    defaultValues: apply
      ? {
          grade: 7,
          track: "Junior",
          experience: "",
          comments: "",
          website: "",
          consent: false,
        }
      : { name: "", email: "", subject: "", message: "", website: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: Record<string, any>) =>
      api<{ message: string }>(apply ? "/applications" : "/contact", "POST", {
        ...values,
        submission_key: key.current,
      }),
  });
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: () => api<Record<string, string>>("/settings"),
    enabled: !apply,
  });
  const field = (
    name: string,
    label: string,
    type = "text",
    optional = false,
  ) => (
    <label className="form-field" key={name}>
      {label}
      {optional && <span className="optional"> (optional)</span>}
      {type === "textarea" ? (
        <textarea
          rows={4}
          {...form.register(name)}
          aria-invalid={!!form.formState.errors[name]}
        />
      ) : (
        <input
          type={type}
          {...form.register(name)}
          aria-invalid={!!form.formState.errors[name]}
          autoComplete={
            name === "email"
              ? "email"
              : name === "phone"
                ? "tel"
                : name.includes("name")
                  ? "name"
                  : undefined
          }
        />
      )}
      <span className="field-error">
        {form.formState.errors[name]?.message as string}
      </span>
    </label>
  );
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
          ? "Tell us a little about your learner. Our team will contact the parent or guardian to discuss fit, availability and next steps."
          : "Have a question about the program, a school inquiry or an idea to share? Send it our way."}
      </Intro>
      <div className="form-layout">
        <aside>
          {apply ? (
            <>
              <span className="eyebrow">What happens next</span>
              {[
                ["You apply", "Share a few details using this form."],
                ["We review", "The team reviews your submission."],
                ["We connect", "We contact the parent or guardian."],
                ["We plan", "Discuss next steps and cohort availability."],
              ].map(([t, d], i) => (
                <div className="process-step" key={t}>
                  <span>{i + 1}</span>
                  <div>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                </div>
              ))}
              <div className="privacy-note">
                <ShieldCheck />
                <p>
                  We ask for parent or guardian contact details. Please don’t
                  include sensitive information about your child.
                </p>
              </div>
            </>
          ) : (
            <>
              <span className="eyebrow">In Ethiopia. Open to ideas.</span>
              <h2>We’d love to hear what’s on your mind.</h2>
              {settings.isError ? (
                <p>
                  Contact details are unavailable. You can still send an inquiry
                  using this form.
                </p>
              ) : (
                settings.data &&
                Object.entries(settings.data)
                  .filter(([k, v]) => k.startsWith("contact_") && v)
                  .map(([k, v]) => (
                    <p key={k}>
                      <strong>{k.replace("contact_", "")}</strong>
                      <br />
                      {v}
                    </p>
                  ))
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
        <div className="form-card">
          {mutation.isSuccess ? (
            <div className="success" role="status">
              <CheckCircle2 size={44} />
              <h2>
                {apply
                  ? "Your next chapter is on its way."
                  : "Message received."}
              </h2>
              <p>{mutation.data.message}</p>
              {apply && (
                <p>
                  Submitting interest does not confirm enrollment. The team will
                  share the available next steps.
                </p>
              )}
              <Link className="button" to={apply ? "/curriculum" : "/"}>
                {apply ? "Explore the curriculum" : "Back to Brainery"}
              </Link>
            </div>
          ) : (
            <form
              onSubmit={form.handleSubmit((v) => mutation.mutate(v))}
              noValidate
            >
              <h2>{apply ? "Enrollment interest" : "Send an inquiry"}</h2>
              <p className="form-help">
                {apply
                  ? "Please have a parent or guardian complete this form."
                  : "All fields are required."}
              </p>
              {apply ? (
                <>
                  {field("parent_name", "Parent / guardian full name")}
                  <div className="form-row">
                    {field("email", "Parent / guardian email", "email")}
                    {field("phone", "Parent / guardian phone", "tel")}
                  </div>
                  <div className="form-row">
                    <label className="form-field">
                      Student’s grade
                      <select
                        {...form.register("grade", {
                          onChange: (e) =>
                            form.setValue(
                              "track",
                              Number(e.target.value) <= 9 ? "Junior" : "Senior",
                            ),
                        })}
                      >
                        {[7, 8, 9, 10, 11, 12].map((n) => (
                          <option key={n} value={n}>
                            Grade {n}
                          </option>
                        ))}
                      </select>
                      <span className="field-error">
                        {form.formState.errors.grade?.message as string}
                      </span>
                    </label>
                    <label className="form-field">
                      Preferred learning track
                      <select {...form.register("track")}>
                        <option>Junior</option>
                        <option>Senior</option>
                      </select>
                      <span className="field-error">
                        {form.formState.errors.track?.message as string}
                      </span>
                    </label>
                  </div>
                  {field(
                    "experience",
                    "Prior programming experience",
                    "textarea",
                    true,
                  )}
                  {field("comments", "Questions or comments", "textarea", true)}
                  <label className="consent">
                    <input type="checkbox" {...form.register("consent")} />
                    <span>
                      I am a parent or guardian and consent to Brainery storing
                      this information and contacting me about the program.{" "}
                      <Link to="/privacy">Read the privacy information.</Link>
                    </span>
                  </label>
                  <p className="field-error">
                    {form.formState.errors.consent?.message as string}
                  </p>
                </>
              ) : (
                <>
                  {field("name", "Your name")}
                  {field("email", "Email", "email")}
                  {field("subject", "Subject")}
                  {field("message", "Message", "textarea")}
                  <p className="form-help">
                    Your information is used to respond to this inquiry.{" "}
                    <Link to="/privacy">Privacy information</Link>.
                  </p>
                </>
              )}
              <div className="honeypot" aria-hidden="true">
                <label>
                  Leave this field empty
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    {...form.register("website")}
                  />
                </label>
              </div>
              {mutation.isError && (
                <p className="field-error" role="alert">
                  {mutation.error.message}
                </p>
              )}
              <button className="button" disabled={mutation.isPending}>
                {mutation.isPending
                  ? "Sending…"
                  : apply
                    ? "Submit application"
                    : "Send message"}
              </button>
            </form>
          )}
        </div>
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
